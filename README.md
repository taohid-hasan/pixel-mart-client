# PixelMart Client

Next.js App Router frontend for **PixelMart**, a digital products marketplace where independent creators sell UI kits, icons, templates, fonts, code, and other digital assets, and buyers discover, purchase, and download them.

## Live URL

- **Production Site:** `https://pixel-mart-client-ten.vercel.app` *(set after deploying this repository to Vercel and configuring environment variables)*

The client is deployed separately from **PixelMart Server** and proxies `/api/*` requests to the deployed API.

## Purpose

PixelMart Client gives buyers, sellers, and administrators one responsive interface for the marketplace:

- Buyers browse the catalog, get AI-powered product suggestions, manage a cart, pay through SSLCommerz, download purchased files, and review products.
- Independent creators apply for a seller account, publish and manage products, and track sales, earnings, and reviews.
- Administrators review seller applications and product listings, manage users, inspect orders and payments, and moderate reviews.

All API calls live in `src/lib/api` and use relative `/api` URLs. Authentication, sessions, role-based access, and business rules are enforced by the backend.

## Features

- **Public Storefront:** Home page with search, popular searches, asset-type shortcuts, featured/trending/recent products, featured creators, latest reviews, and marketplace highlights.
- **Explore Catalog:** Search products by name, description, tags, or creator with filters for category, price range, rating, and file type; sorting and pagination; responsive product cards with equal heights.
- **Product Details & Seller Profiles:** Gallery, pricing, file metadata, creator/seller information with storefront link, rating summary, reviews, and add-to-cart for signed-in buyers.
- **AI Recommendations:** Describe what you need on `/recommendations` and receive up to four approved product matches with AI-generated reasons for each suggestion.
- **Authentication:** Email/password login and registration with client-side password rules, Google OAuth, auth callback handling, session context, logout, and role-aware post-login redirects.
- **Protected Routes:** `src/proxy.ts` guards buyer, seller, and admin areas, validates the Better Auth session against the API, clears stale auth cookies on expiry, and redirects blocked or unauthorized users.
- **Buyer Dashboard:** Buyer overview, purchases with order details and ownership-protected downloads, review management, checkout with billing phone, cart with server-calculated totals, and SSLCommerz payment result pages.
- **Seller Workspace:** Seller overview with analytics charts, seller application page (`/become-seller`), product list, add/edit product forms with signed direct uploads to Cloudinary, sales table, earnings view, review list, and seller profile.
- **Admin Console:** Admin overview with analytics charts, user management, seller application review, product approval/rejection, order and payment inspection, and review moderation.
- **Profile & Onboarding:** Shared profile page for account details, phone, bio, and profile photo (paste an image URL or upload with ImgBB when configured).
- **Static Pages:** About, Contact (validated email-draft form, support methods, quick links, FAQ accordion), Privacy Policy, and Terms of Service with section navigation.
- **Resilience & Feedback:** Root and route-group `loading.tsx`, `error.tsx` with retry, custom `not-found.tsx`, empty states, error alerts, skeletons, toast notifications, and accessible focus states.
- **Responsive UI:** Mobile-first layouts using Tailwind CSS and shadcn/ui components, shared button/heading styles, equal-height card grids, a responsive navbar/footer, and an X (Twitter) social link.

## npm Packages

### Runtime Dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | `16.5.3` | App Router framework, server components, rewrites, proxy, Cache Components, Partial Prefetching |
| `react` | `19.3.1` | UI runtime |
| `react-dom` | `19.3.1` | React DOM renderer |
| `better-auth` | `^1.7.31` | Authentication and session client (`better-auth/react`) |
| `@base-ui/react` | `^1.10.0` | Accessible unstyled primitives behind shadcn/Base UI components |
| `@shadcn/react` | `^0.3.1` | shadcn headless React primitives |
| `shadcn` | `^4.24.1` | shadcn component tooling and Tailwind styles (`shadcn/tailwind.css`) |
| `class-variance-authority` | `^0.7.1` | Variant-based component styling |
| `cn` | `^0.5.2` | Tailwind class-name merging utility used by UI components |
| `lucide-react` | `^1.96.0` | Icon set used throughout the interface |
| `motion` | `^15.0.3` | Reveal, hover-lift, and provider animations with reduced-motion support |
| `recharts` | `^3.8.0` | Seller and admin analytics charts |
| `date-fns` | `^4.4.0` | Date formatting and relative dates |
| `cmdk` | `^1.1.1` | Command palette primitive used by shadcn command components |
| `embla-carousel-react` | `^8.6.0` | Carousel primitive used by shadcn carousel components |
| `input-otp` | `^1.5.0` | One-time-password input primitive |
| `react-day-picker` | `^10.0.3` | Calendar primitive used by shadcn calendar components |
| `react-resizable-panels` | `^4.28.0` | Resizable panel primitives |
| `shiki` | `^4.8.2` | Syntax highlighting for code block components |
| `tw-animate-css` | `^1.5.0` | Tailwind CSS animation utilities |

