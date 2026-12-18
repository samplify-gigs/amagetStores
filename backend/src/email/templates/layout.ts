export const brand = {
  primary: '#fc0056',
  primaryDark: '#d9004a',
  tint: '#fff1f5',
  ink: '#111927',
  body: '#4b5563',
  muted: '#6b7280',
  line: '#e5e7eb',
  bg: '#f3f4f6',
  card: '#ffffff',
};

const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;

// ALWAYS escape user-supplied values (names, addresses, notes) before putting them in HTML
export const escapeHtml = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const naira = (n: number) => `₦${Number(n).toLocaleString('en-NG')}`;

/** Bulletproof button (works in Outlook, Gmail, Apple Mail) */
export function button(label: string, href: string) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" class="btn-wrap" align="center">
    <tr>
      <td align="center" bgcolor="${brand.primary}" style="border-radius:10px;">
        <a href="${escapeHtml(href)}" class="btn"
           style="display:inline-block;padding:15px 34px;font-family:${FONT};font-size:15px;
                  font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>`;
}

/** Soft tinted callout box */
export function callout(inner: string) {
  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td class="box" style="background-color:${brand.tint};border-radius:12px;padding:24px 22px;">
        ${inner}
      </td>
    </tr>
  </table>`;
}

export function renderEmail(opts: {
  title: string;
  preheader: string; // the grey preview text shown in the inbox list
  content: string; // inner HTML (rows are not needed, just blocks)
  footerNote?: string;
}) {
  const logo = process.env.EMAIL_LOGO_URL!;
  const support = process.env.SUPPORT_EMAIL ?? 'support@amaget.com';
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(opts.title)}</title>
  <style>
    body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; }
    img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
    a { color:${brand.primary}; }

    /* Phones and small tablets */
    @media only screen and (max-width: 620px) {
      .outer   { padding:16px 10px !important; }
      .px      { padding-left:22px !important; padding-right:22px !important; }
      .h1      { font-size:24px !important; line-height:1.3 !important; }
      .lead    { font-size:15px !important; }
      .box     { padding:20px 16px !important; }
      .btn-wrap{ width:100% !important; }
      .btn     { display:block !important; padding:16px 20px !important; }
      .stack   { display:block !important; width:100% !important; }
      .logo    { width:120px !important; }
    }
    /* Large screens: slightly roomier card (clients that support media queries) */
    @media only screen and (min-width: 1200px) {
      .card { max-width:640px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${brand.bg};font-family:${FONT};color:${brand.ink};">

  <!-- Hidden preview text -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">
    ${escapeHtml(opts.preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${brand.bg};">
    <tr>
      <td align="center" class="outer" style="padding:40px 16px;">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
               class="card" style="max-width:600px;background-color:${brand.card};border-radius:16px;overflow:hidden;">

          <!-- Brand accent bar -->
          <tr><td height="5" style="height:5px;line-height:5px;font-size:0;background-color:${brand.primary};">&nbsp;</td></tr>

          <!-- Logo -->
          <tr>
            <td align="center" style="padding:32px 24px 8px;">
              <img src="${logo}" alt="Amaget" width="150" class="logo"
                   style="display:block;width:150px;max-width:100%;height:auto;" />
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td class="px" style="padding:24px 40px 36px;">
              ${opts.content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="px" style="padding:26px 40px;background-color:#f9fafb;border-top:1px solid ${brand.line};">
              ${opts.footerNote ? `<p style="margin:0 0 14px;font-size:12px;line-height:1.7;text-align:center;color:${brand.muted};">${opts.footerNote}</p>` : ''}
              <p style="margin:0 0 6px;font-size:13px;font-weight:700;text-align:center;color:${brand.ink};">
                Amaget – Your Trusted Gadget Plug.
              </p>
              <p style="margin:0;font-size:12px;line-height:1.7;text-align:center;color:${brand.muted};">
                Need help? <a href="mailto:${support}" style="color:${brand.primary};text-decoration:none;font-weight:600;">${support}</a>
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:20px 0 0;font-size:11px;text-align:center;color:#9ca3af;">
          © ${year} Amaget Store. All rights reserved.
        </p>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Shared heading + lead paragraph block */
export function heading(title: string, lead?: string) {
  return `
    <h1 class="h1" style="margin:0 0 12px;font-size:28px;line-height:1.25;text-align:center;color:${brand.ink};font-weight:800;">
      ${title}
    </h1>
    ${lead ? `<p class="lead" style="margin:0 0 28px;font-size:16px;line-height:1.7;text-align:center;color:${brand.body};">${lead}</p>` : ''}`;
}

/** Small coloured status pill shown above the heading */
export function badge(label: string, color: string, bg: string) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto 18px;">
    <tr>
      <td style="background-color:${bg};color:${color};font-size:12px;font-weight:700;letter-spacing:.06em;
                 text-transform:uppercase;padding:7px 14px;border-radius:999px;">
        ${escapeHtml(label)}
      </td>
    </tr>
  </table>`;
}

/** Titled card of label/value rows. Values are escaped here. */
export function detailsCard(title: string, rows: Array<[string, string]>) {
  const body = rows
    .map(
      ([k, v], i) => `
      <tr>
        <td style="padding:11px 0;${i ? `border-top:1px solid ${brand.line};` : ''}font-size:13px;color:${brand.muted};width:40%;vertical-align:top;">
          ${escapeHtml(k)}
        </td>
        <td align="right" style="padding:11px 0;${i ? `border-top:1px solid ${brand.line};` : ''}font-size:14px;font-weight:600;color:${brand.ink};text-align:right;word-break:break-word;">
          ${escapeHtml(v)}
        </td>
      </tr>`,
    )
    .join('');

  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
         style="background-color:#f9fafb;border:1px solid ${brand.line};border-radius:12px;">
    <tr>
      <td class="box" style="padding:20px 22px;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${brand.muted};">
          ${escapeHtml(title)}
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${body}</table>
      </td>
    </tr>
  </table>`;
}

/** Plain paragraph used between blocks */
export function paragraph(
  html: string,
  opts: { center?: boolean; muted?: boolean } = {},
) {
  return `<p style="margin:20px 0 0;font-size:14px;line-height:1.7;text-align:${opts.center === false ? 'left' : 'center'};color:${opts.muted ? brand.muted : brand.body};">${html}</p>`;
}

/** Soft notice box (amber for warnings) */
export function notice(inner: string, tone: 'warn' | 'info' = 'info') {
  const bg = tone === 'warn' ? '#fffbeb' : brand.tint;
  const border = tone === 'warn' ? '#fde68a' : '#fecdd3';
  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px;">
    <tr>
      <td style="background-color:${bg};border:1px solid ${border};border-radius:12px;padding:16px 18px;
                 font-size:14px;line-height:1.7;color:${brand.body};">
        ${inner}
      </td>
    </tr>
  </table>`;
}

/** Spacer */
export const gap = (px = 24) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td height="${px}" style="height:${px}px;line-height:${px}px;font-size:0;">&nbsp;</td></tr></table>`;
