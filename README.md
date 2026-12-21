# WealthWay

Website + Node.js backend in one folder. The server serves the pages in `public/` and the API at `/api/...`.

## What's inside

- `server.js` — Express API, M-Pesa Daraja payment integration, loan request workflow and static website server.
- `src/catalog.js` — earning categories and task catalogue, including hotel entries.
- `src/db.js` — JSON database (`data/db.json`).
- `public/` — website pages, styles and browser scripts.
- `.env.example` — environment-variable template.

## Run locally

1. Install Node.js 18 or newer.
2. Open this folder in VS Code and run `npm install`.
3. Copy `.env.example` to `.env` and set the values below.
4. Run `npm start` and open `http://localhost:3000`.

## NovaHost / cPanel deployment

1. Open **Setup Node.js App** and select Node.js 18 or newer.
2. Set the application root to your existing WealthWay folder and startup file to `server.js`.
3. Upload and extract this ZIP into the application root. Do not overwrite the production `data/db.json` or `.env` when updating an existing installation.
4. Add the environment variables in the Node.js App screen.
5. Run **NPM Install**, then restart the application.

## Environment variables

- `JWT_SECRET`: long random secret.
- `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_PHONE`: initial administrator credentials; change the password before launch.
- `COMMISSION_RATE`: referral commission fraction; `0.10` means 10%.
- `MIN_WITHDRAW`: minimum withdrawal in KES.
- `AUTO_APPROVE`: keep `false` to require admin review of task submissions.
- `REQUIRE_ACCOUNT_APPROVAL`: whether new registrations also need admin approval.
- `MPESA_ENV`: `sandbox` for testing, `production` for real payments.
- `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`: from your Daraja app's Credentials tab. Keep them private.
- `MPESA_SHORTCODE`: `174379` in sandbox; your Paybill (or Till Head Office/Store number) in production.
- `MPESA_PASSKEY`: the sandbox passkey in sandbox; the Lipa Na M-Pesa Online passkey Safaricom emails you after Go Live.
- `MPESA_TRANSACTION_TYPE`: `CustomerPayBillOnline` (Paybill) or `CustomerBuyGoodsOnline` (Till).
- `MPESA_PARTY_B`: only for a Till, the Till number.
- `MPESA_CALLBACK_URL`: public HTTPS callback; default is `https://YOUR-DOMAIN/api/payments/webhook`. Daraja rejects `localhost`.

Do not put M-Pesa credentials in browser JavaScript or commit `.env` to GitHub.

## M-Pesa Daraja payments

WealthWay sends an STK Push through Safaricom Daraja (`/mpesa/stkpush/v1/processrequest`). Safaricom posts the result to `/api/payments/webhook`; the server then confirms it with the STK Query API (`/mpesa/stkpushquery/v1/query`) before granting access. While the member waits, the status endpoint also queries Daraja (at most every 10 seconds), so payments still complete if the callback is delayed.

The app collects no email address. Members pay KES 100 once to activate their account and KES 100 separately for each individual task they unlock. An already-unlocked task does not require another payment.

## Loan requests

Members pay a one-time KES 100 loan-access activation fee before they can submit a loan request. Requests are stored as pending and appear in **Admin → Loan requests**. An administrator must approve or decline each request. Approval records the admin's decision; it does not automatically disburse funds.

## Admin dashboard

Open `/admin` after signing in with the administrator account. Admin tools include task submissions, withdrawals, new accounts, loan requests, users, task catalogue, community moderation, settings and the activity log.

## Hotel photos

Hotel cards use the matching Wikipedia article's page image (sourced from Wikimedia Commons where available) and display a photo credit. The illustrated hotel fallback has been removed; when a real photo cannot be retrieved, the card shows a neutral image placeholder instead. Photos are retrieved by the browser from Wikipedia/Wikimedia at runtime rather than bundled as local image files in this ZIP.

## Backups

All member and transaction data is stored in `data/db.json`. Back it up regularly. Never replace it with the empty starter placeholder during deployment.
