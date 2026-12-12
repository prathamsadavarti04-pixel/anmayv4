# Anmay Defence website: change log

Sources: `Content_for_website_4.pptx` (same as the earlier versions), the client-approved images, and three rounds of feedback.
Rule I followed: use the client's content and images, keep the site's look (navy / cyan, Barlow Condensed + Public Sans, same cards, buttons and animations).

## 1. What was applied from the deck

| Slide | Client request | Result |
|---|---|---|
| 3 | New hero text, buttons "Request a Demo" and "Contact Us" | Done. The old "Explore STRIKE" button is gone (not in the client's version). |
| 4 | "Nature of security threats is evolving", 8 cards, closing line | Done. The radar animation stays on the right. |
| 5 | Meet S.T.R.I.K.E., Gen 1 / Gen 2 cards with photos, "Active" badge | Done. |
| 6 | Technology approach, Image 3 as background, 5 cards | Done. The only section with a photo background (dark overlay keeps the site colours). |
| 7 | 6 environments with photos | Done. The old list of 14 environments is replaced by the client's 6. |
| 9–10 | CTA text, Image 5.1 + 5.2 | Done. Field and vehicle joined in one image inside the existing CTA panel. |
| 11 | New footer | Done. STRIKE column and the placeholder phone number removed. |
| 12–16 | About page, 4 sections | Done. Old placeholder sections (fake numbers, timeline) removed. |
| 17–37 | Products: selector, capabilities, mission packages | Done (see section 5 for the navigation and banner redo). |
| 38–41 | Empty slides | Nothing to apply. |

## 2. Client text corrected (typos only, meaning unchanged)
- "NTELLIGENT" -> "Intelligent" (2 places). "lora" -> "LoRa". "upto" -> "up to". "+700 Meter" -> "700+ m". "Jammed" -> "jammed".
- Gen 2 mission-package intro said "STRIKE Gen1": changed to "Gen 2".
- Naming made consistent: "Gen 1", "Gen 2", "Gen 3".
- Contact page FAQ rewritten: it still called Gen 1 a "prototype" and Gen 2 "under development".

## 3. Notes on unclear client statements

| Item | What I did |
|---|---|
| Image 7 (default product image) | Used as approved. It shows "INDIAN ARMY" on the rover. The client holds the permissions (per you). |
| Status words and numbers (In production, 700 m, 1.5 km, 5 / 10 km) | Used as written. |
| Home "Gen 1" card text | It describes the old STRIKE, not Gen 1. Kept the client's text. |
| "Active" (home) vs "In production" (products) | Kept both as written. |
| Gen 3 "Expected launch: Q4 2028" | Kept. Please confirm the year. |
| Email | Footer says info@, the old site said contact@. Used info@ everywhere. Please confirm the mailbox. |
| Slide 2 "no background change" vs slide 6 "Image 3 for background" | Changed only that one background. |
| EMP "Coming soon" ink-splash graphic | Used a "Coming soon" badge in the site's style. |

## 4. Images
- All 23 images are the client's files, resized to WebP (about 2.2 MB in total, all lazy-loaded). Only crops, resizing and joining Image 5.1 + 5.2 were done.
- Slide 7 said "search online or use Gemini" for 5 tile photos. There is no internet access here, so they are cropped from the client's own collage on slide 7 (low resolution). Replace them when real photos are available.
- "Solar" (Gen 2) uses the same photo as Gen 1. "GPS Spoofing" uses the same photo as "Radar" (as in the deck).
- Not done: slide 25 "add jammer / remove number" and slide 26 "add small jammer" (heavy image editing).
- Not used: `Static_Mount.png` (the deck does not say where it belongs), `Image_5.jpg`, `IMG-20261005-WA0040.jpg`, `Just_to_refer_Section_4.png` (reference only).

## 5. Round 2: Products page
| Client said | What I did |
|---|---|
| Improve the navigation between STRIKE / Gen 1 / Gen 2 / Gen 3 | New sticky navigator: it stays under the header while you scroll, a cyan highlight slides to the chosen generation, each tab shows a status dot and word. Arrow keys work. Each generation ends with "Previous / Next generation" buttons. Compact bar on phones. |
| The banner looks ugly | Removed the AI banner. Replaced it with a code-built strip in the site's style: S - T - R - I - K - E as cyan outline letters with their words, lighting up one by one. **(Replaced again in Round 4: the client wanted an image banner.)** |
| The space between the selector and the content is abnormal | Two big section paddings were stacking (about 250 px). The content now starts about 70 px below the navigator. |

## 6. Round 3: icons, code cleanup, speed
**Icons.** In the dark cards of "Technology for critical security environments" the icon outlines are now bright cyan (`#67E8F9`) with a thin ring. I checked all 84 icons on all pages against the pixels behind them: none is below 3:1 contrast.

**Code structure.** The site is now three readable files plus images:
- `index.html`: indented, with comments for every page and section, one merged icon sprite, `description`, `theme-color` and favicon added.
- `assets/css/styles.css`: 14 labelled sections with a contents list, one property per line. 148 of about 580 rules were dead (old carousel, old hero text effects, unused "coming soon" page, old placeholder pages) and were removed, plus 26 overridden lines.
- `assets/js/main.js`: 8 labelled sections with comments. Dead code removed (carousel, hero text effects, unused "coming soon" page, number counters).

**Proof that nothing changed.** I compared the old and new build element by element (about 980 elements, computed styles) on every page and state (phone and desktop width, open menu, FAQ, every generation panel): 0 differences. Full-page screenshots are identical pixel for pixel. The functional tests also pass (tabs, keyboard, deep links, mobile menu, no sideways scroll, no JavaScript errors).

**Speed.**
- All 27 `<img>` tags have `loading="lazy"`, `width`, `height`, `decoding="async"` and `alt`.
- The 77 KB photo behind "Engineered for tomorrow's threats" now loads only when you get near it. Phone first load: images 119 KB -> 42 KB. **(Round 4: it is now a normal lazy `<img>`, no JavaScript needed.)**
- Google Fonts use `display=swap`. The script uses `defer`. CSS and JS are separate cacheable files with a `?v=` number. **(Round 4: fonts are now hosted in `assets/fonts/`, Google is not used any more.)**

## 7. Round 4: paragraphs, images, banner, photo cards, contact form, phones, speed

### 7.1 Paragraph style (all pages). The text itself is NOT changed
- Proof: I compared all visible text of the old and new `index.html`. All 119 paragraphs are identical. Only the old letter banner (S T R I K E) and its label were replaced by the new banner picture.
- Font: **IBM Plex Sans** (regular 400 and semi-bold 600) for all text. Barlow Condensed stays for headings. Old text font: Public Sans.
- Colour: paragraphs are soft white `#D3DCE8` (before: grey-blue `#9FB0C6`). Contrast on the lightest blue area: 5.1 : 1 -> 8.1 : 1. On the dark page: 8.5 : 1 -> 13.5 : 1. On light sections: `#33425A` -> `#26344B` (8.2 : 1 -> 10.2 : 1). Lead text is nearly white, card text is a little softer, bold words are pure white.
- Size and spacing: paragraphs 16.5 -> 18 px depending on screen width (before: fixed 17 px), line height 1.72 (before 1.65), line length about 64 characters, card text 15 -> 16 px (before 14.5 - 15.5 px). Links inside paragraphs are underlined.
- To change the look later: edit the `:root` block at the top of `styles.css` (`--fs`, `--fs-s`, `--lh`, `--tx`, `--tx-hi`, `--mu`, `--ink`). One change there updates every paragraph on every page.

### 7.2 Images that did not load
- I opened every page and every tab in a real browser (Chromium) at phone and desktop size. All 23 files are valid WebP, every path is correct, every `width` / `height` is right. **I could not make one single image fail**, so I cannot name one broken file. What I found and fixed instead:
  1. Pictures inside closed tabs / pages were lazy and only started loading when the tab opened. On a slow connection the visitor saw an empty frame. Now they start loading when the visitor points at, touches or tabs to the link / tab (`warm()` in `main.js`, section 8).
  2. The photo behind "Engineered for tomorrow's threats" was a CSS background switched on by JavaScript. If the script was slow or blocked, it never appeared. It is now a normal `<img>`.
  3. If a picture still fails (bad network, blocked): the browser tries the plain original file once more, then hides the broken-image icon and keeps the empty frame. A warning with the file name appears in the browser console.
- For the future: run `python3 tools/check_assets.py` before every upload. It checks that every file exists, that capital letters in the name are exact (works on Windows, breaks on Linux servers otherwise), that every picture really decodes, that `width` / `height` and `srcset` widths are true, and lists unused files. It prints PASS or a list of problems. (I tested it on a broken copy: it found the missing, mis-spelled and damaged files.)
- Smaller copies for phones and normal-density screens: `name-640.webp`, `-800`, `-720`, `-900`, `-1000` are listed in `srcset`. Make them with `python3 tools/make_responsive_images.py`.

### 7.3 Products banner
- The code-built letter strip is gone. The banner is now the picture the client attached (`Banner_Image_1.png`), a full-width banner under the page header, with a soft fade at the top and bottom.
- The original PNG is 7.5 MB. The site uses WebP copies: 42 KB (1280 px), 74 KB (1920 px), 135 KB (2880 px). Phones get a centre crop (47 KB / 88 KB) because the full banner would be only about 70 px tall on a phone and the text inside it could not be read.
- To change the banner: `python3 tools/make_banner.py new-banner.png` (writes the 5 files into `assets/img/`).
- Honest note: some very small text inside the picture (the HUD labels) is not real words. It is not visible at normal size, but on a very large screen a visitor may notice. Ask the designer for a clean version if the client cares.

### 7.4 Card "Building the next generation of defence technologies"
- The truck photo now fills the whole card. A dark fade on the left keeps the text easy to read and the truck stays visible on the right. Same card on Home, Products and About.
- Phones: the text is at the top and the truck is below it. The short paragraph folds behind "Read more" so the truck stays visible.
- The photo file is 1200 px wide. On big or high-density screens it can look a little soft. Replace `assets/img/cta-vehicle.webp` with a larger photo if you have one.

### 7.5 About page, "Who we are": photo as background (experiment)
- Done as an experiment. The workshop photo is now the section background, text on the left, the truck on the right, with a dark fade behind the text. The three principle cards became dark glass cards.
- Result: it looks good on desktop (not ugly), so I kept it. On phones the photo is mostly hidden behind the dark layer so the text stays readable. If the client does not like it, the old version is in your previous zip (`<section class="lt">` with the picture on the left).
- The photo is 1400 px wide: on very wide screens it can look a little soft.

### 7.6 Contact page
- **Web3Forms** is connected. The form sends JSON to `https://api.web3forms.com/submit`. What you must do: open `index.html`, find `YOUR_ACCESS_KEY_HERE` and paste your access key (get it at https://web3forms.com: type your email, press "Create Access Key"). The steps are written as a comment above the form.
- While the key is not set, the form does not send. It shows: "The contact form is not switched on yet. Please write to us at info@anmaydefence.com." (change `CONTACT_EMAIL` at the top of section 5b in `main.js` if the mailbox changes).
- Tested against a fake Web3Forms server: success panel, error message from the server, no internet, hidden "botcheck" trap (bots are ignored), empty required fields (blocked by the browser). The email contains: name, email, organisation, phone, message and "Interested in" (written in words), with the subject "New enquiry from the Anmay Defence website".
- **Google Map**: a comment next to the map placeholder explains the 4 steps (Google Maps -> Share -> Embed a map -> paste the iframe, delete the placeholder). The CSS is ready: the iframe fills the box. Keep `loading="lazy"` on it so the map does not slow the page.
- Optional spam protection: Web3Forms offers free hCaptcha (link in the comment). Not switched on, because it loads an extra script.

### 7.7 Phones: less text, tap to read
- 33 long paragraphs are marked `data-mx` in `index.html`. On phones (screen up to 700 px wide) they stay closed behind a "Read more +" button (it becomes "Show less -"). Paragraphs that stand together share one button. On wider screens nothing changes.
- Rule I used: paragraphs of 120 characters or more (or a group of neighbouring paragraphs that is 120 or more together), plus the short paragraph in the CTA card. One-line texts (card descriptions, labels, the short intro lines) stay visible, because a button for one line makes the page heavier, not lighter. The FAQ was already tap-to-open.
- To hide more or less: add or remove the word `data-mx` on a `<p>` in `index.html`. No other change is needed.
- Closed text is also hidden from screen readers and the Tab key. Each button has a name like "Read more: STRIKE Gen 2 builds upon the...". Without JavaScript, all text is shown.

### 7.8 Speed (measured in headless Chromium; phone test = 4x slower CPU and slow 4G, desktop test = retina screen)
| What | Before | After |
|---|---|---|
| CPU used by the hero animation, desktop (6 s idle) | 97 % of one core | 23 % |
| Same on the slow phone | 37 % | 18 % |
| Images loaded for the whole Home page, phone (3x screen) | 536 KB | 413 KB (-23 %) |
| Banner picture: the PNG you sent vs. what the site loads | 7.5 MB | 42 - 135 KB (WebP) |
| Outside servers needed (Google Fonts) | 2 (fonts.googleapis.com, fonts.gstatic.com) | none |
- What caused the CPU use: the radar canvas drew 60 times a second on desktop (30 on phones), at up to 1.5x sharpness. It now draws 30 times a second everywhere (a slow radar still looks smooth), at 1.25x sharpness on desktop and 1x on phones. The picture is a little softer on retina screens. To change it: `FRAME_MS` and `DPR` at the top of section 4 in `main.js`.
- Other changes: fonts cut to the Latin letters (39 KB for all 3 files; the two used on the first screen are preloaded after the stylesheet); `content-visibility: auto` so sections far below the screen are not drawn until needed; blur effects removed on phones; shorter reveal animation (0.55 s, was 0.8 s); smaller picture copies (see 7.2); the photo behind the "Engineered" section is lazy and lighter on phones.
- Honest limits: (1) In my slow-phone test the first paint was 1.22 s, the old site 1.06 s. About 58 KB more has to arrive first (39 KB fonts that used to come from Google, which my test could not load, plus about 19 KB for the new features). Most hosts compress text files, which makes this gap small. I could not prove a faster first paint. (2) Phones with a 3x screen still download the large photos, because they need them to look sharp. (3) The Products page is heavier than before by the banner (88 KB on a phone), because the client asked for it. (4) I did not minify CSS and JS: the gain after compression is small and it would make the files hard to edit.

## 8. Open points
- **You must add:** the Web3Forms access key (`YOUR_ACCESS_KEY_HERE` in `index.html`) and the Google Maps iframe (steps are in comments on the Contact page). Until then the form shows a friendly "not switched on" message and the map shows the grey placeholder.
- Still placeholders: phone `+91 00000 00000` (Contact page), the LinkedIn / YouTube links (they point to the home pages of those sites), and the footer logo (the "A" mark in the deck was not used: send the real file).
- Questions for the client: info@ mailbox, Gen 3 date, where `Static_Mount.png` belongs, own photos for Solar (Gen 2) and GPS Spoofing, a clean version of the STRIKE banner (small labels inside the picture are not real words), higher-resolution files for `cta-vehicle.webp` and `about-who.webp`.

## 9. Deploy
1. Run `python3 tools/check_assets.py` (it must say PASS).
2. Copy `index.html` and the whole `assets/` folder (it now has a `fonts/` folder too) to the repo root. The `tools/` folder and this log are for you; they do not need to be uploaded.
3. When you change `styles.css` or `main.js` later, change the `?v=` number in `index.html` (now `20261210`) so browsers load the new file.
4. Test the contact form once with your real access key, and open the site on a real phone.
