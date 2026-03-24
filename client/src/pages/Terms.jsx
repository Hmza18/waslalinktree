import { Helmet } from 'react-helmet-async';
import styles from './LegalPage.module.css';

export default function Terms() {
  return (
    <main className={styles.page}>
      <Helmet>
        <title>Terms of Service | Wasla</title>
        <meta
          name="description"
          content="Read the Wasla terms of service, including acceptable use, billing, and account responsibilities."
        />
      </Helmet>

      <div className={styles.container}>
        <h1 className={styles.title}>Terms of Service</h1>
        <p className={styles.meta}>Last updated: March 24, 2026</p>

        <article className={styles.card}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Acceptance of terms</h2>
            <p className={styles.text}>
              By using Wasla, you agree to these terms and all applicable laws. If you do not agree,
              please do not use the service.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Accounts and eligibility</h2>
            <p className={styles.text}>
              You are responsible for maintaining the security of your account and for any activity
              that occurs under it. Provide accurate information and keep your login credentials private.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Payments and refunds</h2>
            <p className={styles.text}>
              Wasla offers a one-time purchase for lifetime access to paid features, unless otherwise
              stated. Payment processing is handled by third-party providers.
            </p>
            <ul className={styles.list}>
              <li>Prices are shown before checkout.</li>
              <li>Taxes may apply based on your region.</li>
              <li>Refund requests are reviewed case by case.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Acceptable use</h2>
            <p className={styles.text}>
              You agree not to use Wasla for illegal, harmful, or abusive activity. We may suspend
              or terminate accounts that violate these terms.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Limitation of liability</h2>
            <p className={styles.text}>
              Wasla is provided &quot;as is&quot; without warranties of any kind. To the maximum extent
              permitted by law, we are not liable for indirect or consequential damages.
            </p>
          </section>

          <p className={styles.contact}>
            Questions about these terms? Contact <a href="mailto:support@wasla.app">support@wasla.app</a>.
          </p>
        </article>
      </div>
    </main>
  );
}
