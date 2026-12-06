/**
 * LeadForge MY — booking form receiver (Google Apps Script)
 *
 * Paste this whole file into Extensions > Apps Script of the Google Sheet that
 * should store the inquiries. Then follow SETUP.md to deploy it as a Web app.
 *
 * It re-checks everything on the server, because anyone can bypass the
 * browser form and call the web-app URL directly.
 */

const SHEET_NAME   = 'Bookings';   // tab name; created automatically if missing
const NOTIFY_EMAIL = '';           // optional: an email to alert on every new booking ('' = off)
const ALLOWED_PACKAGES = ['Launch — RM 1,200', 'Convert — RM 2,400', 'Scale — RM 4,800'];
const ALLOWED_STYLES = ['Not sure, recommend for me', 'Theme 1', 'Theme 2', 'Theme 3', 'Theme 4', 'Theme 5', 'Theme 6'];

const HEADERS = [
  'Received', 'Ref', 'Name', 'WhatsApp', 'Business', 'Package', 'Ad platform',
  'Kickoff', 'Message', 'Consent', 'Page', 'utm_source', 'utm_medium', 'utm_campaign', 'Status', 'Preferred look'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);                       // avoids rows overwriting each other
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 5000) return out_({ ok: false, error: 'bad_request' });

    const d = JSON.parse(raw);

    // honeypot filled in = bot. Say OK, store nothing.
    if (d.website) return out_({ ok: true });

    // ---- server-side validation ----
    const name = str_(d.name, 60);
    const phone = String(d.phone || '').replace(/\D/g, '');
    const kickoff = String(d.kickoff || '');
    if (name.length < 2) return out_({ ok: false, error: 'name' });
    if (!/^601\d{8,9}$/.test(phone)) return out_({ ok: false, error: 'phone' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(kickoff)) return out_({ ok: false, error: 'date' });
    if (d.consent !== true) return out_({ ok: false, error: 'consent' });
    if (ALLOWED_PACKAGES.indexOf(String(d.package)) === -1) return out_({ ok: false, error: 'package' });
    const style = ALLOWED_STYLES.indexOf(String(d.style)) === -1 ? '' : String(d.style);

    const sheet = getSheet_();
    sheet.appendRow([
      new Date(),
      str_(d.id, 30),
      name,
      "'" + phone,                               // keep as text so it never turns into a number/formula
      str_(d.business, 60),
      str_(d.package, 40),
      str_(d.platform, 40),
      kickoff,
      str_(d.message, 500),
      'Yes',
      str_(d.page, 200),
      str_(d.utm_source, 60),
      str_(d.utm_medium, 60),
      str_(d.utm_campaign, 80),
      'New',
      style
    ]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(
        NOTIFY_EMAIL,
        'New booking request: ' + name,
        'Ref: ' + str_(d.id, 30) + '\nName: ' + name + '\nWhatsApp: ' + phone +
        '\nPackage: ' + str_(d.package, 40) + '\nKickoff: ' + kickoff +
        '\nPreferred look: ' + style
      );
    }

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(
        NOTIFY_EMAIL,
        'New booking request: ' + name,
        'Ref: ' + str_(d.id, 30) + '\nName: ' + name + '\nWhatsApp: ' + phone +
        '\nPackage: ' + str_(d.package, 40) + '\nKickoff: ' + kickoff
        '\nPreferred look: ' + style
      );
    }
    return out_({ ok: true, id: str_(d.id, 30) });
  } catch (err) {
    return out_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

// Visiting the URL in a browser shows this, which is a quick way to test the deployment.
function doGet() {
  return out_({ ok: true, service: 'LeadForge booking endpoint' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

// trims, limits length and neutralises spreadsheet formulas (=, +, -, @ at the start)
function str_(v, max) {
  let s = String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
