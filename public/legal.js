// The legal pages. Seller details come from the live server's settings, and show as labelled blanks in the preview.
// These are drafts for a lawyer to review before launch.
globalThis.LEGAL = (c, esc, money) => {
  const seller = esc(c.seller || '(seller\'s legal name goes here)'), email = c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : '(support email goes here)';
  const state = esc(c.state || '(seller\'s state goes here)'), m = money(c.month, c.currency), y = money(c.year, c.currency), days = c.refundDays;
  const draft = c.live ? '' : '<p class="box">Draft for review. A lawyer should check this page before Daypurse is sold.</p>';
  const updated = '<p class="soft">Last updated December 22, 2026</p>';
  return {
    terms: `<h1>Terms of use</h1>${updated}${draft}
<p>These terms are an agreement between you and ${seller}, which runs Daypurse. By opening an account or buying a plan, you agree to them.</p>
<h2>What Daypurse is</h2><p>Daypurse is an app for keeping track of daylight and time outdoors. It borrows the look of a bank account, but it is not a bank and it offers no banking, payment, savings, investment or insurance service.</p>
<p>Minutes in Daypurse have no cash value. They can't be bought, sold, exchanged, cashed out or sent to another person.</p>
<h2>Who can use it</h2><p>You must be 18 or older.</p>
<h2>Daylight figures</h2><p>Deposits are calculated from the position of the sun for your chosen city. They ignore weather, hills and buildings, and can differ by a minute or two from other sources. Don't rely on them for navigation, religious observance, safety or work that needs exact times.</p>
<h2>Being outdoors</h2><p>Daypurse gives no health advice and doesn't suggest how much time to spend outdoors. Please use your own judgment about sun, heat, cold and weather.</p>
<h2>Your account data</h2><p>Your account is stored in your browser on your device. If you clear the browser's data or lose the device, it is gone unless you saved a backup. You can save one from Account details at any time.</p>
<h2>The paid plan</h2><p>The paid plan costs ${m} a month or ${y} a year, plus any tax shown at checkout. <strong>It renews automatically</strong> at the end of each month or year, and your payment method is charged, until you cancel.</p>
<p>We'll tell you by email at least 15 days before a yearly plan renews, and at least once a year if you pay monthly. If the price changes, we'll tell you 7 to 30 days before the new price applies, and you can cancel before then.</p>
<h2>Cancelling</h2><p>You can cancel online at any time from the Plan page. You keep the paid features until the end of the period you've paid for. After that you move to the free account. Your minutes, log and pots stay as they are.</p>
<h2>Refunds</h2><p>See the <a href="#refunds">refund policy</a>.</p>
<h2>Fair use</h2><p>Please don't attack, overload or copy the service, or resell the statements in bulk. We may end a plan that is used this way, and will refund any unused time unless the law or the misuse prevents it.</p>
<h2>Changes and closing</h2><p>We may improve or change Daypurse. If we close it, we'll give paying customers at least 30 days' notice and refund the unused part of their plan.</p>
<h2>Our responsibility</h2><p>Daypurse is provided as it is. As far as the law allows, we aren't responsible for indirect losses, and our total responsibility is limited to what you paid us in the 12 months before the problem. Nothing here limits rights that the law says can't be limited.</p>
<h2>Law</h2><p>The laws of ${state} apply, along with any consumer protections where you live.</p>
<h2>Contact</h2><p>${seller}, ${email}</p>`,
    privacy: `<h1>Privacy policy</h1>${updated}${draft}
<p>Daypurse keeps your account on your own device. We don't receive your name, city, outdoor time, notes or pots.</p>
<h2>What stays on your device</h2><p>Everything in your account is saved in your browser's storage. We can't see it, recover it or delete it. You can delete it yourself from Account details.</p>
<h2>What we never ask for</h2><p>Daypurse doesn't ask for your device's location. You choose a city from a list. There are no advertising trackers and no analytics scripts.</p>
<h2>What we handle when you pay</h2><p>Payments are handled by Stripe, which collects your email address, payment details and billing address. We can see your email address, plan, payment history and billing region in Stripe. We never see your full card number. Stripe may appear as the seller on your receipt. Read <a href="https://stripe.com/privacy">Stripe's privacy policy</a>.</p>
<p>We also store a record of the renewal terms you agreed to and when, because the law requires it.</p>
<h2>Server records</h2><p>Like any website, our hosting provider briefly processes your IP address to deliver the pages and stop abuse.</p>
<h2>What we do with it</h2><p>We use payment details only to run your plan, answer you, and meet tax and legal duties. We don't sell or share personal information for advertising.</p>
<h2>How long we keep it</h2><p>We keep payment and consent records for as long as tax and consumer laws require. That is at least three years, or one year after your plan ends if that is later.</p>
<h2>Your choices</h2><p>You can ask to see, correct or delete the payment information we hold. Write to ${email}. We'll keep only what the law makes us keep.</p>
<h2>Children</h2><p>Daypurse is for adults, and we don't knowingly collect information from anyone under 18.</p>
<h2>Contact</h2><p>${seller}, ${email}</p>`,
    refunds: `<h1>Refund policy</h1>${updated}${draft}
<p>If the paid plan isn't for you, ask within ${days} days of your first payment and we'll refund it in full.</p>
<h2>Renewals</h2><p>If a yearly plan renews and you didn't want it to, ask within ${days} days of the renewal and we'll refund that payment and cancel the plan. Monthly renewals aren't normally refunded, but you can cancel at any time to stop the next one.</p>
<h2>If something goes wrong</h2><p>If you were charged twice, or a paid feature didn't work and we couldn't fix it, we'll refund you whenever it happened.</p>
<h2>How to ask</h2><p>Write to ${email} from the address on your receipt. Refunds go back to the original payment method.</p>
<p>These promises are in addition to any refund rights the law gives you.</p>`,
  };
};
