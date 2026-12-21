/**
 * Google Apps Script Backend for Roshan Panday Portfolio Bookings
 *
 * SETUP:
 * 1. Create a Google Sheet and open Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and save.
 * 3. Adjust the configuration toggles below if needed.
 * 4. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into `.env` as:
 *    VITE_BOOKING_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_ID/exec
 */

// ===================== CONFIGURATION TOGGLES =====================
const OWNER_EMAIL = 'pandayroshan99@gmail.com';
const SHEET_NAME = 'Bookings';
const WHATSAPP_NUMBER = '+91 87001 05930';
const TIMEZONE = 'Asia/Kolkata';
const SLOT_MINUTES = 30;
const SEND_CLIENT_COPY = true; // Set to false if you only want emails sent to OWNER_EMAIL
const CREATE_CALENDAR_EVENT = true; // Set to false if you don't want Calendar events yet
// =================================================================

function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);

    // 1. Spam honeypot check
    if (data.company_website && String(data.company_website).trim() !== '') {
      return jsonResponse({ ok: true, ignored: true });
    }

    const orderId = data.orderId || 'RP-ORDER';
    const timestampIST = data.timestampIST || Utilities.formatDate(new Date(), TIMEZONE, 'dd MMM yyyy, hh:mm a') + ' IST';
    const clientName = String(data.clientName || 'Client').trim();
    const phone = String(data.phone || '').trim();
    const clientEmail = String(data.email || '').trim();
    const preferredDate = String(data.preferredDate || '').trim();
    const preferredTime = String(data.preferredTime || '').trim();
    const category = String(data.category || 'Web Systems');
    const planName = String(data.planName || 'Essential');
    const planPriceINR = Number(data.planPriceINR || 0);
    const extraPages = Number(data.extraPages || 0);
    const extraPagesSubtotalINR = Number(data.extraPagesSubtotalINR || 0);
    const addonsList = Array.isArray(data.addonsList) ? data.addonsList : [];
    const totalINR = Number(data.totalINR || 0);
    const approxUSD = Number(data.approxUSD || 0);
    const paymentSplitLabel = String(data.paymentSplitLabel || data.paymentSplit || '30/40/30');
    const tokenINR = Number(data.tokenINR || 0);
    const midINR = Number(data.midINR || 0);
    const finalINR = Number(data.finalINR || 0);
    const estimatedDays = Number(data.estimatedDays || 4);
    const notes = String(data.notes || 'None');
    const status = String(data.status || 'Order Request — Payment Pending Verification');
    const plainText = String(data.plainText || '');

    const addonsJoined = addonsList.length > 0
      ? addonsList.map(function (a) { return a.title + ' (₹' + Number(a.priceINR || 0).toLocaleString('en-IN') + ')'; }).join('; ')
      : 'None selected';

    // 2. Append row to bound Google Sheet (auto-creates sheet & headers if empty)
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      let sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) {
        sheet = ss.insertSheet(SHEET_NAME);
      }
      if (sheet.getLastRow() === 0) {
        sheet.appendRow([
          'Timestamp (IST)',
          'Order ID',
          'Status',
          'Client Name',
          'Phone / WhatsApp',
          'Client Email',
          'Preferred Date',
          'Preferred Time (IST)',
          'Category',
          'Plan',
          'Base Price (INR)',
          'Extra Pages',
          'Extra Pages Subtotal (INR)',
          'Add-ons Itemized',
          'Total (INR)',
          'Approx USD',
          'Payment Split',
          'Token Due (INR)',
          'Mid Milestone (INR)',
          'Final Balance (INR)',
          'Estimated Days',
          'Notes',
          'Exact Plain Text',
        ]);
      }

      sheet.appendRow([
        timestampIST,
        orderId,
        status,
        clientName,
        phone,
        clientEmail || 'Not provided',
        preferredDate || 'Flexible',
        preferredTime || 'Flexible',
        category,
        planName,
        planPriceINR,
        extraPages,
        extraPagesSubtotalINR,
        addonsJoined,
        totalINR,
        approxUSD,
        paymentSplitLabel,
        tokenINR,
        midINR,
        finalINR,
        estimatedDays,
        notes,
        plainText,
      ]);
    }

    // 3. Optionally create Google Calendar kickoff slot
    if (CREATE_CALENDAR_EVENT && preferredDate) {
      try {
        const timePart = preferredTime && /^\d{2}:\d{2}$/.test(preferredTime) ? preferredTime : '11:00';
        const startIso = preferredDate + 'T' + timePart + ':00+05:30';
        const startDate = new Date(startIso);
        if (!isNaN(startDate.getTime())) {
          const endDate = new Date(startDate.getTime() + SLOT_MINUTES * 60 * 1000);
          const cal = CalendarApp.getDefaultCalendar();
          cal.createEvent(
            '[Pending Token] ' + orderId + ' — ' + clientName + ' (' + planName + ')',
            startDate,
            endDate,
            {
              description: plainText + '\n\nWhatsApp: ' + WHATSAPP_NUMBER,
            }
          );
        }
      } catch (calErr) {
        Logger.log('Calendar event skipped: ' + calErr);
      }
    }

    // 4. Send HTML + Plain-Text Emails (checking remaining daily MailApp quota)
    const canSendClient = Boolean(SEND_CLIENT_COPY && clientEmail && clientEmail.indexOf('@') > 0);
    const requiredQuota = canSendClient ? 2 : 1;
    const remainingQuota = MailApp.getRemainingDailyQuota();

    if (remainingQuota >= requiredQuota) {
      const htmlTable = buildOrderHtml(data, addonsList, WHATSAPP_NUMBER);
      const ownerSubject = '[New Order] ' + orderId + ' — ' + clientName + ' (' + planName + ' · ₹' + totalINR.toLocaleString('en-IN') + ')';

      MailApp.sendEmail({
        to: OWNER_EMAIL,
        replyTo: canSendClient ? clientEmail : OWNER_EMAIL,
        subject: ownerSubject,
        body: plainText,
        htmlBody: htmlTable,
      });

      if (canSendClient) {
        MailApp.sendEmail({
          to: clientEmail,
          replyTo: OWNER_EMAIL,
          subject: 'Order Request Received (' + orderId + ') — Roshan Panday',
          body: 'Thank you for your order request. Here is your exact itemized summary:\n\n' + plainText + '\n\nWhatsApp Direct: ' + WHATSAPP_NUMBER,
          htmlBody: htmlTable,
        });
      }
    }

    return jsonResponse({ ok: true, orderId: orderId });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function buildOrderHtml(data, addonsList, whatsappNumber) {
  const esc = function (s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  };
  const inr = function (n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN');
  };

  let addonRowsHtml = '';
  if (addonsList.length > 0) {
    addonRowsHtml = addonsList
      .map(function (a) {
        return '<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;">• ' + esc(a.title) + '</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">+' + esc(inr(a.priceINR)) + '</td></tr>';
      })
      .join('');
  } else {
    addonRowsHtml = '<tr><td colspan="2" style="padding:8px;border-bottom:1px solid #e2e8f0;color:#64748b;">None selected</td></tr>';
  }

  return (
    '<div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#0f172a;">' +
    '<h2 style="margin-bottom:4px;">Order Request: ' + esc(data.orderId) + '</h2>' +
    '<p style="margin-top:0;color:#475569;font-size:13px;">' + esc(data.timestampIST) + ' · ' + esc(data.status) + '</p>' +
    '<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">' +
    '<thead><tr style="background:#f1f5f9;"><th style="padding:8px;text-align:left;">Item</th><th style="padding:8px;text-align:right;">Amount</th></tr></thead>' +
    '<tbody>' +
    '<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>' + esc(data.category) + '</strong> — ' + esc(data.planName) + '</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">' + esc(inr(data.planPriceINR)) + '</td></tr>' +
    (Number(data.extraPages || 0) > 0
      ? '<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;">Extra Pages (' + esc(data.extraPages) + ' × ' + esc(inr(data.perPageRate)) + ')</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">+' + esc(inr(data.extraPagesSubtotalINR)) + '</td></tr>'
      : '') +
    addonRowsHtml +
    '<tr style="background:#f8fafc;"><td style="padding:10px 8px;font-weight:800;">Total Estimate (' + esc(data.estimatedDays) + ' Days ETA)</td><td style="padding:10px 8px;text-align:right;font-weight:800;font-size:16px;">' + esc(inr(data.totalINR)) + ' (approx. $' + esc(data.approxUSD) + ')</td></tr>' +
    '</tbody></table>' +
    '<p style="font-size:13px;"><strong>Payment Split:</strong> ' + esc(data.paymentSplitLabel) + '<br/>' +
    'Token: ' + esc(inr(data.tokenINR)) +
    (Number(data.midINR || 0) > 0 ? ' · Midpoint: ' + esc(inr(data.midINR)) : '') +
    ' · Final: ' + esc(inr(data.finalINR)) + '</p>' +
    '<p style="font-size:13px;"><strong>Client:</strong> ' + esc(data.clientName) + ' · ' + esc(data.phone) + (data.email ? ' · ' + esc(data.email) : '') + '<br/>' +
    '<strong>Preferred Kickoff:</strong> ' + esc(data.preferredSlot) + '<br/>' +
    '<strong>WhatsApp Direct:</strong> ' + esc(whatsappNumber) + '</p>' +
    '<h4 style="margin-bottom:6px;">Exact Plain-Text Order Block (Matches WhatsApp):</h4>' +
    '<pre style="background:#0f172a;color:#e2e8f0;padding:14px;border-radius:8px;font-size:12px;white-space:pre-wrap;">' + esc(data.plainText) + '</pre>' +
    '</div>'
  );
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
