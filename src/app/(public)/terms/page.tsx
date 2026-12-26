import Link from "next/link";
import {
  LegalList,
  LegalPage,
  type LegalSection,
} from "@/components/static/legal-page";

const LAST_UPDATED = "December 26, 2026";

const sections: LegalSection[] = [
  {
    id: "acceptance-of-terms",
    title: "Acceptance of terms",
    content: (
      <>
        <p>
          These Terms of Service govern your access to and use of PixelMart,
          including browsing the catalog, creating an account, purchasing
          digital products, or selling as a creator. By using PixelMart, you
          agree to these terms and to our{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <p>
          If you do not agree to these terms, please do not use the
          marketplace.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Accounts",
    content: (
      <>
        <p>
          You may need an account to purchase products, download files, post
          reviews, or sell on PixelMart. You agree to:
        </p>
        <LegalList
          items={[
            "Provide accurate and current information when registering or submitting a seller application.",
            "Keep your login credentials secure and not share access to your account.",
            "Accept responsibility for all activity that happens under your account.",
            "Notify us promptly if you believe your account has been accessed without permission.",
          ]}
        />
        <p>
          You must be old enough to form a binding contract in your jurisdiction
          to use PixelMart. We may suspend or close accounts that violate these
          terms.
        </p>
      </>
    ),
  },
  {
    id: "marketplace-role",
    title: "How the marketplace works",
    content: (
      <>
        <p>
          PixelMart provides a marketplace for independent creators
          (&ldquo;sellers&rdquo;) to offer digital products (&ldquo;products&rdquo;)
          to buyers. PixelMart is not the seller of products listed by third
          parties, and sellers are responsible for their own listings, content,
          and compliance with applicable law.
        </p>
        <p>
          We review products before they are published and may approve, reject,
          archive, or remove any listing, store, review, or other content that
          we believe violates these terms or does not meet our quality
          standards.
        </p>
      </>
    ),
  },
  {
    id: "buying-and-payments",
    title: "Purchasing and payments",
    content: (
      <>
        <LegalList
          items={[
            "Prices are displayed in U.S. dollars unless stated otherwise, and the total shown at checkout includes any applicable discounts.",
            "Payments are processed by a third-party payment gateway. By placing an order, you authorize us and our gateway partner to charge the amount shown at checkout.",
            "An order must be successfully paid before access to download the purchased products is provided.",
            "Products are digital and are delivered through your buyer dashboard. No physical goods are shipped.",
            "If a payment fails, is cancelled, or is reversed, the order may remain unpaid, be cancelled, or lose download access.",
          ]}
        />
        <p>
          You are responsible for reviewing product descriptions, previews, file
          types, and compatibility before completing a purchase.
        </p>
      </>
    ),
  },
  {
    id: "seller-terms",
    title: "Selling on PixelMart",
    content: (
      <>
        <p>If you sell on PixelMart, you additionally agree that:</p>
        <LegalList
          items={[
            "You must submit a seller application and be approved before publishing products.",
            "You will keep your store information, contact details, and product listings accurate and up to date.",
            "You own or have all necessary rights and licenses to sell every product and asset you upload.",
            "Your products and store content will not contain malware, unlawful material, or content that infringes the rights of others.",
            "PixelMart may retain a commission on sales as disclosed in your seller dashboard. Your earnings, fees, and any payout details are shown there.",
            "We may remove products, withhold or adjust earnings related to failed payments, chargebacks, or violations, and suspend seller privileges if these terms are broken.",
          ]}
        />
      </>
    ),
  },
  {
    id: "licenses-and-intellectual-property",
    title: "Licenses and intellectual property",
    content: (
      <>
        <LegalList
          items={[
            "Sellers keep ownership of the products they create and list on PixelMart.",
            "When you buy a product, you receive a limited, non-exclusive, non-transferable license to use the downloaded files for your own personal or commercial projects, unless the listing states different terms.",
            "You may not resell, redistribute, share, or make downloaded files available as standalone files, in a competing marketplace, or in a way that competes with the original product.",
            "The PixelMart name, logo, site design, software, and platform content belong to PixelMart or its licensors. You may not copy or use them without permission.",
          ]}
        />
      </>
    ),
  },
  {
    id: "reviews-and-user-content",
    title: "Reviews and user content",
    content: (
      <>
        <p>
          You may be able to post reviews, ratings, comments, store details, and
          product listings. You keep ownership of content you submit, and you
          grant PixelMart a non-exclusive, worldwide, royalty-free license to
          host, display, and use that content to operate and promote the
          marketplace.
        </p>
        <LegalList
          items={[
            "Reviews must reflect your genuine experience with the product or seller.",
            "Content must not be unlawful, misleading, abusive, hateful, spammy, or invasive of another person's privacy.",
            "You must not post confidential information, malicious code, or content you do not have the right to share.",
            "We may edit, hide, or delete content that violates these terms or our marketplace standards.",
          ]}
        />
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    content: (
      <>
        <p>When using PixelMart, you agree not to:</p>
        <LegalList
          items={[
            "Break any law or infringe the rights of PixelMart, creators, buyers, or any third party.",
            "Upload or share viruses, malware, or any code designed to harm devices, accounts, or the marketplace.",
            "Impersonate another person or misrepresent your affiliation with anyone.",
            "Scrape, crawl, or use automated tools to access the marketplace in a way that places an unreasonable load on our systems or bypasses rate limits.",
            "Interfere with the security, availability, or proper operation of PixelMart.",
            "Place fraudulent orders, abuse promotions, or attempt to gain unauthorized access to accounts or systems.",
          ]}
        />
        <p>
          We may suspend or terminate access for anyone who violates this
          section.
        </p>
      </>
    ),
  },
  {
    id: "ai-recommendations",
    title: "AI recommendations",
    content: (
      <>
        <p>
          PixelMart offers an AI Recommendations feature that suggests approved
          products in response to a query you write. Recommendations are
          generated automatically by an AI model from a limited set of candidate
          products and include a short explanation.
        </p>
        <LegalList
          items={[
            "Results are suggestions only and may be incomplete, inaccurate, or unsuitable for your specific needs.",
            "AI recommendations are not professional advice, and we do not guarantee that any suggested product will meet your requirements.",
            "The feature is subject to rate limits and may be unavailable from time to time.",
            "You are responsible for reviewing product details, licenses, and compatibility before making a purchase.",
          ]}
        />
      </>
    ),
  },
  {
    id: "third-party-services",
    title: "Third-party services",
    content: (
      <p>
        PixelMart relies on third-party providers for services such as Google
        sign-in, payment processing, hosting, image delivery, and AI
        recommendations. Your use of those services may be subject to their own
        terms and privacy policies. We are not responsible for the practices or
        availability of third-party services.
      </p>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    content: (
      <p>
        To the maximum extent permitted by law, PixelMart and the marketplace
        are provided &ldquo;as is&rdquo; and &ldquo;as available,&rdquo; without
        warranties of any kind, whether express or implied, including implied
        warranties of merchantability, fitness for a particular purpose, and
        non-infringement. We do not warrant that the service will be
        uninterrupted, error-free, or completely secure, or that every product
        or download will always be available.
      </p>
    ),
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of liability",
    content: (
      <p>
        To the maximum extent permitted by law, PixelMart and its team will not
        be liable for any indirect, incidental, special, consequential, or
        punitive damages, or for any loss of profits, data, or goodwill, arising
        out of or related to your use of PixelMart. Our total liability for any
        claim relating to the service will not exceed the greater of the amount
        you paid to PixelMart in the six months before the claim arose or one
        hundred U.S. dollars (US$100).
      </p>
    ),
  },
  {
    id: "suspension-and-termination",
    title: "Suspension and termination",
    content: (
      <p>
        We may suspend or terminate your access to PixelMart, remove content,
        or cancel orders if you violate these terms, if we believe there is a
        risk of harm or fraud, or if required by law. You may stop using
        PixelMart at any time. Sections that by their nature should survive
        termination, including ownership, disclaimers, liability limits, and
        governing law, will continue to apply.
      </p>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law",
    content: (
      <p>
        These terms are governed by the laws of the State of California,
        without regard to its conflict of law rules. Any dispute arising from
        these terms or your use of PixelMart will be brought in the state or
        federal courts located in San Francisco County, California, unless
        applicable law requires otherwise.
      </p>
    ),
  },
  {
    id: "changes-to-these-terms",
    title: "Changes to these terms",
    content: (
      <>
        <p>
          We may update these terms from time to time. When we do, we will post
          the revised terms on this page and update the date at the top. If the
          changes are material, we may also provide notice on the site or
          through your account.
        </p>
        <p>
          Your continued use of PixelMart after the revised terms take effect
          means you accept the updated terms.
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
          If you have questions about these Terms of Service, please contact
          us:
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

export default function TermsOfServicePage() {
  return (
    <LegalPage
      badge="Terms"
      title="Terms of Service"
      description="The rules for buying, selling, and using PixelMart, including payments, licenses, reviews, and AI recommendations."
      updated={LAST_UPDATED}
      sections={sections}
    />
  );
}
