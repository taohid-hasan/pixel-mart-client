import Link from "next/link";
import {
  LegalList,
  LegalPage,
  type LegalSection,
} from "@/components/static/legal-page";

const LAST_UPDATED = "December 26, 2026";

const sections: LegalSection[] = [
  {
    id: "overview",
    title: "Overview",
    content: (
      <>
        <p>
          PixelMart is a digital marketplace where independent creators sell
          digital products and buyers discover, purchase, and download them.
          This Privacy Policy explains what information we collect, how we use
          it, and the choices you have when you use PixelMart.
        </p>
        <p>
          By using PixelMart, you agree to the collection and use of information
          described in this policy. If you do not agree, please do not use the
          service.
        </p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    content: (
      <>
        <p>
          We collect information you provide directly to us, information
          generated as you use PixelMart, and limited information shared by
          service providers:
        </p>
        <LegalList
          items={[
            <>
              <strong>Account information.</strong> Your name, email address,
              profile image, and login credentials when you register, or the
              basic profile details shared by Google if you choose to sign in
              with Google.
            </>,
            <>
              <strong>Seller information.</strong> Store name, store
              description, contact information, and other details you submit in
              a seller application or add to your seller profile.
            </>,
            <>
              <strong>Orders and payments.</strong> Products in your cart,
              orders, payment status, transaction references, and gateway
              validation details such as card brand or card type. Payments are
              processed by our payment gateway partner, and we do not collect
              or store full card numbers.
            </>,
            <>
              <strong>Content and activity.</strong> Reviews, ratings, comments,
              product listings, uploaded images, download activity, and the
              products you purchase or view.
            </>,
            <>
              <strong>AI recommendation queries.</strong> The text you enter on
              the AI Recommendations page and the approved product details used
              to generate suggestions, which are sent to our AI provider to
              produce results.
            </>,
            <>
              <strong>Technical information.</strong> Device and browser
              details, IP address, and request timestamps used for security,
              rate limiting, and keeping the service reliable.
            </>,
          ]}
        />
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    content: (
      <>
        <p>We use the information we collect to:</p>
        <LegalList
          items={[
            "Create and manage accounts and keep you signed in.",
            "Operate storefronts, listings, carts, checkout, orders, and product downloads.",
            "Review seller applications, approve or reject products, and moderate reviews.",
            "Generate AI recommendations and explain why each suggested product was selected.",
            "Send service-related messages about your account, orders, or seller activity.",
            "Protect the marketplace against fraud, abuse, unauthorized access, and excessive automated requests.",
            "Understand how PixelMart is used so we can improve the catalog and user experience.",
          ]}
        />
      </>
    ),
  },
  {
    id: "cookies-and-sessions",
    title: "Cookies and sessions",
    content: (
      <>
        <p>
          We use essential cookies and similar storage to keep you signed in
          and to protect your session while you browse, shop, or manage your
          store. We do not use advertising cookies to track you across other
          websites.
        </p>
        <p>
          You can control cookies through your browser settings, but disabling
          essential cookies may prevent you from signing in or completing a
          purchase.
        </p>
      </>
    ),
  },
  {
    id: "how-we-share-information",
    title: "How we share information",
    content: (
      <>
        <p>
          We do not sell your personal information. We share information only
          in the following circumstances:
        </p>
        <LegalList
          items={[
            <>
              <strong>Service providers.</strong> Companies that help us host
              and operate PixelMart, including authentication providers,
              payment processing, image hosting, and AI recommendation
              services, may process information on our behalf.
            </>,
            <>
              <strong>Other users.</strong> Your name and profile image appear
              alongside reviews you post, and your store name, description,
              and public profile appear on your seller page. We do not show
              buyer contact details publicly.
            </>,
            <>
              <strong>Legal and safety reasons.</strong> We may disclose
              information if required by law, to respond to valid legal
              requests, or to protect the rights, safety, and security of
              PixelMart, our users, or the public.
            </>,
            <>
              <strong>Business changes.</strong> If PixelMart is involved in a
              merger, acquisition, financing, or sale of assets, information
              may be transferred as part of that transaction, subject to this
              policy.
            </>,
          ]}
        />
      </>
    ),
  },
  {
    id: "data-retention-and-security",
    title: "Data retention and security",
    content: (
      <>
        <p>
          We keep your information while your account is active and for as
          long as needed to provide the marketplace, resolve disputes, prevent
          fraud, and meet legal or accounting obligations. When information is
          no longer needed, we take reasonable steps to delete or anonymize it.
        </p>
        <p>
          We use reasonable technical and organizational safeguards designed to
          protect your information. However, no method of transmission over the
          internet or electronic storage is completely secure, so we cannot
          guarantee absolute security.
        </p>
      </>
    ),
  },
  {
    id: "your-choices-and-rights",
    title: "Your choices and rights",
    content: (
      <>
        <p>
          Depending on where you live, you may have the right to access,
          correct, delete, or restrict the processing of your personal
          information. You can:
        </p>
        <LegalList
          items={[
            "Update your name, profile image, and store details from your account and seller profile pages.",
            "Contact us to request a copy of your information or to ask us to correct or delete it.",
            "Ask us to delete your account, after which we will remove or anonymize your personal information except where we need to keep records for legal, tax, or fraud-prevention reasons.",
            "Manage Google sign-in permissions through your Google account settings if you choose to sign in with Google.",
          ]}
        />
        <p>
          To exercise any of these choices, email{" "}
          <a href="mailto:support@pixelmart.com">support@pixelmart.com</a>. We
          may need to verify your identity before completing a request.
        </p>
      </>
    ),
  },
  {
    id: "childrens-privacy",
    title: "Children's privacy",
    content: (
      <p>
        PixelMart is not directed to children under 13, and we do not knowingly
        collect personal information from children under 13. If you believe a
        child has provided us with personal information, please contact us and
        we will take steps to delete it.
      </p>
    ),
  },
  {
    id: "changes-to-this-policy",
    title: "Changes to this policy",
    content: (
      <>
        <p>
          We may update this Privacy Policy from time to time. When we do, we
          will post the revised policy on this page and update the date at the
          top. If the changes are material, we may also provide a notice on the
          site or through your account.
        </p>
        <p>
          Your continued use of PixelMart after the revised policy takes effect
          means you accept the updated policy.
        </p>
      </>
    ),
  },
  {
    id: "contact-us",
    title: "Contact us",
    content: (
      <>
        <p>
          If you have questions or requests about this Privacy Policy or your
          information, please reach out to us:
        </p>
        <LegalList
          items={[
            <>
              Email: <a href="mailto:support@pixelmart.com">support@pixelmart.com</a>
            </>,
            <>
              Phone: <a href="tel:+15551234567">+1 (555) 123-4567</a>
            </>,
            "Address: PixelMart, 123 Market Street, San Francisco, CA 94103",
            <>
              Or use our <Link href="/contact">Contact page</Link>.
            </>,
          ]}
        />
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      badge="Privacy"
      title="Privacy Policy"
      description="How PixelMart collects, uses, and protects your information when you buy, sell, or browse on the marketplace."
      updated={LAST_UPDATED}
      sections={sections}
    />
  );
}
