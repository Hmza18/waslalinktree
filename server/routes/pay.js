const express = require('express');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const UPGRADE_AMOUNT_CENTS = 900; // $9.00
const DEFAULT_CLIENT_URL = 'http://localhost:5173';

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return require('stripe')(key);
}

function clientUrl() {
  return (process.env.CLIENT_URL || DEFAULT_CLIENT_URL).replace(/\/$/, '');
}

/** Prefer the SPA origin from the client so Stripe return URLs match (e.g. Vite on 5177, not only 5173). */
function resolvePublicBase(req) {
  const fallback = clientUrl();
  const raw = req.body?.clientOrigin;
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  let u;
  try {
    u = new URL(raw.trim());
  } catch {
    return fallback;
  }
  const host = u.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (process.env.NODE_ENV === 'production') {
    const envBase = process.env.CLIENT_URL;
    if (envBase) {
      try {
        const allowed = new URL(envBase.replace(/\/$/, ''));
        if (u.origin === allowed.origin) return u.origin;
      } catch {
        /* ignore */
      }
      return fallback;
    }
    return isLocal ? u.origin : fallback;
  }
  return isLocal ? u.origin : fallback;
}

function stripUser(user) {
  if (!user) return null;
  const { password_hash, ...safe } = user;
  return safe;
}

/** POST /api/pay/create-checkout-session — returns { url } for Stripe Checkout (test or live key). */
router.post('/create-checkout-session', async (req, res) => {
  try {
    const stripe = getStripe();
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Stripe is not configured. Add STRIPE_SECRET_KEY to server environment (e.g. server/.env).',
      });
    }

    const db = getDb();
    const user = await db.get('SELECT id, email, is_paid FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.is_paid) {
      return res.status(400).json({ success: false, message: 'You already have an upgraded profile.' });
    }

    const base = resolvePublicBase(req);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Wasla — profile unlock',
              description: 'One-time payment · full access to your Wasla page',
            },
            unit_amount: UPGRADE_AMOUNT_CENTS,
          },
          quantity: 1,
        },
      ],
      metadata: { userId: String(user.id) },
      success_url: `${base}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/dashboard?checkout=cancelled`,
    });

    return res.json({ success: true, data: { url: session.url } });
  } catch (err) {
    console.error('POST /pay/create-checkout-session error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Could not start checkout.',
    });
  }
});

/** GET /api/pay/complete-session?session_id=cs_... — verify payment and set is_paid (return from Checkout). */
router.get('/complete-session', async (req, res) => {
  try {
    const stripe = getStripe();
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Stripe is not configured. Add STRIPE_SECRET_KEY to server environment.',
      });
    }

    const sessionId = String(req.query.session_id || '').trim();
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'session_id is required.' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.userId !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'This payment does not belong to your account.' });
    }

    if (session.payment_status !== 'paid') {
      return res.status(400).json({ success: false, message: 'Payment was not completed.' });
    }

    const db = getDb();
    await db.run('UPDATE users SET is_paid = 1 WHERE id = ?', [req.user.id]);
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    return res.json({ success: true, data: { user: stripUser(user) } });
  } catch (err) {
    console.error('GET /pay/complete-session error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Could not confirm payment.',
    });
  }
});

module.exports = router;