### Development Dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `tailwindcss` | `4.3.3` | Utility-first CSS framework |
| `@tailwindcss/turbopack` | `4.3.3` | Tailwind CSS loader configured for Turbopack |
| `typescript` | `^5` | Type checking |
| `@types/node` | `^20` | Node.js type definitions |
| `@types/react` | `^19` | React type definitions |
| `@types/react-dom` | `^19` | React DOM type definitions |
| `babel-plugin-react-compiler` | `1.0.0` | React Compiler support (enabled in `next.config.ts`) |
| `eslint` | `^10` | Linting |
| `eslint-config-next` | `16.5.3` | Next.js ESLint configuration |

## Environment Variables

Copy `.env.example` to `.env.local` for local development. Never commit `.env.local` or real secrets.

| Variable | Required | Local Example | Production Value |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:5000` | Deployed PixelMart Server origin, e.g. `https://pixel-mart-server.vercel.app` (no `/api` suffix or trailing slash) |
| `NEXT_PUBLIC_APP_URL` | Yes | `http://localhost:3000` | Deployed client origin, e.g. `https://pixel-mart-client.vercel.app`; must match the server's `CLIENT_URL` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | No | Empty | ImgBB API key enabling browser-side profile photo uploads; without it users can paste an image URL |

`NEXT_PUBLIC_*` variables are inlined at build time, so changing them requires a new build/redeploy.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start PixelMart Server on `http://localhost:5000` (or update `NEXT_PUBLIC_API_URL`) before signing in or loading API-backed data.

### Scripts

```bash
npm run dev    # Start development server
npm run build  # Production build and TypeScript checks
npm run start  # Serve the production build
npm run lint   # Run ESLint
```

## How the Client Talks to the API

1. **Same-Origin API Calls:** `src/lib/api/client.ts` sends every request to relative `/api/...` URLs with `credentials: "include"`.
2. **Rewrites:** `next.config.ts` rewrites `/api/:path*` to `${NEXT_PUBLIC_API_URL}/api/:path*`, so browsers never call the API origin directly and Better Auth session cookies stay on the client origin.
3. **Route Protection:** `src/proxy.ts` fetches `${NEXT_PUBLIC_API_URL}/api/auth/get-session` with the request cookie and an 8-second timeout, then redirects unauthenticated, blocked, or wrong-role users.
4. **Auth Client:** `src/lib/auth-client.ts` uses the browser origin on the client, `NEXT_PUBLIC_APP_URL` during server rendering, and `VERCEL_URL` as a preview fallback, with `basePath: "/api/auth"`.

## Vercel Production Deployment

1. **Deploy PixelMart Server first** and confirm `/api/health` responds. Note its production URL.
2. **Set server variables:** configure the server's `CLIENT_URL` with the client's production origin, optional `CORS_ORIGINS` for comma-separated preview origins, and `SERVER_URL` with the server origin.
3. **Import this repository into Vercel** with the Next.js framework preset (default build `npm run build`).
4. **Add client environment variables** in Vercel Project Settings for Production (and Preview if needed):
   - `NEXT_PUBLIC_API_URL=<server-production-origin>`
   - `NEXT_PUBLIC_APP_URL=<client-production-origin>`
   - `NEXT_PUBLIC_IMGBB_API_KEY=<optional>`
5. **Redeploy after env changes** because `NEXT_PUBLIC_*` values are baked into the build and rewrites are generated during build. Production builds on Vercel fail fast if `NEXT_PUBLIC_API_URL` is missing.
6. **OAuth redirect URI:** in Google Cloud, authorize `<client-origin>/api/auth/callback/google` so the proxied Better Auth callback succeeds.
7. **Payment redirects:** SSLCommerz returns to the server, which validates payment and redirects buyers to `<client-origin>/payment/success`, `/payment/fail`, or `/payment/cancel` using the server's `CLIENT_URL`.
8. **HTTPS cookies:** in production, Better Auth uses the `__Secure-` cookie prefix. `src/proxy.ts` clears those cookies with the `Secure`, `HttpOnly`, `SameSite=Lax`, and `Path=/` attributes so logout/expiry redirects work correctly over HTTPS on Vercel.
