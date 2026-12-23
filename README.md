<p align="center"><img src="docs/images/banner.png" alt="Daypurse: an account that fills with daylight. A plum coin purse with a coral sun rising out of it, on yellow."></p>

Daypurse works like a friendly bank account whose only currency is minutes of daylight. Every day, the time between sunrise and sunset in your city is paid in. You spend it by logging time outdoors, or set it aside for something good.

The everyday account is free. A paid plan, billed monthly or yearly, adds extras such as a printable yearly statement.

> [!NOTE]
> **Daypurse is not a bank, and minutes have no cash value.** It isn't on sale yet. [Before you sell](#before-you-sell) lists what's left to do.

**Contents:** [What it does](#what-it-does) · [Free and paid](#free-and-paid) · [Try it](#try-it) · [How it works](#how-it-works) · [Run the live server](#run-the-live-server) · [Tests](#tests) · [Before you sell](#before-you-sell) · [Brand guide](#brand-guide) · [Known limits](#known-limits) · [License](#license)

## What it does

![The account page. Robin has 57,109 available minutes, and a curve shows daylight at its lowest today and growing over the next six months.](docs/images/account.png)

- **Daily deposits.** Each day's sunrise-to-sunset time is added to your balance. Clouds don't reduce it.
- **Spending.** Log a walk, an hour in the garden or lunch outside. A day's spending can't be more than that day's daylight.
- **Pots.** Set minutes aside for a picnic or a beach day, and take them back whenever you like.
- **Summaries.** See where your outdoor time went, by activity and day by day.
- **Yearly statements.** Print your own year, or make one as a gift with someone else's city, year and a date that matters to them.
- **A daily notice.** When you open the app, it says how today's deposit compares with yesterday's.

![Three phone screens: the account balance, two pots filling up like jars, and a monthly summary of outdoor time.](docs/images/phones.png)

<details>
<summary><strong>See a gift statement</strong></summary>

![A yearly statement for Robin in Chicago in 2026, showing 267,458 minutes of daylight, the longest and shortest days, and a bar for each month.](docs/images/statement.png)

</details>

The names and activity in these pictures are made up. The daylight figures are real calculations.

## Free and paid

| | Free | Paid |
| --- | --- | --- |
| Price | $0 | $2.99 a month or $19.99 a year |
| Deposits, spending log and daily notice | Yes | Yes |
| Backup and restore | Yes | Yes |
| Pots | 2 | Unlimited |
| Monthly summary | This month | Every month |
| Colors and patterns | Standard | 6 colors and 4 patterns |
| Yearly statement, for you or as a gift | Sample | Included |

The prices are provisional. On the live site they come from Stripe, so the page always shows what will be charged.

If someone cancels, they keep the paid features until the end of the period they've paid for. Their minutes, log and pots stay as they are.

## Try it

You need [Node.js](https://nodejs.org) 20 or later. This opens a preview with no payments and nothing to set up:

```sh
git clone https://github.com/XxPacificxX/daypurse.git
cd daypurse
npx serve public
```

Open the address it prints, then choose **Look around a sample** to see a filled-in account. On the Plan page, **Try the paid features** unlocks the paid plan without charging anything. Printing is off in the preview.

## How it works

### Daylight

Sunrise and sunset are calculated from the position of the sun, using the solar equations published by the US National Oceanic and Atmospheric Administration (NOAA). There are 159 cities to choose from, and nothing is looked up online. Figures can differ by a minute or two from other sources, and they ignore hills and buildings.

Where the sun never rises, the deposit is 0 minutes. Where it never sets, it's 1,440. The account's day follows its own city, wherever the device is.

### Privacy

- Each account is saved in the person's own browser. The server never receives it.
- People pick a city from a list. The app never asks for the device's location.
- There are no trackers, no analytics and no outside scripts.

### Payments

Stripe takes the payments and keeps the customer records, so the server needs no database. After payment, the browser gets a signed plan key, and that key unlocks the paid features.

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Daypurse server
    participant P as Stripe
    B->>S: Agrees to the renewal terms and chooses a plan
    S->>P: Creates the checkout and stores the agreed terms
    P-->>B: Shows the payment page
    B->>S: Comes back after paying
    S->>P: Checks the payment
    S-->>B: Sends a signed plan key
    B->>S: Checks the plan every 12 hours or so when opened
    S->>P: Asks if the plan is still active
```

### Files

| Path | What it holds |
| --- | --- |
| `public/core.js` | The rules: daylight, balances, pots, summaries and statements |
| `public/app.js` | The screens and what happens when you press things |
| `public/cities.js` | The city list |
| `public/legal.js` | Drafts of the terms, privacy policy and refund policy |
| `public/style.css` | The look, in light and dark |
| `public/config.js` | Preview settings, which the live server replaces |
| `server.js` | The web server and the connection to Stripe |
| `test/` | Automated tests |
| `docs/images/` | The pictures on this page |

It's plain HTML, CSS and JavaScript, with no build step and no packages to install.

## Run the live server

The server needs a Stripe account. Start with Stripe's test key, so no real money moves.

1. Copy `.env.example` to `.env` and fill it in.
2. Run `node --env-file=.env server.js`.
3. Open `http://localhost:3000`. For local testing, set `BASE_URL` to that address too.

| Setting | What it is |
| --- | --- |
| `BASE_URL` | The site's public address, with no slash at the end |
| `STRIPE_SECRET_KEY` | Your Stripe key. Keep it out of this repository |
| `PRICE_MONTH`, `PRICE_YEAR` | The ids of the monthly and yearly prices in Stripe |
| `KEY_SECRET` | At least 32 random characters, used to sign plan keys. Changing it later breaks every existing key |
| `SELLER_NAME`, `SUPPORT_EMAIL`, `SELLER_STATE` | Shown in the legal pages, and the first two in the footer |
| `TAX_MODE` | `managed`, `automatic` or `none`. See step 5 below |
| `TRUST_PROXY` | Set to `1` if your host puts a proxy in front of the server |
| `PORT` | Optional. The default is 3000 |

The server won't start if a required setting is missing or a price doesn't match its billing period. A `Dockerfile` is included for hosts that use one.

## Tests

```sh
npm test
```

The 19 tests cover the daylight figures, the account rules, backups and the payment server. They use a stand-in for Stripe, so they never touch a real account.

## Before you sell

- [ ] **Name and domain.** Have a trademark search done for "Daypurse", and buy the domain.
- [ ] **Legal review.** Ask a lawyer to check the name, the legal pages and the checkout wording. What's here is a draft, not legal advice.
- [ ] **Stripe account.** Create one and finish its identity checks.
- [ ] **Product.** In Stripe's Product catalog, add one product with a monthly price and a yearly price, and give it a software tax code.
- [ ] **Tax.** With `TAX_MODE=managed`, [Stripe Managed Payments](https://stripe.com/managed-payments) is the seller of record and handles sales tax for an extra fee. Turn it on in Stripe first, and check that the product is accepted. With `automatic`, you register and file taxes yourself.
- [ ] **Customer portal.** In Stripe, allow cancelling at the end of the billing period, payment method changes and invoice history.
- [ ] **Emails.** In Stripe, turn on receipts and [renewal reminders](https://docs.stripe.com/billing/revenue-recovery/customer-emails), sent 15 to 45 days ahead, with the link to manage the plan. California [requires renewal notices](https://www.cooley.com/news/insight/2025/2025-06-04-california-automatic-renewal-law-amendments-take-effect-on-july-1-2025). Check that monthly customers get a reminder at least once a year.
- [ ] **Support email.** Set up an address you read. Refund requests go there.
- [ ] **Hosting.** Choose a host that runs Node or a Dockerfile, add the settings, and use an https address.
- [ ] **Test purchase.** With the test key, buy a plan with a Stripe test card, cancel it and check the emails. Then switch to the live key and prices.

## Brand guide

### Name

Write **Daypurse** as one word with a capital D. Don't add "bank" to it. Some places restrict that word, and New York, for example, [requires approval](https://www.dfs.ny.gov/apps_and_licensing/banks_and_trusts/other/Approval_to_use_Restricted_Word) to use it in a business name.

The line that goes with the name is "An account that fills with daylight".

### Logo

![The Daypurse logo on yellow, on plum and on white. It's a small purse with half a sun rising out of it.](docs/images/logo.png)

The logo is a coin purse with the sun rising out of it. Use the Ink and Coral version on yellow or white, and the pale version on Plum. The app icon is [`public/icon.svg`](public/icon.svg), with a [512-pixel PNG](public/icon-512.png). Leave clear space around the logo at least as tall as its sun, and don't recolor, tilt or outline it.

### Colors

![The Daypurse palette: Sun, Plum, Coral, Marigold, Blush and Ink.](docs/images/palette.png)

| Name | Hex | Use it for |
| --- | --- | --- |
| Sun | `#ffc629` | The main color: headers, large areas and deposits |
| Plum | `#3b1238` | Buttons, the purse and dark panels |
| Coral | `#ff5436` | The sun itself, and minutes spent |
| Marigold | `#ff9d1c` | The daylight curve |
| Blush | `#fff0ea` | Quiet panels on white |
| Ink | `#2d0d2b` | Text |

Put Ink text on Sun (contrast 11.1 to 1), Marigold, Blush or Coral, and white text on Plum (15.8 to 1). Don't use Sun or Coral for text on white, because they're too faint to read easily.

### Type

- **[Gabarito](https://github.com/naipefoundry/gabarito)**, bold, for headings, balances and other large numbers.
- **Figtree** for everything else, at 16 pixels or larger for body text.

Both are open fonts, included in [`public/fonts`](public/fonts) with their licenses.

### Voice

Daypurse sounds calm, warm and exact.

| Do | Don't |
| --- | --- |
| "Today's deposit is in: 555 minutes." | "Woohoo! You earned 555 minutes!" |
| Say deposit, spend, pot and statement | Say money, earnings, investment or interest rate |
| Say minutes have no cash value | Suggest that minutes can be bought, sold or cashed out |
| Leave time outdoors up to the person | Push people to get more sun, use streaks or make health claims |

## Known limits

- The daily notice shows when someone opens the app. There are no phone or email alerts.
- Accounts don't sync between devices. People move one with a backup, and move the paid plan with its plan key.
- Paid features are switched on in the browser, so a technical person could unlock them without paying.
- Payments have only been tested against a stand-in for Stripe, not the real service.

## License

No license has been chosen, so all rights are reserved. You're welcome to read the code, but please ask before reusing it. The Gabarito and Figtree fonts are under the SIL Open Font License.
