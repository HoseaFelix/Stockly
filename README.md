# Stockly marketplace

Stockly is a grocery marketplace prototype for Osogbo. The home page lists local market goods and searches every market and store product. `/stores` is a store directory; each store opens its own `/stores/[storeSlug]` storefront. A custom order page accepts shopping lists for manual price checks and WhatsApp quotes. Product, store, price-range and delivery-fee data live in `data/catalog.js` so the catalogue can be edited in one place.

## Run locally

Use Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Edit the catalogue and prices

Open `data/catalog.js`:

- Add/edit local market items in `marketGoods`.
- Add/edit stores in `stores`; each store has its own `goods` array and banner image URL.
- Each store has a unique `slug` used in its storefront URL. Keep it URL-friendly and unique.
- Add images under `public/` and refer to them as `/filename.jpg`, or use a suitable image URL.
- Fill `priceRange.min` and `priceRange.max` (NGN) for the price band shown on a product card.
- Fill `checkoutPrice` with the actual per-unit NGN amount used for payment. Leave it `null` until the price is confirmed.
- Set `deliveryFee` to the delivery fee in NGN.

The checkout remains disabled until every item in the basket has a positive `checkoutPrice` and `deliveryFee` is set. For now, every sample product and the delivery fee intentionally have blank prices. The server recalculates totals from this file; it does not trust prices sent by the browser. The OPay request uses NGN minor units (kobo).

## Custom shopping lists

Account creation supports Email/Password, Google, and Apple. Email registration requests a customer name and WhatsApp number; social sign-in customers add those details in their account after signing in. A signed-in customer can submit a list, delivery neighbourhood and optional notes at `/custom-order`. The request is saved in Firestore’s `customOrders` collection with the customer’s saved WhatsApp number. Your team must manually review the request, check live market prices/availability, then send the quote using WhatsApp. Stockly does not send WhatsApp messages automatically and does not charge for a custom list.

## Firebase setup

1. Create a Firebase project and register a Web App in Project Settings.
2. Enable the desired providers under **Authentication → Sign-in method** (Email/Password, Google, and Apple are supported on `/account`).
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env.local`. Fill in the `NEXT_PUBLIC_FIREBASE_*` values from the Web App config.
5. Create a service account for server-side Firebase Admin access. Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` in `.env.local`. Keep the private key server-only; never add a `NEXT_PUBLIC_` prefix.
6. Install the Firebase CLI, select the project with `firebase use --add`, then deploy `firestore.rules` with `firebase deploy --only firestore:rules`. Orders can only be read by their customer or assigned rider. Customers can read their own account and custom-order request. Browser-side writes are denied; trusted server routes write profiles, orders and custom order requests.
7. Set Firebase and OPay secrets as environment variables in your hosting provider too. Restart the development server after changing `.env.local`.

Firebase Authentication handles account credentials. The Firestore `users` collection stores account name and WhatsApp number. The `orders` collection stores order items and price snapshots, customer contact, delivery address and map pin, payment state, rider assignment and live rider coordinates. The `customOrders` collection stores submitted shopping lists, delivery area, notes and WhatsApp contact for manual quotes.

## OPay setup

1. Create and activate an OPay merchant account with online cashier access. Ask OPay to confirm your account is enabled for Nigeria NGN web checkout.
2. In OPay’s API Keys & Webhooks section, copy the merchant ID, public key and private/secret key into `OPAY_MERCHANT_ID`, `OPAY_PUBLIC_KEY`, and `OPAY_SECRET_KEY`.
3. Leave `OPAY_ENV=sandbox` while integrating. The server creates an OPay hosted Cashier session and redirects the customer to its `cashierUrl`. Payment callbacks are signature-checked and cross-verified with OPay’s payment-status endpoint before marking the order paid.
4. Deploy the site to a public HTTPS URL and set `APP_BASE_URL` to that exact origin (no trailing slash). In OPay’s dashboard, set the callback/webhook URL to `https://YOUR_DOMAIN/api/payments/opay/callback`.
5. Complete OPay sandbox end-to-end verification. Switch `OPAY_ENV=live` and use live merchant keys only after OPay enables production checkout and you have validated the live configuration.

Do not put OPay keys in browser code, public environment variables, source control, or screenshots. The hosted payment form keeps card details out of Stockly.

## Location and rider tracking

The checkout map is based on OpenStreetMap tiles and browser geolocation. Customers must choose or pin a delivery point. Browser geolocation requires customer permission and a secure HTTPS context in production. Customers can view the saved drop-off point and the assigned rider’s latest shared location on `/orders/[orderId]`.

To onboard a rider, create an Email/Password Firebase account and copy their UID from Firebase Authentication. With server Admin credentials in `.env.local`, run `npm run rider:enable -- RIDER_FIREBASE_UID`; the included trusted Admin SDK script sets their `{ "role": "rider" }` custom claim. Then set that UID as `assignedRiderId` on the correct order document in Firestore and set its status to `rider_assigned`. The rider signs out and back in, opens `/rider`, enters the assigned order ID, and starts sharing location. The rider route checks the custom claim and order assignment before it accepts a GPS update.

You still need an operations process to review orders, assign riders, change order stages, handle substitutions/refunds, and support delivery problems. That dispatch/admin dashboard and rider onboarding interface are not included yet. The current rider console is a basic location-sharing screen, not a complete delivery app. For a public launch, choose a commercial map-tile provider or review OpenStreetMap tile usage limits and attribution requirements; the public OSM tile service is not a guaranteed high-volume hosting service.

## Before taking real orders

- Fill in every product `priceRange` and `checkoutPrice`, and set a confirmed `deliveryFee` in `data/catalog.js`.
- Add final product and store banner photos to `public/` and replace the sample remote image URLs if desired.
- Add valid Firebase Web App and Admin credentials to local and production environments. Deploy Firestore security rules.
- Complete OPay merchant activation, configure sandbox and live keys, callback URL and HTTPS domain, then verify payments end to end.
- Create the first rider account, grant the `rider` custom claim, and agree on the manual dispatch process.
- Replace the privacy contact placeholder in `app/privacy/page.js`; review privacy, retention, refunds and customer support practices for the actual business.
- Decide delivery zones, delivery hours, substitutions, cancellation/refund rules and how out-of-stock goods are handled.
- Set up production monitoring, backups, Firebase billing alerts and an abuse/rate-limiting service for public APIs.

## Routes

- `/` — local market catalogue and cross-store search
- `/stores` — store directory
- `/stores/[storeSlug]` — the selected store’s separate storefront
- `/custom-order` — submit a custom shopping list for a WhatsApp quote
- `/account` — create account and sign in
- `/cart` — basket
- `/checkout` — delivery details, map pin and OPay handoff
- `/orders/[orderId]` — customer order status and rider map
- `/rider` — rider location-sharing console
- `/privacy` — marketplace privacy policy draft
- `/pre-register` — redirects to `/account` for old links
