# Stockly project handoff

Keep this document current whenever work continues so another agent can pick up from the latest state.

## Product intent

Stockly is moving from a pre-launch page to an Osogbo grocery marketplace. The home page is the general catalogue for local market goods and vegetables. Customers can search the entire catalogue, including products listed by supermarkets. `/stores` is a directory that only lists stores; each store links to its own storefront at `/stores/[storeSlug]`. Product cards display the selling store below the product name and price so a customer can see the source in search results.

Customers should also be able to submit a custom shopping list. The Stockly team checks availability and prices, then communicates a quote through WhatsApp. Account registration asks for a WhatsApp number and delivery address; both are stored with the profile, and the number is included on custom order requests.

## Current implementation (updated 2026-12-07)

- `data/catalog.js` is the editable catalogue source. It exports `marketGoods`, `stores`, `marketCategories`, `deliveryFee`, `findGood` and `getAllStoreGoods`.
- Product `priceRange` values and `checkoutPrice` values are intentionally `null`. `deliveryFee` is intentionally `null`. Do not treat this as a missing-code bug: checkout is kept disabled until Stockly enters verified prices.
- Store data is an array of store objects. Each has a unique URL `slug`, banner, details and `goods` array. Current demo store slugs are `btq` and `lead-mall`.
- `/stores` lists stores and does not embed their goods. `/stores/[storeSlug]` resolves a store from the data array and shows that store’s searchable catalogue. `generateStaticParams()` is used because this project has `cacheComponents: true`.
- Home search covers `marketGoods` and every store’s `goods`; plural query words are normalized so a search such as “yoghurts” matches “yoghurt” items.
- `ProductCard` shows the source name underneath the title/price row. Local market entries show “Local market”; store entries show their store name.
- Home search filters the full product/store catalogue by substring in product or store names and renders matching product cards directly below the search field. Category chips filter the same full catalogue. Browser check confirmed `ri` returns four matches and Vegetables returns six.
- `/account` supports Firebase Email/Password, Google, and Apple popup sign-in. Email registration requests name, WhatsApp number and delivery address. Social sign-in users can add these details in the account profile form before custom ordering. `POST /api/profile` saves the profile to Firestore `users/{uid}` using Firebase Admin after ID-token verification.
- The responsive header keeps the Stockly mark and company name at the left, uses a hamburger dropdown at tablet/mobile widths, and exposes profile/account navigation. Account registration and profile editing collect name, WhatsApp number and delivery address; `POST /api/profile` persists all three in Firestore `users/{uid}`.
- `/custom-order` lets a signed-in customer submit a list, neighbourhood and notes. `POST /api/custom-orders` requires the saved WhatsApp profile and writes to Firestore `customOrders`. The success message says a person will check prices and contact them on WhatsApp.
- Custom order pricing/contact is manual. There is no WhatsApp Business API integration or staff quote dashboard. Operations will need to read requests in Firebase Console (or build an internal queue) and message the saved number themselves.
- Firebase rules permit customers to read their own profile, orders and custom order requests. Server-side Firebase Admin routes write those documents. Rider reads require the assigned-rider UID and custom claim `role: rider`.
- Existing OPay hosted checkout, signed callback/status verification, basket, order tracking, location picker and basic rider location screen remain in place. Payment amounts are server-calculated from `data/catalog.js`.
- OpenStreetMap/Leaflet is used for checkout and rider maps. Public tile service usage/production hosting needs review before launch.
- Product/store images are sample Unsplash URLs. Replace them with Stockly-approved images or local `/public` assets.
- `/pre-register` redirects to `/account`; the old survey endpoint/component/schema are removed. The old Firestore `preregistrations` rule stays explicitly deny-all.
- `README.md` contains local setup, Firebase, OPay, pricing, custom order and rider notes. `.env.example` lists expected environment variables.

## Main files

- Product/store data and blank prices: `data/catalog.js`
- Home search and marketplace: `components/MarketplaceHome.js`, `components/ProductCard.js`
- Store list: `components/StoresBrowser.js`, `app/stores/page.js`
- Individual storefront: `components/StoreFrontBrowser.js`, `app/stores/[storeSlug]/page.js`
- Customer account and WhatsApp profile: `components/AccountForm.js`, `app/api/profile/route.js`
- Custom order request: `components/CustomOrderForm.js`, `app/api/custom-orders/route.js`
- Firebase client/admin setup and access rules: `lib/firebase-client.js`, `lib/firebase-admin.js`, `firestore.rules`
- OPay/order flows: `lib/opay.js`, `app/api/orders/`, `app/api/payments/opay/callback/route.js`
- Rider location: `components/RiderConsole.js`, `app/api/rider/location/route.js`
- Marketplace visual styles: `app/marketplace.css`

## Work still needed from Stockly

1. Enter verified `priceRange.min`, `priceRange.max`, and per-item `checkoutPrice` values in `data/catalog.js`; set `deliveryFee`.
2. Replace demo products/store names, details and sample photos with approved real catalogue content.
3. Create Firebase Web App/Auth/Firestore, fill local and production env vars, and deploy `firestore.rules`.
4. Activate OPay merchant checkout, configure sandbox/live credentials and callback URL, then run provider-approved end-to-end payment checks.
5. Assign/dispatch riders manually for now. The trusted script `npm run rider:enable -- RIDER_FIREBASE_UID` grants the rider claim; set `assignedRiderId` and status on the order in Firestore.
6. Review OSM tile requirements and pick a suitable production tile provider, finalize service zones and operations (substitutions, refunds, delivery states), add privacy contact and review the privacy policy.

## Validation state

The security upgrade worktree uses Next.js `16.5.1` and `eslint-config-next` `16.5.1`. `npm run build` completed successfully with webpack after the dynamic order route moved its `params` read under Suspense. `npm audit` reported no advisory for Next.js, but reported 19 vulnerabilities elsewhere in the dependency tree (2 critical, 4 high, 13 moderate); review those separately. OAuth, Firestore, WhatsApp, and OPay flows were not live-tested as part of this upgrade.

## Progress log

- 2026-12-07: Replaced the store catalogue page with a store-only directory and added slug storefront pages. Updated product cards to show vendor names under the item/price. Added several yoghurt samples and plural-aware home search. Added a custom order flow, required WhatsApp number at account registration, profile storage and Firestore custom-order persistence. Updated privacy, README and security rules. Created this handoff document.
- 2026-12-07: Made home search results visible directly below the input as customers type, with name substring matching and a live count, after the customer reported that typing showed no visible response.
- 2026-12-07: Consolidated home search and category filtering into a single filter over market and store goods. Verified live `ri` results and the Vegetables category in the local browser.
- 2026-12-09: Added Google and Apple popup sign-in buttons to `/account`, with provider error messages and Apple email/name scopes. Added setup guidance to the handoff. Social sign-in customers must still save a WhatsApp number in account details before custom orders.
- 2026-12-09: Upgraded Next.js and `eslint-config-next` from 16.4.3 to 16.5.1 in branch `codex/next-16.5.1` at `C:\Users\felix\Desktop\my portfolio\grocerly-next-16.5.1`; set `experimental.agentUpgrade` to `security`. Wrapped dynamic order params in Suspense to resolve the build's prerender error. Production build passed.
- 2026-12-09: On branch `codex/whatsapp-number-format`, normalized common WhatsApp formatting before API validation. Added responsive hamburger navigation, profile/account entry points, and required editable delivery address collection persisted with the user’s Firebase profile.
- 2026-12-09: Fixed narrow-screen basket layout: widened the header basket control so its icon and count fit, and separated each basket line’s quantity and remove controls into distinct positions.
