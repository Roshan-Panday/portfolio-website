/**
 * Single Source of Truth Order Formatter
 * Produces identical itemized plain-text, WhatsApp URL, mailto URL,
 * and structured JSON payload for Email + WhatsApp + ROSA AI + OrderBookingModal.
 */

const DEFAULT_WHATSAPP_NUMBER = '918700105930';
const OWNER_EMAIL = 'pandayroshan99@gmail.com';
const APPROX_USD_RATE = 80;

export function formatINR(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}

export function formatUSD(amount) {
  return `$${Math.round(Number(amount) || 0).toLocaleString('en-US')}`;
}

export function getISTDateParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const parts = {};
  formatter.formatToParts(date).forEach((p) => {
    if (p.type !== 'literal') parts[p.type] = p.value;
  });
  const compactDate = `${parts.year || '2026'}${parts.month || '01'}${parts.day || '01'}`;

  const readableFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const formattedIST = readableFormatter
    .format(date)
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());

  return {
    compactDate,
    timestampIST: `${formattedIST} IST`,
  };
}

function formatPreferredKickoff(preferredDate, preferredTime) {
  if (!preferredDate && !preferredTime) return 'Flexible (IST)';

  let datePart = 'Flexible Date';
  if (preferredDate) {
    const parsed = new Date(`${preferredDate}T00:00:00+05:30`);
    if (!Number.isNaN(parsed.getTime())) {
      datePart = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(parsed);
    } else {
      datePart = preferredDate;
    }
  }

  let timePart = ' (IST)';
  if (preferredTime) {
    const [hhStr, mmStr] = preferredTime.split(':');
    const hh = Number(hhStr);
    const mm = Number(mmStr);
    if (Number.isFinite(hh) && Number.isFinite(mm)) {
      const suffix = hh >= 12 ? 'PM' : 'AM';
      const h12 = hh % 12 || 12;
      timePart = ` at ${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${suffix} IST`;
    } else {
      timePart = ` at ${preferredTime} IST`;
    }
  }

  return `${datePart}${timePart}`;
}

