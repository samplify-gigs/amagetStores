import {
  brand,
  button,
  callout,
  escapeHtml,
  heading,
  paragraph,
  renderEmail,
} from './layout';

export function passwordResetTemplate(resetUrl: string) {
  const html = renderEmail({
    title: 'Reset your Amaget password',
    preheader:
      'Use this link to choose a new password. It expires in 15 minutes.',
    content: `
      ${heading('Reset your password 🔐', 'We received a request to reset the password on your Amaget account.')}

      ${callout(`
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;text-align:center;color:${brand.body};">
          Click the button below to choose a new password.
        </p>
        ${button('Reset Password', resetUrl)}
      `)}

      ${paragraph(`This link expires in <strong style="color:${brand.ink};">15 minutes</strong>.`, { muted: true })}

      <p style="margin:18px 0 0;font-size:12px;line-height:1.6;text-align:center;color:${brand.muted};word-break:break-all;">
        Button not working? Copy and paste this link into your browser:<br />
        <a href="${escapeHtml(resetUrl)}" style="color:${brand.primary};">${escapeHtml(resetUrl)}</a>
      </p>`,
    footerNote:
      'If you didn’t request this, you can safely ignore this email. Your password won’t change.',
  });

  const text = `Reset your Amaget password

Choose a new password here:
${resetUrl}

This link expires in 15 minutes.
If you didn't request this, ignore this email.`;

  return { subject: 'Reset your Amaget password', html, text };
}
