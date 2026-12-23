# Daypurse

An account whose only currency is minutes of daylight in your city. The free account works on its own. The paid plan is billed monthly or yearly through Stripe.

It isn't on sale yet. The steps under "Before you sell" need the owner's own accounts and decisions.

## How it's built

- `public/` is the whole app: plain HTML, CSS and JavaScript, with no build step. `core.js` holds the rules, `app.js` the screens, `cities.js` the city list and `legal.js` the legal pages.
- `server.js` serves the app and talks to Stripe. It needs Node 20 or later, and no packages or database.
- Each person's account is saved in their own browser. The server never receives it.
- After payment, the server gives the browser a signed plan key. The app checks the plan with Stripe through that key.
- `public/config.js` is only for previews. The live server replaces it with the seller's details and the prices set in Stripe.

## Try it on your computer

The live server needs Stripe test settings. Copy `.env.example` to `.env`, fill it in, then run:

    node --env-file=.env server.js

Run the tests with `npm test`. They use a stand-in for Stripe, so they never touch a real account.

## Before you sell

1. **Name and domain.** Have a trademark search done for "Daypurse", and buy the domain.
2. **Legal review.** Ask a lawyer to check the name, `public/legal.js` and the checkout wording. These are drafts, not legal advice.
3. **Stripe account.** Create one and finish its identity checks.
4. **Product.** In Stripe's Product catalog, add one product, "Daypurse paid plan", with a monthly price and a yearly price. Give it a software tax code. Put both price ids in the settings.
5. **Tax.** `TAX_MODE=managed` uses Stripe Managed Payments, where Stripe is the seller of record and handles sales tax for an extra fee. Turn it on in Stripe first and check that the product is accepted. With `automatic`, you register and file taxes yourself.
6. **Customer portal.** In Stripe's customer portal settings, allow cancelling, set it to the end of the billing period, and allow payment method changes and invoice history.
7. **Emails.** In Stripe's billing settings, turn on emails about upcoming renewals, set between 15 and 45 days ahead, and include the link to manage the subscription. Turn on receipts for successful payments. California requires these renewal notices. Confirm that monthly customers get a reminder at least once a year.
8. **Support email.** Set up an address that you read. Refund requests go there.
9. **Hosting.** Any host that runs Node or a Dockerfile works. Add the settings from `.env.example`, and use an https address for `BASE_URL`.
10. **Test purchase.** With the test key, buy a plan with a Stripe test card, cancel it, and check the emails. Then swap in the live key and live price ids.

## Known limits

- The daily deposit notice shows when someone opens Daypurse. It doesn't send phone or email alerts.
- An account doesn't sync between devices. People move it with a backup, and move the paid plan with the plan key.
- Paid features are switched on in the browser, so a determined technical person could unlock them without paying.
- Nothing has been run against the real Stripe service yet, only a stand-in.

Fonts: Gabarito and Figtree, under the SIL Open Font License (see `public/fonts`).