export function generateOrderId(date = new Date()) {
  const { compactDate } = getISTDateParts(date);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RP-${compactDate}-${suffix}`;
}

export function computePaymentSplit(totalINR, requestedSplit) {
  const total = Math.max(0, Math.round(Number(totalINR) || 0));
  const resolvedSplit =
    requestedSplit === '50/50' || requestedSplit === '30/40/30'
      ? requestedSplit
      : total > 0 && total < 10000
        ? '50/50'
        : '30/40/30';

  if (resolvedSplit === '50/50') {
    const tokenINR = Math.round(total * 0.5);
    const finalINR = Math.max(0, total - tokenINR);
    return {
      code: '50/50',
      label: '50/50 Fast Track (50% Token / 50% Delivery)',
      tokenINR,
      midINR: 0,
      finalINR,
      scheduleText: `50% Token: ${formatINR(tokenINR)} | 50% Delivery: ${formatINR(finalINR)}`,
    };
  }

  const tokenINR = Math.round(total * 0.3);
  const midINR = Math.round(total * 0.4);
  const finalINR = Math.max(0, total - tokenINR - midINR);
  return {
    code: '30/40/30',
    label: '30/40/30 Milestone (30% Token / 40% Midpoint / 30% Delivery)',
    tokenINR,
    midINR,
    finalINR,
    scheduleText: `30% Token: ${formatINR(tokenINR)} | 40% Midpoint: ${formatINR(midINR)} | 30% Delivery: ${formatINR(finalINR)}`,
  };
}

/**
 * Formats live quote + optional client booking details into one unified object.
 */
export function formatOrderSummary(quoteState = {}, clientDetails = {}) {
  const now = new Date();
  const { timestampIST } = getISTDateParts(now);
  const orderId = clientDetails.orderId || generateOrderId(now);

  const category = quoteState.category || 'Web Systems';
  const planName = quoteState.selectedTier || quoteState.planName || 'Essential';
  const planPriceINR = Math.max(0, Math.round(Number(quoteState.planPriceINR) || 0));

  const extraPagesCount = Math.max(0, Math.round(Number(quoteState.extraPages) || 0));
  const perPageRate = Math.max(0, Math.round(Number(quoteState.perPageRate) || 3500));
  const extraPagesSubtotalINR = extraPagesCount * perPageRate;

  const rawAddons = Array.isArray(quoteState.activeAddons) ? quoteState.activeAddons : [];
  const addonsList = rawAddons.map((addon) => {
    const title = addon.title || addon.label || addon.name || 'Add-on';
    const priceINR = Math.max(0, Math.round(Number(addon.priceINR ?? addon.inr) || 0));
    return {
      id: addon.id || title.toLowerCase().replace(/\s+/g, '-'),
      title,
      priceINR,
      formattedLine: `${title} — ${formatINR(priceINR)}`,
    };
  });

  const addonsSubtotalINR = addonsList.reduce((sum, item) => sum + item.priceINR, 0);
  const computedTotalINR = planPriceINR + extraPagesSubtotalINR + addonsSubtotalINR;
  const totalINR =
    typeof quoteState.totalINR === 'number' && quoteState.totalINR > 0
      ? Math.round(quoteState.totalINR)
      : computedTotalINR;

  const approxUSD =
    typeof quoteState.totalUSD === 'number' && quoteState.totalUSD > 0
      ? Math.round(quoteState.totalUSD)
      : Math.max(1, Math.round(totalINR / APPROX_USD_RATE));

  const estimatedDays = Math.max(1, Math.round(Number(quoteState.estimatedDays) || 4));
  const split = computePaymentSplit(totalINR, clientDetails.paymentSplit);

  const planApproxUSD =
    typeof quoteState.planPriceUSD === 'number' && quoteState.planPriceUSD > 0
      ? Math.round(quoteState.planPriceUSD)
      : planPriceINR > 0
        ? Math.max(1, Math.round(planPriceINR / APPROX_USD_RATE))
        : 0;

  const clientName = String(clientDetails.clientName || '').trim();
  const phone = String(clientDetails.phone || '').trim();
  const email = String(clientDetails.email || '').trim();
  const preferredDate = String(clientDetails.preferredDate || '').trim();
  const preferredTime = String(clientDetails.preferredTime || '').trim();
  const notes = String(clientDetails.notes || '').trim();
  const source = String(clientDetails.source || 'Services Builder').trim();
  const companyWebsite = String(clientDetails.company_website || '').trim();

  const preferredSlot = formatPreferredKickoff(preferredDate, preferredTime);

  const addonsBlock =
    addonsList.length > 0
      ? addonsList.map((a, idx) => `  ${idx + 1}. ${a.title} — ${formatINR(a.priceINR)}`).join('\n')
      : '  None';

  const statusText = 'Order Request — Pending Confirmation';

  const splitBreakdownLines =
    split.code === '50/50'
      ? [
          `  • 50% Token: ${formatINR(split.tokenINR)}`,
          `  • 50% Final Delivery: ${formatINR(split.finalINR)}`,
        ]
      : [
          `  • 30% Token: ${formatINR(split.tokenINR)}`,
          `  • 40% Midpoint: ${formatINR(split.midINR)}`,
          `  • 30% Final Delivery: ${formatINR(split.finalINR)}`,
        ];

  const plainTextLines = [
    `*NEW ORDER REQUEST — ${orderId}*`,
    `Form Submitted On: ${timestampIST}`,
    '',
    '*CLIENT DETAILS*',
    `Client Name: ${clientName || 'Estimate Preview'}`,
    `Client Phone / WhatsApp: ${phone || 'Not provided yet'}`,
    `Client Email: ${email || 'Not provided'}`,
    `Preferred Kickoff: ${preferredSlot}`,
    '',
    '*PROJECT & ITEMIZED PRICING*',
    `Category: ${category}`,
    `Base Plan: ${planName} — ${formatINR(planPriceINR)} (approx. ${formatUSD(planApproxUSD)})`,
    ...(extraPagesCount > 0
      ? [`Extra Pages: ${extraPagesCount} × ${formatINR(perPageRate)} = ${formatINR(extraPagesSubtotalINR)}`]
      : []),
    'Ticked Add-ons:',
    addonsBlock,
    '',
    '*ESTIMATE & PAYMENT SPLIT*',
    `Estimated Total: ${formatINR(totalINR)} (approx. ${formatUSD(approxUSD)})`,
    `Estimated Delivery: ${estimatedDays} day${estimatedDays === 1 ? '' : 's'}`,
    `Payment Split: ${split.label}`,
    ...splitBreakdownLines,
    ...(notes ? [`Project Notes: ${notes}`] : []),
    `Source: ${source}`,
    `Status: ${statusText}`,
  ];

  const plainText = plainTextLines.join('\n');

  const whatsappNumber =
    String(clientDetails.whatsappNumber || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '') ||
    DEFAULT_WHATSAPP_NUMBER;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(plainText)}`;
  const emailSubject = `[Order Request] ${orderId} — ${planName} (${formatINR(totalINR)})`;
  const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(plainText)}`;

  const payload = {
    orderId,
    timestampIST,
    clientName,
    phone,
    email,
    preferredDate,
    preferredTime,
    preferredSlot,
    category,
    planName,
    planPriceINR,
    planApproxUSD,
    extraPages: extraPagesCount,
    perPageRate,
    extraPagesSubtotalINR,
    addonsList: addonsList.map(({ id, title, priceINR }) => ({ id, title, priceINR })),
    addonsSubtotalINR,
    totalINR,
    approxUSD,
    estimatedDays,
    paymentSplit: split.code,
    paymentSplitLabel: split.label,
    tokenINR: split.tokenINR,
    midINR: split.midINR,
    finalINR: split.finalINR,
    notes,
    source,
    status: statusText,
    plainText,
    company_website: companyWebsite,
  };

  return {
    orderId,
    timestampIST,
    category,
    planName,
    planPriceINR,
    planApproxUSD,
    extraPages: {
      count: extraPagesCount,
      rateINR: perPageRate,
      subtotalINR: extraPagesSubtotalINR,
    },
    addonsList,
    addonsSubtotalINR,
    totalINR,
    approxUSD,
    estimatedDays,
    paymentSplit: split,
    source,
    status: statusText,
    plainText,
    whatsappUrl,
    mailtoUrl,
    payload,
  };
}

export function openPrintableEstimate(formatted) {
  if (typeof window === 'undefined' || !formatted) return;
  const printWin = window.open('', '_blank', 'width=820,height=920');
  if (!printWin) {
    window.print();
    return;
  }

  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const addonsRows =
    formatted.addonsList.length > 0
      ? formatted.addonsList
          .map(
            (a) =>
              `<tr><td>${escapeHtml(a.title)}</td><td style="text-align:right;font-weight:700;">+${escapeHtml(formatINR(a.priceINR))}</td></tr>`
          )
          .join('')
      : `<tr><td colspan="2" style="color:#64748b;">None selected</td></tr>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Estimate ${escapeHtml(formatted.orderId)} — Roshan Panday</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 32px; line-height: 1.5; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 20px; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; font-size: 14px; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; }
    .total { font-size: 20px; font-weight: 800; color: #0f172a; }
    .box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; margin-top: 16px; }
    pre { white-space: pre-wrap; font-family: ui-monospace, monospace; font-size: 12px; background: #0f172a; color: #e2e8f0; padding: 14px; border-radius: 10px; }
  </style>
</head>
<body>
  <div class="head">
    <div>
      <h1 style="margin:0;font-size:22px;">Roshan Panday — Project Order Estimate</h1>
      <div class="mono">WhatsApp: +91 87001 05930 · Email: pandayroshan99@gmail.com</div>
    </div>
    <div style="text-align:right;">
      <div class="mono" style="font-weight:700;color:#0f172a;">${escapeHtml(formatted.orderId)}</div>
      <div class="mono">${escapeHtml(formatted.timestampIST)}</div>
    </div>
  </div>
  <table>
    <thead><tr><th>Item</th><th style="text-align:right;">Amount (INR)</th></tr></thead>
    <tbody>
      <tr><td><strong>${escapeHtml(formatted.category)}</strong> — ${escapeHtml(formatted.planName)}</td><td style="text-align:right;font-weight:700;">${escapeHtml(formatINR(formatted.planPriceINR))}</td></tr>
      ${
        formatted.extraPages.count > 0
          ? `<tr><td>Extra Pages (${formatted.extraPages.count} × ${escapeHtml(formatINR(formatted.extraPages.rateINR))})</td><td style="text-align:right;font-weight:700;">+${escapeHtml(formatINR(formatted.extraPages.subtotalINR))}</td></tr>`
          : ''
      }
      ${addonsRows}
      <tr><td class="total">Total Estimate (${formatted.estimatedDays} Days ETA)</td><td class="total" style="text-align:right;">${escapeHtml(formatINR(formatted.totalINR))} <span class="mono">(${escapeHtml(formatUSD(formatted.approxUSD))})</span></td></tr>
    </tbody>
  </table>
  <div class="box">
    <strong>Payment Split:</strong> ${escapeHtml(formatted.paymentSplit.label)}<br/>
    <span class="mono">${escapeHtml(formatted.paymentSplit.scheduleText)}</span><br/>
    <span class="mono">${escapeHtml(formatted.status)}</span>
  </div>
  <h3 style="margin-top:22px;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Plain-Text Copy</h3>
  <pre>${escapeHtml(formatted.plainText)}</pre>
  <script>window.onload = function () { setTimeout(function () { window.print(); }, 200); };</script>
</body>
</html>`;

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
}

export default formatOrderSummary;
