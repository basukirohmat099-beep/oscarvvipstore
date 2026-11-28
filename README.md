# Nova Digital Store v1.1 — Digital Product Shop

Demo storefront for digital products. Includes catalog, search/sorting, cart, local wishlist, local order history, and browser-based product admin. Added products:
- Panel VPS Pterodactyl
- Script JPM Bot WhatsApp
- Script Bot WhatsApp MD

## Run locally (with payment API bridge)
1. Install Node.js 18+.
2. Extract this ZIP, open a terminal in `digital-store`.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and configure `PAYMENT_API_URL` and `PAYMENT_API_KEY`.
5. Run `npm start`.
6. Visit `http://localhost:3000`.

The API bridge uses a generic JSON invoice request and recognizes common response fields (`payment_url`, `checkout_url`, `invoice_url`, `qr_url`). Payment providers have different payload formats, authentication rules, and webhook signature algorithms. **This bridge is a starter adapter, not a completed provider-specific integration.** Adapt the request and response mapping to your chosen provider's official API docs.


## Payment API bridge
- `POST /api/create-payment`: forwards a generic invoice payload to the configured provider from the server (API key is never placed in frontend code).
- `GET /api/health`: basic server status.
- `POST /api/payment-webhook`: placeholder that intentionally does not mark orders as paid.

Before real production payments, do all of the following:
- Integrate a specific payment provider and its documented request/response schema.
- Fetch product pricing from a trusted server database; do not trust frontend-sent totals (current project is a frontend demo).
- Persist orders and payments in a database.
- Verify provider webhook signatures and reconcile transaction status via provider API.
- Implement secure digital delivery only after confirmed paid status.
- Configure HTTPS, proper return/callback URLs, secrets, access controls, rate limits, and error monitoring.

## Demo behavior
Product data, cart, wishlist, and order history are stored in browser `localStorage`. This is not a production admin/account system. Admin changes are local to that browser. Payment cannot be considered live until the provider-specific adapter, trusted server-side order/database logic, and webhook verification are completed.
