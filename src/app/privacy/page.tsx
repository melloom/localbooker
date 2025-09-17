import React from "react";

export const metadata = {
  title: "Privacy Policy | FlowBook",
  description:
    "Detailed Privacy Policy describing how FlowBook collects, uses, shares, and protects personal data, including data subject rights, retention, security, international transfers, cookies, and contact information.",
};

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} style={{ marginTop: "2rem" }}>
      {children}
    </h2>
  );
}

function SubHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h3 id={id} style={{ marginTop: "1.25rem" }}>
      {children}
    </h3>
  );
}

export default function PrivacyPolicyPage() {
  const today = new Date();
  const formatted = today.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "2-digit",
  });

  return (
    <main style={{ padding: "2rem", maxWidth: 900, margin: "0 auto", lineHeight: 1.6 }}>
      <div style={{ marginBottom: "2rem" }}>
        <a href="/auth/register" style={{ 
          display: "inline-flex", 
          alignItems: "center", 
          gap: "0.5rem", 
          color: "#3b82f6", 
          textDecoration: "none",
          fontSize: "0.875rem"
        }}>
          <span>←</span>
          <span>Back to registration</span>
        </a>
      </div>
      <h1>Privacy Policy</h1>
      <p>Last updated: {formatted}</p>

      <p>
        FlowBook ("FlowBook", "we", "us", or "our") is committed to protecting your
        privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard
        information when you use our websites, applications, products, and services (collectively,
        the "Services"). By using the Services, you consent to the practices described in this
        Privacy Policy.
      </p>

      <SectionHeading id="scope">1. Scope</SectionHeading>
      <p>
        This Privacy Policy applies to information we collect about users of the Services,
        including account holders, invitees, and visitors. It does not apply to third-party
        services that may be linked to or integrated with the Services. Those third parties are
        responsible for their own privacy practices.
      </p>

      <SectionHeading id="collection">2. Information We Collect</SectionHeading>
      <SubHeading>2.1 Information You Provide</SubHeading>
      <ul>
        <li>Account information such as name, email address, password, phone number, and company.</li>
        <li>Profile and calendar information, availability settings, meeting preferences, and event details.</li>
        <li>Content you submit or upload, such as notes, messages, files, and other materials.</li>
        <li>Billing and payment details (processed by third-party processors; we do not store full card numbers).</li>
        <li>Support communications, surveys, and feedback.</li>
      </ul>

      <SubHeading>2.2 Information We Collect Automatically</SubHeading>
      <ul>
        <li>Usage data, log files, device and browser information, and cookie identifiers.</li>
        <li>IP address, approximate location, language settings, and time zone.</li>
        <li>Interaction data related to features you use, pages you visit, and performance metrics.</li>
      </ul>

      <SubHeading>2.3 Information from Third Parties</SubHeading>
      <ul>
        <li>Calendar, conferencing, email, authentication, analytics, or payment providers you connect or use with the Services.</li>
        <li>Publicly available information and data from partners or vendors to support fraud prevention, security, and account management.</li>
      </ul>

      <SectionHeading id="use">3. How We Use Information</SectionHeading>
      <ul>
        <li>Provide, operate, maintain, and improve the Services.</li>
        <li>Facilitate scheduling, calendar synchronization, and communications.</li>
        <li>Process transactions, billing, and account administration.</li>
        <li>Personalize experiences, including content and feature recommendations.</li>
        <li>Monitor and enhance security, prevent fraud, and enforce our Terms.</li>
        <li>Communicate with you about updates, offers, and service-related notices.</li>
        <li>Comply with legal obligations and respond to lawful requests.</li>
        <li>Conduct analytics, research, and product development.</li>
      </ul>

      <SectionHeading id="sharing">4. How We Share Information</SectionHeading>
      <ul>
        <li>With vendors and service providers under contracts requiring appropriate safeguards.</li>
        <li>With other users and invitees as needed to provide the Services (e.g., meeting details).</li>
        <li>With third-party integrations you authorize or enable.</li>
        <li>For corporate transactions, such as a merger, acquisition, or asset sale.</li>
        <li>For legal reasons, to protect rights, safety, and to comply with law or valid legal process.</li>
        <li>With your consent or at your direction.</li>
      </ul>

      <SectionHeading id="legal-bases">5. Legal Bases for Processing</SectionHeading>
      <p>
        Where required by law (e.g., GDPR), we rely on legal bases such as consent, contract
        performance, legitimate interests, compliance with legal obligations, and vital interests.
      </p>

      <SectionHeading id="cookies">6. Cookies and Tracking Technologies</SectionHeading>
      <p>
        We use cookies, local storage, and similar technologies to provide and improve the Services,
        remember preferences, and analyze usage. You can control cookies via your browser settings.
        Some features may not function properly without cookies. We may also use analytics and
        advertising technologies; where required, we will obtain consent.
      </p>

      <SectionHeading id="security">7. Data Security</SectionHeading>
      <p>
        We implement administrative, technical, and physical safeguards designed to protect
        information. Despite our efforts, no system is perfectly secure. We encourage you to use
        strong passwords, enable multi-factor authentication where available, and promptly notify us
        of any suspected security incidents.
      </p>

      <SectionHeading id="retention">8. Data Retention</SectionHeading>
      <p>
        We retain information for as long as necessary to fulfill the purposes described in this
        Privacy Policy, including to provide the Services, comply with legal obligations, resolve
        disputes, and enforce agreements. Retention periods may vary depending on the type of data
        and applicable laws.
      </p>

      <SectionHeading id="rights">9. Your Rights and Choices</SectionHeading>
      <ul>
        <li>Access, rectify, or delete your information, subject to legal exceptions.</li>
        <li>Object to or restrict processing, and request data portability where applicable.</li>
        <li>Opt out of marketing communications at any time using unsubscribe links or account settings.</li>
        <li>Withdraw consent where processing is based on consent.</li>
      </ul>
      <p>
        You may exercise rights by contacting us at privacy@schedulely.biz. We may request
        verification information to protect your account and privacy.
      </p>

      <SectionHeading id="children">10. Children’s Privacy</SectionHeading>
      <p>
        The Services are not directed to or intended for children under 13 (or as defined by
        applicable law). We do not knowingly collect personal information from children. If you
        believe a child has provided us information, contact us and we will take appropriate steps.
      </p>

      <SectionHeading id="intl">11. International Data Transfers</SectionHeading>
      <p>
        If you access the Services from outside the United States, your information may be
        transferred to, stored, and processed in the United States and other countries where we or
        our service providers operate. We implement appropriate safeguards for international
        transfers as required by law.
      </p>

      <SectionHeading id="dpa">12. Data Processing; Roles</SectionHeading>
      <p>
        In some cases we act as a data controller, and in others as a data processor on behalf of
        our customers. Where we process personal data as a processor, we will process it according
        to the customer’s instructions and applicable data processing terms.
      </p>

      <SectionHeading id="do-not-track">13. Do Not Track</SectionHeading>
      <p>
        Some browsers include a Do Not Track (DNT) feature. Because there is no common industry
        standard, we do not currently respond to DNT signals. We will update this policy if that
        changes.
      </p>

      <SectionHeading id="changes">14. Changes to this Privacy Policy</SectionHeading>
      <p>
        We may update this Privacy Policy from time to time. The updated version will be indicated
        by an updated “Last updated” date. Material changes will be effective upon posting or as
        otherwise stated. Your continued use of the Services signifies acceptance of the updated
        policy.
      </p>

      <SectionHeading id="contact">15. Contact Us</SectionHeading>
      <p>
        If you have questions or concerns about this Privacy Policy or our practices, contact us at
        privacy@flowbook.com.
      </p>

      <SectionHeading id="data-subjects">16. Data Subject Rights Under GDPR</SectionHeading>
      <p>
        If you are located in the European Economic Area (EEA), you have certain rights under the
        General Data Protection Regulation (GDPR) regarding your personal data. These rights include:
      </p>
      <ul>
        <li><strong>Right of Access:</strong> You can request a copy of the personal data we hold about you.</li>
        <li><strong>Right to Rectification:</strong> You can request correction of inaccurate or incomplete data.</li>
        <li><strong>Right to Erasure:</strong> You can request deletion of your personal data in certain circumstances.</li>
        <li><strong>Right to Restrict Processing:</strong> You can request limitation of how we process your data.</li>
        <li><strong>Right to Data Portability:</strong> You can request a copy of your data in a structured format.</li>
        <li><strong>Right to Object:</strong> You can object to certain types of processing.</li>
        <li><strong>Right to Withdraw Consent:</strong> Where processing is based on consent, you can withdraw it.</li>
      </ul>
      <p>
        To exercise these rights, please contact us at privacy@flowbook.com. We will respond to
        your request within 30 days, unless we need additional time due to the complexity of the
        request or the number of requests we are processing.
      </p>

      <SectionHeading id="california-privacy">17. California Privacy Rights (CCPA/CPRA)</SectionHeading>
      <p>
        If you are a California resident, you have additional rights under the California Consumer
        Privacy Act (CCPA) and California Privacy Rights Act (CPRA). These rights include:
      </p>
      <ul>
        <li><strong>Right to Know:</strong> You can request information about what personal data we collect and how we use it.</li>
        <li><strong>Right to Delete:</strong> You can request deletion of your personal data.</li>
        <li><strong>Right to Opt-Out:</strong> You can opt out of the sale or sharing of your personal data.</li>
        <li><strong>Right to Non-Discrimination:</strong> We will not discriminate against you for exercising your rights.</li>
        <li><strong>Right to Correct:</strong> You can request correction of inaccurate personal data.</li>
        <li><strong>Right to Limit:</strong> You can request limitation of sensitive personal information processing.</li>
      </ul>
      <p>
        We do not sell personal data as defined under CCPA. However, we may share data with
        third parties for business purposes as described in this Privacy Policy.
      </p>

      <SectionHeading id="data-retention-detailed">18. Detailed Data Retention Policies</SectionHeading>
      <p>
        We retain different types of information for different periods based on the purpose for
        which it was collected and our legal obligations:
      </p>
      <ul>
        <li><strong>Account Information:</strong> Retained for the duration of your account plus 7 years for legal compliance.</li>
        <li><strong>Usage Data:</strong> Retained for 2 years for analytics and service improvement.</li>
        <li><strong>Communication Records:</strong> Retained for 3 years for customer service and legal purposes.</li>
        <li><strong>Payment Information:</strong> Retained for 7 years for tax and accounting purposes.</li>
        <li><strong>Marketing Data:</strong> Retained until you opt out or for 2 years, whichever is shorter.</li>
        <li><strong>Backup Data:</strong> Retained for up to 30 days for disaster recovery purposes.</li>
      </ul>
      <p>
        After the retention period expires, we will securely delete or anonymize the data.
        However, some data may be retained longer if required by law or to protect our legal rights.
      </p>

      <SectionHeading id="data-security-detailed">19. Comprehensive Security Measures</SectionHeading>
      <p>
        We implement a comprehensive security program to protect your personal data:
      </p>
      <ul>
        <li><strong>Encryption:</strong> All data in transit and at rest is encrypted using industry-standard protocols.</li>
        <li><strong>Access Controls:</strong> Strict access controls and authentication mechanisms protect data access.</li>
        <li><strong>Network Security:</strong> Firewalls, intrusion detection, and monitoring systems protect our infrastructure.</li>
        <li><strong>Physical Security:</strong> Data centers are secured with physical access controls and monitoring.</li>
        <li><strong>Employee Training:</strong> Regular security training for all employees with access to personal data.</li>
        <li><strong>Incident Response:</strong> Established procedures for detecting, responding to, and reporting security incidents.</li>
        <li><strong>Vendor Security:</strong> Third-party vendors are required to meet our security standards.</li>
        <li><strong>Regular Audits:</strong> Periodic security assessments and penetration testing.</li>
      </ul>
      <p>
        Despite these measures, no security system is impenetrable. We cannot guarantee absolute
        security and will notify you of any data breaches as required by law.
      </p>

      <SectionHeading id="data-processing-activities">20. Detailed Data Processing Activities</SectionHeading>
      <p>
        We process personal data for the following specific purposes:
      </p>
      <ul>
        <li><strong>Service Provision:</strong> To provide, maintain, and improve our scheduling and booking services.</li>
        <li><strong>Account Management:</strong> To create and manage your account, process payments, and provide customer support.</li>
        <li><strong>Communication:</strong> To send service-related notices, updates, and respond to your inquiries.</li>
        <li><strong>Analytics:</strong> To analyze usage patterns and improve our services (using aggregated, anonymized data).</li>
        <li><strong>Marketing:</strong> To send promotional materials (with your consent where required).</li>
        <li><strong>Legal Compliance:</strong> To comply with legal obligations and respond to lawful requests.</li>
        <li><strong>Fraud Prevention:</strong> To detect and prevent fraudulent activity and abuse.</li>
        <li><strong>Research and Development:</strong> To develop new features and improve existing functionality.</li>
      </ul>

      <SectionHeading id="third-party-integrations">21. Third-Party Integrations and Data Sharing</SectionHeading>
      <p>
        Our services integrate with various third-party platforms and services:
      </p>
      <ul>
        <li><strong>Calendar Services:</strong> Google Calendar, Outlook, Apple Calendar for scheduling integration.</li>
        <li><strong>Payment Processors:</strong> Stripe, PayPal for payment processing (we do not store payment card data).</li>
        <li><strong>Communication Services:</strong> Email providers, SMS services for notifications.</li>
        <li><strong>Analytics Services:</strong> Google Analytics, Mixpanel for usage analytics.</li>
        <li><strong>Cloud Infrastructure:</strong> AWS, Google Cloud for hosting and storage.</li>
        <li><strong>Customer Support:</strong> Zendesk, Intercom for customer service tools.</li>
      </ul>
      <p>
        Each third-party service has its own privacy policy and data practices. We recommend
        reviewing their policies to understand how they handle your data.
      </p>

      <SectionHeading id="cross-border-transfers">22. International Data Transfers and Safeguards</SectionHeading>
      <p>
        Your personal data may be transferred to and processed in countries other than your own.
        We ensure appropriate safeguards are in place for such transfers:
      </p>
      <ul>
        <li><strong>Standard Contractual Clauses:</strong> We use EU-approved standard contractual clauses for transfers from the EEA.</li>
        <li><strong>Adequacy Decisions:</strong> We rely on adequacy decisions where applicable.</li>
        <li><strong>Certification Programs:</strong> We participate in privacy certification programs where available.</li>
        <li><strong>Additional Safeguards:</strong> We implement additional technical and organizational measures as needed.</li>
      </ul>
      <p>
        For transfers from the EEA to countries without adequacy decisions, we ensure appropriate
        safeguards are in place to protect your data in accordance with GDPR requirements.
      </p>

      <SectionHeading id="automated-decision-making">23. Automated Decision Making and Profiling</SectionHeading>
      <p>
        We may use automated processes to provide our services, including:
      </p>
      <ul>
        <li><strong>Availability Matching:</strong> Automated scheduling based on availability and preferences.</li>
        <li><strong>Recommendation Systems:</strong> Suggesting services or time slots based on usage patterns.</li>
        <li><strong>Fraud Detection:</strong> Automated systems to detect and prevent fraudulent activity.</li>
        <li><strong>Content Moderation:</strong> Automated screening of user-generated content for inappropriate material.</li>
      </ul>
      <p>
        You have the right to request human review of automated decisions that significantly
        affect you, and to contest such decisions. Contact us to exercise these rights.
      </p>

      <SectionHeading id="children-privacy-detailed">24. Children's Privacy and Protection</SectionHeading>
      <p>
        Our services are not intended for children under 13 (or the applicable age of consent
        in your jurisdiction). We do not knowingly collect personal information from children
        under 13 without parental consent.
      </p>
      <p>
        If you are a parent or guardian and believe your child has provided us with personal
        information, please contact us immediately. We will take steps to delete such information
        and terminate any accounts created by children under 13.
      </p>
      <p>
        For users between 13 and 18, we may require parental consent for certain features or
        data processing activities as required by applicable law.
      </p>

      <SectionHeading id="cookies-detailed">25. Detailed Cookie and Tracking Technology Policy</SectionHeading>
      <p>
        We use various technologies to enhance your experience and provide our services:
      </p>
      <ul>
        <li><strong>Essential Cookies:</strong> Required for basic functionality and security.</li>
        <li><strong>Performance Cookies:</strong> Help us understand how visitors use our services.</li>
        <li><strong>Functional Cookies:</strong> Remember your preferences and settings.</li>
        <li><strong>Marketing Cookies:</strong> Used for advertising and marketing purposes (with consent).</li>
        <li><strong>Local Storage:</strong> Store data locally on your device for enhanced functionality.</li>
        <li><strong>Web Beacons:</strong> Small files to track page views and email opens.</li>
      </ul>
      <p>
        You can control cookies through your browser settings. However, disabling certain cookies
        may affect the functionality of our services.
      </p>

      <SectionHeading id="data-breaches">26. Data Breach Notification and Response</SectionHeading>
      <p>
        In the event of a data breach that affects your personal data, we will:
      </p>
      <ul>
        <li>Notify you within 72 hours of becoming aware of the breach (where required by law).</li>
        <li>Provide information about the nature of the breach and affected data.</li>
        <li>Describe the measures we are taking to address the breach.</li>
        <li>Provide guidance on steps you can take to protect yourself.</li>
        <li>Report the breach to relevant authorities as required by law.</li>
      </ul>
      <p>
        We maintain an incident response plan and regularly test our breach notification procedures
        to ensure timely and effective response to security incidents.
      </p>

      <SectionHeading id="privacy-by-design">27. Privacy by Design and Default</SectionHeading>
      <p>
        We implement privacy by design principles throughout our development process:
      </p>
      <ul>
        <li><strong>Data Minimization:</strong> We collect only the data necessary for our services.</li>
        <li><strong>Purpose Limitation:</strong> We use data only for specified, legitimate purposes.</li>
        <li><strong>Storage Limitation:</strong> We retain data only as long as necessary.</li>
        <li><strong>Accuracy:</strong> We take reasonable steps to ensure data accuracy.</li>
        <li><strong>Security:</strong> We implement appropriate security measures by default.</li>
        <li><strong>Transparency:</strong> We are transparent about our data practices.</li>
        <li><strong>User Control:</strong> We provide users with control over their data.</li>
      </ul>

      <SectionHeading id="privacy-impact-assessments">28. Privacy Impact Assessments</SectionHeading>
      <p>
        We conduct privacy impact assessments for new features, services, or data processing
        activities that may pose privacy risks. These assessments help us identify and mitigate
        potential privacy issues before they arise.
      </p>
      <p>
        Our assessment process includes:
      </p>
      <ul>
        <li>Identifying the types of personal data involved.</li>
        <li>Assessing the necessity and proportionality of data processing.</li>
        <li>Evaluating potential risks to data subjects.</li>
        <li>Determining appropriate safeguards and controls.</li>
        <li>Documenting compliance with applicable privacy laws.</li>
      </ul>

      <SectionHeading id="vendor-management">29. Third-Party Vendor Management</SectionHeading>
      <p>
        We carefully select and monitor third-party vendors who process personal data on our behalf:
      </p>
      <ul>
        <li><strong>Vendor Assessment:</strong> We assess vendors' privacy and security practices before engagement.</li>
        <li><strong>Contractual Requirements:</strong> We require vendors to meet our privacy and security standards.</li>
        <li><strong>Ongoing Monitoring:</strong> We regularly review vendor compliance and performance.</li>
        <li><strong>Data Processing Agreements:</strong> We enter into appropriate data processing agreements where required.</li>
        <li><strong>Vendor Audits:</strong> We conduct periodic audits of vendor privacy and security practices.</li>
      </ul>

      <SectionHeading id="privacy-training">30. Privacy Training and Awareness</SectionHeading>
      <p>
        We provide regular privacy training to all employees who handle personal data:
      </p>
      <ul>
        <li><strong>Initial Training:</strong> Privacy training for all new employees.</li>
        <li><strong>Annual Refresher:</strong> Regular updates on privacy laws and best practices.</li>
        <li><strong>Role-Specific Training:</strong> Specialized training for roles with high data access.</li>
        <li><strong>Incident Response Training:</strong> Training on responding to privacy incidents.</li>
        <li><strong>Compliance Monitoring:</strong> Regular assessments of training effectiveness.</li>
      </ul>

      <SectionHeading id="privacy-rights-procedures">31. Procedures for Exercising Privacy Rights</SectionHeading>
      <p>
        To exercise your privacy rights, you can:
      </p>
      <ul>
        <li>Submit a request through our privacy portal at privacy.flowbook.com</li>
        <li>Email us at privacy@flowbook.com</li>
        <li>Call our privacy hotline at 1-800-FLOWBOOK</li>
        <li>Use the privacy controls in your account settings</li>
      </ul>
      <p>
        We will respond to your request within the timeframes required by applicable law.
        We may need to verify your identity before processing certain requests.
      </p>

      <SectionHeading id="privacy-complaints">32. Privacy Complaints and Dispute Resolution</SectionHeading>
      <p>
        If you have a privacy complaint, we encourage you to contact us first. We will investigate
        and respond to your complaint within 30 days.
      </p>
      <p>
        You also have the right to lodge a complaint with your local data protection authority
        if you believe we have not adequately addressed your concerns.
      </p>
      <p>
        For users in the EEA, you can find your local data protection authority at:
        https://edpb.europa.eu/about-edpb/board/members_en
      </p>

      <SectionHeading id="privacy-updates">33. Updates to This Privacy Policy</SectionHeading>
      <p>
        We may update this Privacy Policy from time to time to reflect changes in our practices,
        technology, legal requirements, or other factors. We will notify you of material changes by:
      </p>
      <ul>
        <li>Posting the updated policy on our website</li>
        <li>Sending an email notification to your registered email address</li>
        <li>Displaying a prominent notice on our services</li>
        <li>Updating the "Last updated" date at the top of this policy</li>
      </ul>
      <p>
        Your continued use of our services after the effective date of any changes constitutes
        acceptance of the updated Privacy Policy.
      </p>

      <SectionHeading id="privacy-contact-details">34. Privacy Contact Information</SectionHeading>
      <p>
        For privacy-related inquiries, you can contact us at:
      </p>
      <ul>
        <li><strong>Email:</strong> privacy@flowbook.com</li>
        <li><strong>Phone:</strong> 1-800-FLOWBOOK</li>
        <li><strong>Mail:</strong> Privacy Officer, FlowBook Inc., 123 Business Ave, Suite 100, City, State 12345</li>
        <li><strong>Online Portal:</strong> privacy.flowbook.com</li>
      </ul>
      <p>
        Our Data Protection Officer (DPO) can be contacted at dpo@flowbook.com for users in the EEA.
      </p>

      <p style={{ marginTop: "2rem", fontStyle: "italic" }}>
        This document is provided for informational purposes and does not constitute legal advice.
        You should consult legal counsel to tailor this policy for your specific needs and
        applicable laws. This comprehensive privacy policy is designed to provide transparency
        about our data practices while ensuring compliance with applicable privacy laws and
        regulations, including GDPR, CCPA, and other international privacy frameworks.
      </p>
    </main>
  );
}

