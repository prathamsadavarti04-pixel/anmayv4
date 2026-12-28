# Error handling: what visitors see, what you see

**Rule:** a visitor never reads a technical message ("Invalid access key", status codes, script errors).
A visitor gets one friendly sentence and another way to reach you. The technical reason goes to the browser console
(press F12, open Console, look for lines that start with `[anmay-site]`). If you set `ERROR_REPORT_URL` in
`assets/js/main.js` (section 1b), the reason is also sent to your webhook: once per kind of problem, 5 reports per visit at most.
The report is a text body with JSON: `kind`, `details`, `page`, `time`, `browser`.

## Contact form

| What happened | Visitor sees | Other ways offered | You see in the console |
|---|---|---|---|
| Access key wrong, or not set yet | "Sorry, we could not send your message right now. It is still in the form..." | email link, copy button | `form-down` and a hint: "Web3Forms did not accept the access key..." |
| Web3Forms is down, or any unknown answer | the same sentence | the same | `form-down`, the status code and the answer |
| Too many messages (429) | "Many messages were sent in a short time. Please wait a minute..." | none | `form-busy` |
| hCaptcha refused | "Please tick the box "I am human" again, then press Send." (the box is reset) | none | `form-captcha` |
| hCaptcha could not load (add-on, firewall) | in the box: "The anti-spam check could not load. Please reload the page, or email us instead." | email link | `captcha-script` or `captcha-missing` |
| No internet, or the browser is offline | "We could not connect to the internet..." | email link, copy button | `form-offline` |
| No answer for 15 seconds | "This is taking longer than usual..." | email link, copy button | `form-slow` |
| A field is wrong | a message under that field (unchanged) | none | none |

The visitor's text is never lost: it stays in the form. "Send it by email instead" opens the visitor's email app with the
enquiry already typed. "Copy my message" copies it as plain text.

## Pages that do not exist
- **Inside the site:** an address after `#` that is not a page (for example `/#prodcuts`) shows "We could not find that page"
  with buttons to the real pages. Real addresses: `#home #products #about #contact #gen1 #gen2 #gen3` (and `#strike`,
  `#approach`, which show the home page). Capital letters do not matter.
- **On the server:** `404.html` is shown by GitHub Pages, Netlify, Cloudflare Pages and Vercel when a file does not exist.
  Check `SITE_ROOT` inside it if the site lives in a sub-folder. A plain local server (`python -m http.server`) shows its own
  grey error page instead of `404.html`; that is normal.

## If the script itself does not load
After 8 seconds without the script, the page shows all its content (nothing stays invisible) and a small notice:
"This page did not load completely... write to us at info@...". The same notice shows when JavaScript is switched off.

## Where to change things
- Friendly sentences: `MESSAGES` in `assets/js/main.js` (section 5b).
- Email address: `CONTACT_EMAIL` in `assets/js/main.js`, and the two notices at the top of `<body>` in `index.html`.
- Reporting to yourself: `ERROR_REPORT_URL` in `assets/js/main.js` (section 1b).

## How to test it yourself
1. Wrong key: type any text in `name="access_key"`, send a message. You see the friendly sentence and the email link; the console shows the hint.
2. Offline: Chrome DevTools, Network tab, choose "Offline", send a message.
3. Unknown page: open `/#nothing-here`.
4. Script failure: in DevTools, Network tab, right-click `main.js`, "Block request URL", reload, wait 8 seconds.
