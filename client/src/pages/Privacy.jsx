import { Helmet } from 'react-helmet-async';
import styles from './LegalPage.module.css';

export default function Privacy() {
  return (
    <main className={styles.page}>
      <Helmet>
        <title>Privacy Policy | Wasla</title>
        <meta
          name="description"
          content="Read the Wasla privacy policy and learn what information we collect and how we use it."
        />
      </Helmet>

      <div className={styles.container}>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.meta}>Last updated: March 24, 2026</p>

        <article className={styles.card}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>What we collect</h2>
            <p className={styles.text}>
              We collect the information you provide directly when creating an account, such as
              your email address, username, and profile content. We may also collect technical data
              such as browser type, IP address, and usage logs to keep the service secure and reliable.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>How we use your information</h2>
            <p className={styles.text}>
              We use your information to provide and improve Wasla, process payments, prevent abuse,
              and communicate important updates about your account.
            </p>
            <ul className={styles.list}>
              <li>Operate your public profile and dashboard features.</li>
              <li>Handle payment and account access status.</li>
              <li>Detect fraud, misuse, or security incidents.</li>
              <li>Respond to support requests and legal obligations.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Data sharing</h2>
            <p className={styles.text}>
              We do not sell your personal information. We only share data with trusted providers
              needed to run Wasla, such as payment and hosting partners, and only to the extent required.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Your choices</h2>
            <p className={styles.text}>
              You can update or remove profile content from your dashboard at any time. You can also
              request account deletion by contacting us.
            </p>
          </section>

          <p className={styles.contact}>
            Questions about privacy? Contact us at <a href="mailto:support@wasla.app">support@wasla.app</a>.
          </p>
        </article>
      </div>
    </main>
  );
}
