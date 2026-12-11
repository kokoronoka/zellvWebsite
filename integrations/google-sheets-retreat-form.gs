/**
 * ZÉLL-V website enquiry forms → Google Sheets
 * ------------------------------------------------------------------
 * Receives the Wellness Retreat form (wellness-retreat.html) and the Business
 * Associate form (global-presence.html), adds one row per enquiry to the
 * matching tab of a Google Sheet, and (optionally) emails a notification.
 *
 * ONE-TIME SETUP (about 5 minutes)
 * 1. Create a new Google Sheet (e.g. "ZÉLL-V Retreat Enquiries") with the Google
 *    account that should own the data.
 * 2. In the Sheet: Extensions → Apps Script. Delete the sample code and paste
 *    this whole file in. Click Save.
 * 3. Check the settings below (NOTIFY_EMAIL, FORMS, SITE_URL).
 * 4. Click Deploy → New deployment → gear icon → "Web app".
 *      Description:    Retreat form
 *      Execute as:     Me
 *      Who has access: Anyone
 *    Click Deploy, then Authorize access and allow the permissions
 *    (Google may show "unverified app": Advanced → Go to project → Allow).
 * 5. Copy the "Web app URL" (ends in /exec) and paste it into all four places:
 *    assets/js/retreat.js and assets/js/global.js → FORM_ENDPOINT = '...';
 *    the action="..." of the forms in wellness-retreat.html and global-presence.html.
 * 6. Upload the site, submit a test enquiry and check the new row appears.
 *
 * CHANGING THIS SCRIPT LATER
 * After editing, use Deploy → Manage deployments → pencil icon → Version: "New version"
 * → Deploy. This keeps the same URL, so the website does not need changing.
 */

// Where notification emails go. Set to '' to switch emails off.
const NOTIFY_EMAIL = 'enquiry@zell-v.com';

// Each website form writes to its own tab (created automatically).
// The "form" field sent by the website picks the tab; anything else goes to the retreat tab.
const FORMS = {
  'Wellness Retreat': {
    sheet: 'Enquiries',
    subject: (p) => `New Wellness Retreat enquiry: ${clean(p.firstName)} ${clean(p.lastName)}`,
    // Columns: [form field name, column heading]
    columns: [
      ['submittedAt', 'Submitted'],
      ['firstName', 'First name'],
      ['lastName', 'Last name'],
      ['email', 'Email'],
      ['phone', 'Phone'],
      ['interests', 'Interested in'],
      ['message', 'Message'],
      ['page', 'Page'],
    ],
  },
  'Business Associate': {
    sheet: 'Business Associates',
    subject: (p) => `New Business Associate enquiry: ${clean(p.firstName)}`,
    columns: [
      ['submittedAt', 'Submitted'],
      ['firstName', 'Name'],
      ['email', 'Email'],
      ['phone', 'Telephone'],
      ['company', 'Company'],
      ['message', 'Message'],
      ['page', 'Page'],
    ],
  },
};

// Where people land when the form is sent without JavaScript (the page shows a thank-you with this link)
const SITE_URL = 'https://zell-v.com/';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  const p = (e && e.parameter) || {};
  // Ticked checkboxes arrive as a list when the form is posted without JavaScript
  const all = (e && e.parameters) || {};
  if (all.interests && all.interests.length > 1) p.interests = all.interests.join(', ');
  try {
    if (p.website) return done(p, { result: 'success' }); // spam bot filled the hidden field
    if (!p.firstName || !p.email || !p.phone) return done(p, { result: 'error', error: 'Missing required fields' });

    const config = FORMS[p.form] || FORMS['Wellness Retreat'];
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(config.sheet) || ss.insertSheet(config.sheet);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(config.columns.map((c) => c[1]));
      sheet.getRange(1, 1, 1, config.columns.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const row = config.columns.map(([key]) => (key === 'submittedAt' ? new Date() : clean(p[key])));
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: clean(p.email),
        subject: config.subject(p),
        body: config.columns.map(([, label], i) => `${label}: ${row[i]}`).join('\n') +
          `\n\nAll enquiries: ${ss.getUrl()}`,
      });
    }
    return done(p, { result: 'success' });
  } catch (err) {
    return done(p, { result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// The website's script sends ajax=1 and reads JSON. A plain form post (JavaScript off) gets a simple page instead.
function done(p, obj) {
  if (p.ajax) return reply(obj);
  const ok = obj.result === 'success';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ZÉLL-V</title></head>
<body style="font-family:sans-serif;max-width:560px;margin:15vh auto;padding:0 24px;text-align:center;color:#171717">
<h1 style="font-weight:500">${ok ? 'Thank you, we’ve received your enquiry' : 'Sorry, your enquiry could not be sent'}</h1>
<p>${ok ? 'Our team will contact you within 1–2 working days.' : 'Please go back and check the required fields, or WhatsApp us at +65 9382 2879.'}</p>
<p><a href="${SITE_URL}" style="color:#8a6a1f">Back to zell-v.com</a></p></body></html>`;
  return HtmlService.createHtmlOutput(html).setTitle('ZÉLL-V');
}

// Lets you open the Web app URL in a browser to check it is live.
function doGet() {
  return reply({ result: 'ok', message: 'ZÉLL-V retreat form endpoint is running.' });
}

// Trims long input and stops text starting with = + - @ being run as a spreadsheet formula
function clean(value) {
  const text = String(value || '').trim().slice(0, 3000);
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
