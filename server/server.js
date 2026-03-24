require('dotenv').config({ path: require('path').join(__dirname, '.env'), override: true });
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

// Reflect request origin so any localhost port (5173, 5177, …) works with direct API calls in dev.
// Tighten with CORS_ORIGINS in production if you expose the API publicly.
if (process.env.CORS_ORIGINS) {
  const origins = process.env.CORS_ORIGINS.split(',').map((s) => s.trim());
  app.use(cors({ origin: origins, credentials: true }));
} else {
  app.use(cors({ origin: true, credentials: true }));
}
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/links', require('./routes/links'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/pay', require('./routes/pay'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/go', require('./routes/go'));
app.use('/api/subscribers', require('./routes/subscribers'));

async function start() {
  await initDb();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
