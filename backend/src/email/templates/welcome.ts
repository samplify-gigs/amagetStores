import {
  brand,
  button,
  callout,
  escapeHtml,
  heading,
  renderEmail,
} from './layout';

export function welcomeTemplate(verifyUrl: string) {
  const html = renderEmail({
    title: 'Welcome to Amaget',
    preheader: 'Verify your email to activate your Amaget account.',
    content: `
      ${heading(
        'Welcome to Amaget! 🎉',
        'We’re glad to have you. You’re one step away from a better gadget shopping experience.',
      )}

      ${callout(`
        <h2 style="margin:0 0 8px;font-size:18px;text-align:center;color:${brand.ink};">
          Verify your email address
        </h2>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;text-align:center;color:${brand.body};">
          Confirm your email to activate your account.
        </p>
        ${button('Verify My Account', verifyUrl)}
      `)}

      <p style="margin:22px 0 0;font-size:13px;line-height:1.6;text-align:center;color:${brand.muted};">
        This link expires in <strong style="color:${brand.ink};">15 minutes</strong>.
      </p>

      <p style="margin:18px 0 0;font-size:12px;line-height:1.6;text-align:center;color:${brand.muted};word-break:break-all;">
        Button not working? Copy and paste this link into your browser:<br />
        <a href="${escapeHtml(verifyUrl)}" style="color:${brand.primary};">${escapeHtml(verifyUrl)}</a>
      </p>`,
    footerNote:
      'If you didn’t create an account with Amaget, you can safely ignore this email.',
  });

  const text = `Welcome to Amaget!

Verify your email to activate your account:
${verifyUrl}

This link expires in 15 minutes.
If you didn't create an account, you can ignore this email.`;

  return { subject: 'Welcome to Amaget! Verify Your Account', html, text };
}
