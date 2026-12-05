# LeadForge MY v2 — setup guide

Files:

- `leadforge-v2.html` — the website (edit only the `CONFIG`, `MEDIA`, `TESTIMONIALS` blocks near the bottom)
- `apps-script.gs` — receives form submissions and writes them to a Google Sheet

## 1. Save form inquiries to Google Sheets (about 5 minutes)

1. Create a new Google Sheet (use the Google account that should own the data).
2. Open **Extensions > Apps Script**, delete the sample code, paste all of `apps-script.gs`, save.
3. Optional: put your email in `NOTIFY_EMAIL` to get an alert for each booking.
4. Click **Deploy > New deployment > Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorise when asked, then copy the **Web app URL** (ends with `/exec`).
6. Paste it into `CONFIG.SHEET_URL` in `leadforge-v2.html`.
7. Test: open the page, submit the form, check the **Bookings** tab for a new row.
   Opening the `/exec` URL in a browser should show `{"ok":true,...}`.

Notes

- If you change `apps-script.gs` later, use **Deploy > Manage deployments > Edit > New version**, otherwise the live URL keeps the old code.
- If saving fails (network, wrong URL), the visitor still gets WhatsApp and is told to press send. A lead is never lost to a saving error.
- The package list in `ALLOWED_PACKAGES` must match the page. If you change a price in the HTML, change it here too.
- For client sites: create the Sheet and script under the **client's** Google account, then remove your own access.

## 2. Config block (top of the script in the HTML)

| Setting               | What to put                                                        |
| --------------------- | ------------------------------------------------------------------ |
| `WA_NUMBER`           | Your WhatsApp number, digits only, e.g. `60123456789`              |
| `PHONE_TEXT`, `EMAIL` | Shown in the contact areas                                         |
| `SHEET_URL`           | The Apps Script URL from step 1                                    |
| `GA4_ID`, `PIXEL_ID`  | Leave empty to disable tracking                                    |
| `CAPACITY_TEXT`       | Top banner. Keep it true                                           |
| `SOCIAL`              | Full profile URLs. Empty ones are hidden                           |
| `HOLIDAYS`            | Closed dates (YYYY-MM-DD). Add Raya, Deepavali, CNY etc. each year |

## 3. Images and videos

Put real files in an `assets/` folder next to the HTML and set the paths in `MEDIA`.

| Item                  | Format                       | Suggested size                      |
| --------------------- | ---------------------------- | ----------------------------------- |
| Hero image            | WebP or JPG                  | under 300 KB                        |
| Gallery images        | WebP or JPG                  | under 200 KB each, square-ish       |
| Hero background video | MP4 (H.264), no sound needed | under 5 MB, 10–15 s loop            |
| Tour video            | MP4 (H.264)                  | under 10 MB                         |
| Social share image    | JPG                          | 1200×630, update the `og:image` URL |

A missing file never breaks the page: the built-in placeholder stays.
Users who prefer reduced motion or have Data Saver on do not get the background video.

## 4. Before going live

- [ ] Replace `yourdomain.my` in the `canonical` and `og:*` tags
- [ ] Set your real phone, email and social links
- [ ] Add real testimonials only if you have permission (the section is removed while the list is empty)
- [ ] Review the Privacy Notice section with someone qualified (PDPA)
- [ ] Test on a real iPhone (Safari) and Android (Chrome): form, date picker, WhatsApp opening
- [ ] Run Google PageSpeed Insights on the live URL and quote only real scores
- [ ] Host over HTTPS (Cloudflare Pages or Netlify), and keep the code in Git or cloud backup
- [ ] Optional: compile Tailwind CSS instead of using the CDN, for faster loading

## 5. What changed from the original

- Form now validates (Malaysian mobile format, MYT dates, name, consent), blocks double submits, has a honeypot, saves to Google Sheets, then opens WhatsApp
- Removed: fake stats, 4.9/5 rating, invented testimonials, countdown timer, newsletter box, Edit-media/IndexedDB code, hotlinked demo video
- Added: config block, privacy notice, GA4/Pixel events (`whatsapp_click`, `generate_lead`), skip link, aria labels, keyboard-friendly FAQ and gallery, reduced-motion support, holiday-aware open/closed badge, social share tags and favicon
