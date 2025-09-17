import React from "react";

export const metadata = {
  title: "Terms of Service | FlowBook",
  description:
    "Comprehensive Terms of Service governing your use of FlowBook, including account terms, acceptable use, billing, intellectual property, disclaimers, limitations of liability, arbitration, and privacy commitments.",
};

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} style={{ marginTop: "2rem" }}>
      {children}
    </h2>
  );
}

export default function TermsOfServicePage() {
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
      <h1>Terms of Service</h1>
      <p>
        Last updated: {formatted}
      </p>

      <p>
        These Terms of Service (the "Terms") govern your access to and use of FlowBook's
        websites, applications, products, and services (collectively, the "Services"). By
        accessing or using the Services, you agree to be bound by these Terms and our
        <a href="/privacy" style={{ marginLeft: 4 }}>Privacy Policy</a>. If you are using the
        Services on behalf of a company or organization, you represent that you have the
        authority to bind that entity, and "you" will refer to that entity.
      </p>

      <SectionHeading id="summary">1. Summary for Convenience (Not a Substitute for the Terms)</SectionHeading>
      <ul>
        <li>You must be 18+ (or the legal age of majority in your jurisdiction) to use the Services.</li>
        <li>You are responsible for your account security and for all activity under your account.</li>
        <li>If you purchase paid features, you authorize us to charge your payment method per the billing terms.</li>
        <li>Do not abuse the Services; prohibited conduct includes security violations, scraping without permission, and unlawful use.</li>
        <li>We provide the Services “as is” without warranties. Our liability is limited to the maximum extent permitted by law.</li>
        <li>Disputes may be subject to arbitration and a class action waiver as described below.</li>
        <li>We collect and use personal data as described in our Privacy Policy, and we implement security controls to protect it.</li>
      </ul>

      <SectionHeading id="eligibility">2. Eligibility</SectionHeading>
      <p>
        You may use the Services only if you are at least 18 years old (or the legal age of
        majority in your jurisdiction), have the legal capacity to form a binding contract, and are
        not barred from using the Services under applicable law. If you open an account on behalf of
        a company or other entity, you represent that you have authority to bind that entity.
      </p>

      <SectionHeading id="account">3. Account Registration and Security</SectionHeading>
      <ul>
        <li>Provide accurate, current, and complete information during registration and keep it updated.</li>
        <li>Maintain the confidentiality of your login credentials. You are responsible for all activity under your account.</li>
        <li>Notify us promptly of any suspected unauthorized access or security incident.</li>
        <li>We may require multi-factor authentication or impose security controls without notice.</li>
      </ul>

      <SectionHeading id="services">4. Services; Scheduling and Bookings</SectionHeading>
      <p>
        The Services may enable the creation, management, and facilitation of appointments,
        meetings, and other scheduled events between or among users. You are solely responsible for
        the accuracy of the event details you create, publish, or confirm, including time zones,
        locations, links, and descriptions. If you connect third-party calendars or conferencing
        tools, you authorize us to access and use the necessary data to provide the Services.
      </p>
      <p>
        We do not control or endorse any third-party service providers or participants. You assume
        all risks associated with your interactions and transactions with other users or third
        parties. You are responsible for complying with any applicable cancellation, rescheduling,
        or refund policies that you publish or accept.
      </p>

      <SectionHeading id="subscriptions">5. Subscriptions, Trials, Billing, and Taxes</SectionHeading>
      <ul>
        <li>Paid features may be offered via subscription. Unless otherwise stated, subscriptions renew automatically until cancelled.</li>
        <li>You authorize us and our payment processors to charge your payment method for applicable fees, taxes, and charges.</li>
        <li>Free trials convert to paid plans unless you cancel before the trial ends. You are responsible for timely cancellation.</li>
        <li>Fees are generally non-refundable except as required by law or expressly stated. Chargebacks may result in account suspension.</li>
        <li>Displayed prices exclude taxes unless noted. You are responsible for all applicable taxes.</li>
      </ul>

      <SectionHeading id="acceptable-use">6. Acceptable Use and Prohibited Conduct</SectionHeading>
      <p>
        You agree not to misuse the Services. Prohibited conduct includes, without limitation:
      </p>
      <ul>
        <li>Accessing or using the Services in violation of any applicable law or regulation.</li>
        <li>Attempting to probe, scan, or test the vulnerability of any system or network.</li>
        <li>Interfering with, disrupting, or circumventing any security or access control.</li>
        <li>Reverse engineering, decompiling, or attempting to derive source code except as permitted by law.</li>
        <li>Sending spam, abusive, or unlawful content; impersonating others; or infringing IP rights.</li>
        <li>Scraping, harvesting, or indexing the Services without our prior written consent.</li>
        <li>Using the Services to store or transmit malicious code or to facilitate harmful activities.</li>
      </ul>

      <SectionHeading id="user-content">7. User Content; License; Representations</SectionHeading>
      <p>
        You retain ownership of content you submit, post, or display on or through the Services
        ("User Content"). You grant FlowBook a worldwide, non-exclusive, royalty-free license
        to host, store, reproduce, adapt, display, perform, and distribute your User Content solely
        as necessary to operate, improve, and provide the Services and to comply with legal
        obligations. You represent that you have all rights necessary to grant this license.
      </p>

      <SectionHeading id="ip">8. Intellectual Property</SectionHeading>
      <p>
        The Services, including all software, features, visual interfaces, graphics, design, and
        content (excluding User Content), are owned by or licensed to FlowBook and are
        protected by intellectual property laws. Except as expressly permitted, you may not use any
        trademarks, logos, or branding without our prior written consent.
      </p>

      <SectionHeading id="feedback">9. Feedback</SectionHeading>
      <p>
        If you provide feedback, ideas, or suggestions, you grant us a perpetual, irrevocable,
        worldwide, royalty-free license to use and exploit the feedback without restriction or
        obligation to compensate you.
      </p>

      <SectionHeading id="third-parties">10. Third-Party Services</SectionHeading>
      <p>
        The Services may integrate with or depend on third-party platforms (e.g., calendar, video
        conferencing, analytics, hosting, authentication, email delivery, and payment processing
        providers). Your use of those services may be subject to their terms and privacy policies.
        We are not responsible for third-party services.
      </p>

      <SectionHeading id="privacy">11. Privacy and Data Protection</SectionHeading>
      <p>
        Our <a href="/privacy">Privacy Policy</a> describes how we collect, use, share, and protect
        personal data. To the extent we process personal data on your behalf, the data processing
        terms in the Privacy Policy (and any applicable Data Processing Addendum) apply. You are
        responsible for providing legally adequate privacy notices to your end users and obtaining
        any required consents.
      </p>

      <SectionHeading id="security">12. Security</SectionHeading>
      <p>
        We implement industry-standard administrative, physical, and technical safeguards designed
        to protect the security, confidentiality, and integrity of the Services and your data.
        However, no method of transmission or storage is perfectly secure; you use the Services at
        your own risk. We will notify you of data incidents as required by law.
      </p>

      <SectionHeading id="compliance">13. Compliance; Export</SectionHeading>
      <p>
        You represent that neither you nor your organization is located in or ordinarily resident
        in any embargoed country or territory, and that you are not subject to sanctions or listed
        on any restricted party list. You agree to comply with export control and sanctions laws in
        connection with your use of the Services.
      </p>

      <SectionHeading id="warranty">14. Disclaimers</SectionHeading>
      <p>
        THE SERVICES ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY
        KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING BUT NOT LIMITED TO WARRANTIES OF
        MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. WE DO NOT
        WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, SECURE, OR FREE OF HARMFUL
        COMPONENTS, OR THAT DEFECTS WILL BE CORRECTED.
      </p>

      <SectionHeading id="limitation">15. Limitation of Liability</SectionHeading>
      <p>
        TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT WILL FLOWBOOK OR ITS AFFILIATES,
        OFFICERS, EMPLOYEES, AGENTS, OR LICENSORS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL,
        CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA,
        GOODWILL, OR OTHER INTANGIBLE LOSSES, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE
        SERVICES, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. OUR TOTAL LIABILITY FOR ALL
        CLAIMS RELATING TO THE SERVICES WILL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID TO
        US FOR THE SERVICES IN THE TWELVE (12) MONTHS PRECEDING THE EVENT GIVING RISE TO THE CLAIM,
        OR (B) ONE HUNDRED U.S. DOLLARS (US$100).
      </p>

      <SectionHeading id="indemnification">16. Indemnification</SectionHeading>
      <p>
        You agree to defend, indemnify, and hold harmless FlowBook and its affiliates,
        officers, directors, employees, agents, and licensors from and against any claims,
        liabilities, damages, losses, and expenses, including reasonable attorneys’ fees, arising
        out of or in any way connected with (a) your access to or use of the Services, (b) your
        User Content, (c) your violation of these Terms, or (d) your violation of any law or the
        rights of any third party.
      </p>

      <SectionHeading id="termination">17. Suspension and Termination</SectionHeading>
      <p>
        We may suspend or terminate your access to the Services at any time, with or without cause
        or notice, including for any violation of these Terms, non-payment, suspected fraud, or to
        comply with legal requirements. Upon termination, your right to use the Services will cease
        immediately. Sections intended by their nature to survive termination shall survive.
      </p>

      <SectionHeading id="dispute">18. Governing Law; Dispute Resolution; Arbitration</SectionHeading>
      <p>
        These Terms are governed by the laws of the State of Delaware, without regard to its
        conflict of laws rules. Any disputes will be resolved through binding arbitration
        administered by the American Arbitration Association under its Commercial Arbitration Rules.
        YOU AND FLOWBOOK AGREE TO ARBITRATE ALL DISPUTES ON AN INDIVIDUAL BASIS; CLASS
        ACTIONS AND CLASS ARBITRATIONS ARE NOT PERMITTED. Notwithstanding the foregoing, either
        party may seek injunctive or equitable relief in any court of competent jurisdiction for
        claims relating to intellectual property or unauthorized access to the Services.
      </p>

      <SectionHeading id="dmca">19. Copyright; DMCA</SectionHeading>
      <p>
        If you believe content on the Services infringes your copyrights, you may submit a notice
        pursuant to the Digital Millennium Copyright Act (DMCA) by providing our designated agent
        with the required information. We may remove content and terminate accounts of repeat
        infringers in appropriate circumstances.
      </p>

      <SectionHeading id="changes">20. Changes to the Services and Terms</SectionHeading>
      <p>
        We may modify the Services and these Terms at any time. Material changes will be effective
        upon posting or as otherwise stated. Your continued use of the Services after changes become
        effective constitutes acceptance of the revised Terms.
      </p>

      <SectionHeading id="misc">21. Miscellaneous</SectionHeading>
      <ul>
        <li><strong>Entire Agreement:</strong> These Terms and any policies referenced herein constitute the entire agreement between you and FlowBook.</li>
        <li><strong>Severability:</strong> If any provision is held invalid, the remaining provisions will remain in full force and effect.</li>
        <li><strong>Assignment:</strong> You may not assign these Terms without our prior written consent. We may assign freely.</li>
        <li><strong>No Waiver:</strong> Our failure to enforce any provision is not a waiver of our right to enforce it later.</li>
        <li><strong>Notices:</strong> We may provide notices via the Services, email, or your account. You consent to electronic communications.</li>
        <li><strong>Force Majeure:</strong> We are not liable for delays or failures due to events beyond our reasonable control.</li>
      </ul>

      <SectionHeading id="contact">22. Contact</SectionHeading>
      <p>
        If you have questions about these Terms, please contact us at: support@flowbook.com
      </p>

      <SectionHeading id="data-processing">23. Data Processing and Privacy</SectionHeading>
      <p>
        Your privacy is important to us. Our collection, use, and protection of your personal data
        is governed by our Privacy Policy, which is incorporated into these Terms by reference.
        By using the Services, you consent to our data practices as described in our Privacy Policy.
      </p>
      <p>
        We may process personal data as a data controller or data processor, depending on the
        circumstances. When we act as a data processor on your behalf, we will process personal
        data in accordance with your instructions and applicable data protection laws. You are
        responsible for ensuring that you have a lawful basis for processing personal data and for
        providing appropriate privacy notices to data subjects.
      </p>
      <p>
        We implement appropriate technical and organizational measures to protect personal data
        against unauthorized or unlawful processing, accidental loss, destruction, or damage.
        However, no method of transmission over the internet or method of electronic storage is
        100% secure, and we cannot guarantee absolute security.
      </p>

      <SectionHeading id="api-terms">24. API and Integration Terms</SectionHeading>
      <p>
        If you access our application programming interfaces (APIs) or integrate third-party
        services with the Services, you must comply with our API usage guidelines and any
        applicable rate limits. You are responsible for maintaining the security of your API keys
        and credentials, and you must not share them with unauthorized parties.
      </p>
      <p>
        We may monitor API usage to ensure compliance with these Terms and to maintain service
        quality. Excessive or abusive API usage may result in rate limiting, suspension, or
        termination of your access to the APIs.
      </p>
      <p>
        When integrating third-party services, you acknowledge that such integrations are subject
        to the terms and privacy policies of those third parties. We are not responsible for the
        availability, accuracy, or content of third-party services, and we do not endorse or
        guarantee any third-party products or services.
      </p>

      <SectionHeading id="beta-features">25. Beta Features and Experimental Services</SectionHeading>
      <p>
        We may offer beta features, experimental services, or pre-release functionality
        ("Beta Features") for testing and feedback purposes. Beta Features are provided "as is"
        and may be unstable, incomplete, or contain bugs. We make no warranties regarding Beta
        Features and may modify or discontinue them at any time without notice.
      </p>
      <p>
        By using Beta Features, you acknowledge that they may not function as expected and may
        cause data loss or other issues. We recommend backing up your data before using Beta
        Features. Your use of Beta Features is at your own risk, and you should not rely on them
        for critical business operations.
      </p>
      <p>
        We may collect additional information about your use of Beta Features to improve our
        services and provide better user experiences. This information may include usage patterns,
        performance metrics, and feedback you provide.
      </p>

      <SectionHeading id="mobile-services">26. Mobile Services and Applications</SectionHeading>
      <p>
        Our Services may be available through mobile applications or mobile-optimized websites.
        Your use of mobile services may be subject to additional terms and conditions imposed by
        mobile app stores, carriers, or device manufacturers. You are responsible for any charges
        incurred through your mobile service provider.
      </p>
      <p>
        Mobile applications may request access to certain features of your device, such as
        location services, camera, microphone, or contacts. You can control these permissions
        through your device settings. Some features may not function properly if you deny
        requested permissions.
      </p>
      <p>
        We may send push notifications to your mobile device to provide important updates,
        reminders, or promotional information. You can manage notification preferences through
        your device settings or within the mobile application.
      </p>

      <SectionHeading id="international-use">27. International Use and Export Compliance</SectionHeading>
      <p>
        The Services are controlled and operated from the United States. We make no
        representation that the Services are appropriate or available for use in other
        jurisdictions. If you access the Services from outside the United States, you are
        responsible for compliance with local laws.
      </p>
      <p>
        You may not use the Services in any jurisdiction where such use would be illegal or
        would subject us to registration requirements. You are responsible for determining
        whether your use of the Services complies with applicable laws and regulations.
      </p>
      <p>
        The export and re-export of the Services may be controlled by the United States
        Export Administration Regulations and other applicable export control laws. You agree
        to comply with all applicable export control laws and regulations and not to export,
        re-export, or transfer the Services to any country or person prohibited by such laws.
      </p>

      <SectionHeading id="dispute-resolution">28. Alternative Dispute Resolution</SectionHeading>
      <p>
        Before pursuing formal legal action, we encourage you to contact us directly to
        resolve any disputes or concerns. Many issues can be resolved through open
        communication and good faith negotiations.
      </p>
      <p>
        If informal resolution is not successful, you may be required to participate in
        mediation or other alternative dispute resolution procedures before pursuing
        arbitration or litigation. The specific procedures will depend on the nature of
        the dispute and applicable law.
      </p>
      <p>
        Any dispute resolution proceedings will be conducted in English, and all
        communications, documents, and proceedings will be in English unless otherwise
        agreed by the parties or required by applicable law.
      </p>

      <SectionHeading id="survival">29. Survival of Terms</SectionHeading>
      <p>
        The following provisions will survive termination of these Terms and your access
        to the Services: Sections 7 (User Content; License; Representations), 8
        (Intellectual Property), 9 (Feedback), 15 (Limitation of Liability), 16
        (Indemnification), 18 (Governing Law; Dispute Resolution; Arbitration), 23
        (Data Processing and Privacy), and any other provisions that by their nature
        should survive termination.
      </p>
      <p>
        Termination of these Terms does not relieve you of any obligations that accrued
        prior to termination, including payment obligations, indemnification obligations,
        and obligations to return or destroy confidential information.
      </p>

      <SectionHeading id="severability">30. Severability and Waiver</SectionHeading>
      <p>
        If any provision of these Terms is held to be invalid, illegal, or unenforceable,
        the remaining provisions will continue in full force and effect. The invalid
        provision will be deemed modified to the minimum extent necessary to make it
        valid, legal, and enforceable.
      </p>
      <p>
        Our failure to enforce any right or provision of these Terms will not constitute
        a waiver of such right or provision. Any waiver must be in writing and signed by
        an authorized representative of FlowBook to be effective.
      </p>
      <p>
        These Terms constitute the entire agreement between you and FlowBook regarding
        the Services and supersede all prior or contemporaneous agreements, whether
        written or oral, relating to the subject matter of these Terms.
      </p>

      <SectionHeading id="notices">31. Notices and Communications</SectionHeading>
      <p>
        We may provide notices to you through the Services, by email, by posting on our
        website, or by any other means we deem appropriate. Notices will be effective
        when delivered or posted, whichever occurs first.
      </p>
      <p>
        You consent to receive electronic communications from us, including notices,
        updates, and promotional materials. You may opt out of promotional communications
        at any time by following the unsubscribe instructions in such communications.
      </p>
      <p>
        You are responsible for keeping your contact information current and for
        ensuring that our communications reach you. If you change your email address
        or other contact information, you must update your account settings promptly.
      </p>

      <SectionHeading id="force-majeure">32. Force Majeure</SectionHeading>
      <p>
        We will not be liable for any delay or failure to perform our obligations
        under these Terms due to circumstances beyond our reasonable control, including
        but not limited to acts of God, natural disasters, war, terrorism, riots,
        civil unrest, government actions, labor disputes, internet or telecommunications
        failures, or other events that are not reasonably foreseeable or preventable.
      </p>
      <p>
        If a force majeure event occurs, we will use reasonable efforts to resume
        normal operations as soon as practicable. We may suspend or modify our
        services temporarily to address the effects of such events.
      </p>

      <SectionHeading id="third-party-beneficiaries">33. Third-Party Beneficiaries</SectionHeading>
      <p>
        These Terms are for the benefit of you and FlowBook only. No third party
        is intended to be a beneficiary of these Terms, and no third party may
        enforce any provision of these Terms against either party.
      </p>
      <p>
        However, our affiliates, licensors, and service providers may enforce
        their rights under these Terms to the extent necessary to protect their
        interests in the Services and intellectual property.
      </p>

      <SectionHeading id="interpretation">34. Interpretation and Definitions</SectionHeading>
      <p>
        In these Terms, unless the context otherwise requires: (a) words in the
        singular include the plural and vice versa; (b) words of any gender include
        all genders; (c) references to "including" mean "including without limitation";
        (d) references to "or" are not exclusive; and (e) headings are for
        convenience only and do not affect the interpretation of these Terms.
      </p>
      <p>
        "Services" means all websites, applications, products, and services provided
        by FlowBook, including but not limited to scheduling, booking, calendar
        management, and related functionality.
      </p>
      <p>
        "User Content" means any content, data, information, or materials that you
        submit, post, upload, or otherwise provide through the Services, including
        but not limited to text, images, videos, files, and other digital content.
      </p>

      <SectionHeading id="updates">35. Updates and Modifications</SectionHeading>
      <p>
        We may update these Terms from time to time to reflect changes in our
        services, business practices, or applicable laws. We will notify you of
        material changes by posting the updated Terms on our website and updating
        the "Last updated" date.
      </p>
      <p>
        Your continued use of the Services after the effective date of any changes
        constitutes acceptance of the updated Terms. If you do not agree to the
        updated Terms, you must stop using the Services and terminate your account.
      </p>
      <p>
        We encourage you to review these Terms periodically to stay informed about
        our practices and your rights and obligations.
      </p>

      <p style={{ marginTop: "2rem", fontStyle: "italic" }}>
        This document is provided for informational purposes and does not constitute legal advice.
        You should consult with your legal counsel to tailor these Terms for your specific needs and
        applicable laws. The laws of your jurisdiction may provide you with additional rights or
        protections that cannot be waived by agreement. This document is intended to provide a
        comprehensive framework for the use of FlowBook's services while protecting both users and
        the company from potential legal issues and ensuring compliance with applicable regulations.
      </p>
    </main>
  );
}

