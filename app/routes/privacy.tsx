import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => {
  return [
    { title: "Privacy Policy - Trust Badge Builder" },
    {
      name: "description",
      content: "Privacy Policy for Trust Badge Builder Shopify App",
    },
  ];
};

export default function PrivacyPolicy() {
  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "1.5rem" }}>Privacy Policy</h1>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Last updated: January 10, 2026
      </p>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>1. Introduction</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          Trust Badge Builder ("we", "our", or "us") is committed to protecting your privacy.
          This Privacy Policy explains how we collect, use, and safeguard information when you
          use our Shopify application.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>2. Information We Collect</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          <strong>Shop Information:</strong> When you install Trust Badge Builder, we access
          basic shop information provided by Shopify, including your shop name and domain.
          This is required to provide our services.
        </p>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          <strong>Configuration Data:</strong> We store your badge selection and display
          settings (such as badge size, alignment, and spacing) using Shopify's app-owned
          metafields. This data is stored securely on Shopify's infrastructure.
        </p>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          <strong>No Customer Data:</strong> Trust Badge Builder does not collect, store, or
          process any customer personal data. We do not access customer information, order
          details, or any personally identifiable information about your store's customers.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>3. How We Use Your Information</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          We use the information we collect solely to:
        </p>
        <ul style={{ lineHeight: "1.6", marginBottom: "1rem", paddingLeft: "1.5rem" }}>
          <li>Provide and maintain the Trust Badge Builder service</li>
          <li>Save and restore your badge configuration preferences</li>
          <li>Display trust badges on your storefront as configured</li>
          <li>Process subscription payments through Shopify's billing system</li>
        </ul>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>4. Data Storage and Security</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          All configuration data is stored using Shopify's secure app-owned metafields
          infrastructure. We do not maintain separate databases or store data outside of
          Shopify's platform. Session data is encrypted and stored securely.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>5. Data Sharing</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          We do not sell, trade, or otherwise transfer your information to third parties.
          Your configuration data remains within Shopify's ecosystem and is only accessible
          by our application to provide the service.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>6. Data Retention and Deletion</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          When you uninstall Trust Badge Builder, all configuration data stored in metafields
          is automatically deleted. Session data is also removed upon uninstallation.
        </p>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          You can request deletion of your data at any time by uninstalling the app or
          contacting us at the email address below.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>7. GDPR Compliance</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          We comply with GDPR and other applicable data protection regulations. Since we do
          not collect customer personal data, most GDPR provisions regarding personal data
          do not apply. However, we maintain proper data handling procedures and respond
          promptly to any data requests.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>8. Changes to This Policy</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          We may update this Privacy Policy from time to time. We will notify you of any
          changes by posting the new Privacy Policy on this page and updating the "Last
          updated" date.
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>9. Contact Us</h2>
        <p style={{ lineHeight: "1.6", marginBottom: "1rem" }}>
          If you have any questions about this Privacy Policy, please contact us at:
        </p>
        <p style={{ lineHeight: "1.6" }}>
          <strong>Email:</strong> support@trustbadgebuilder.com
        </p>
      </section>

      <footer style={{ marginTop: "3rem", paddingTop: "1.5rem", borderTop: "1px solid #eee", color: "#666" }}>
        <p>© 2026 Trust Badge Builder. All rights reserved.</p>
      </footer>
    </div>
  );
}
