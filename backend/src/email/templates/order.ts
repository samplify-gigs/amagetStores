import {
  badge,
  brand,
  button,
  detailsCard,
  escapeHtml,
  gap,
  heading,
  naira,
  notice,
  paragraph,
  renderEmail,
} from './layout';

type OrderItem = {
  product_name: string;
  quantity: number;
  unit_price: string | number;
};

/* ---------- 1. Order confirmed ---------- */
export function orderConfirmationTemplate(p: {
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  paymentReference: string;
  orderUrl: string;
}) {
  const html = renderEmail({
    title: 'Your Amaget order is confirmed',
    preheader: `Payment received for order ${p.orderNumber}.`,
    content: `
      ${badge('Payment successful', '#047857', '#d1fae5')}
      ${heading(
        'Thank you for your order! 🎉',
        `Hi ${escapeHtml(p.customerName)}, your payment was successful and your order is confirmed.`,
      )}

      ${detailsCard('Order details', [
        ['Order number', p.orderNumber],
        ['Amount paid', naira(p.totalAmount)],
        ['Payment reference', p.paymentReference],
      ])}

      ${gap(26)}
      ${button('View My Order', p.orderUrl)}

      ${paragraph('We’ll start preparing your order right away and keep you updated on delivery.')}
      ${paragraph('Questions? Just reply to this email or contact our support team.', { muted: true })}`,
  });

  const text = `Thank you for your order, ${p.customerName}!

Your payment was successful and your order is confirmed.

Order number: ${p.orderNumber}
Amount paid: ${naira(p.totalAmount)}
Payment reference: ${p.paymentReference}

View your order: ${p.orderUrl}`;

  return { subject: 'Your Amaget Order is Confirmed!', html, text };
}

/* ---------- 2. Payment failed ---------- */
export function failedOrderTemplate(p: {
  customerName: string;
  orderNumber: string;
  paymentReference: string;
  totalAmount: number;
  orderStatus: string;
  orderUrl: string;
}) {
  const status = p.orderStatus.charAt(0).toUpperCase() + p.orderStatus.slice(1);

  const html = renderEmail({
    title: 'An issue occurred with your Amaget order',
    preheader: `We couldn't confirm payment for order ${p.orderNumber}.`,
    content: `
      ${badge('Payment unsuccessful', '#b91c1c', '#fee2e2')}
      ${heading(
        'We couldn’t confirm your order',
        `Hi ${escapeHtml(p.customerName)}, we ran into an issue processing your payment, so your order wasn’t confirmed.`,
      )}

      ${detailsCard('Order details', [
        ['Order number', p.orderNumber],
        ['Payment reference', p.paymentReference],
        ['Order amount', naira(p.totalAmount)],
        ['Status', status],
      ])}

      ${notice(
        `<strong style="color:${brand.ink};">Was your account debited?</strong><br />
         Don’t panic. Some transactions take a little while to confirm, and a failed payment is usually reversed
         automatically. Please check your order status before trying again.`,
        'warn',
      )}

      ${gap(26)}
      ${button('Check My Order', p.orderUrl)}

      ${paragraph('Need help? Contact our support team with your order number or payment reference.', { muted: true })}`,
    footerNote:
      'We’re sorry for the inconvenience and appreciate your patience.',
  });

  const text = `We couldn't confirm your order

Hi ${p.customerName}, we ran into an issue processing your payment.

Order number: ${p.orderNumber}
Payment reference: ${p.paymentReference}
Order amount: ${naira(p.totalAmount)}
Status: ${status}

If your account was debited, don't panic. Please check your order status before trying again:
${p.orderUrl}`;

  return { subject: 'An Issue Occurred With Your Amaget Order', html, text };
}

/* ---------- 3. Payment pending ---------- */
export function pendingOrderTemplate(p: {
  customerName: string;
  orderNumber: string;
  paymentReference: string;
  totalAmount: number;
  orderUrl: string;
}) {
  const html = renderEmail({
    title: 'Your Amaget payment is being confirmed',
    preheader: `We’re waiting for final confirmation on order ${p.orderNumber}.`,
    content: `
      ${badge('Payment processing', '#b45309', '#fef3c7')}
      ${heading(
        'Your payment is being confirmed ⏳',
        `Hi ${escapeHtml(p.customerName)}, we’ve received your payment request and are waiting for final confirmation from our payment provider.`,
      )}

      ${detailsCard('Order details', [
        ['Order number', p.orderNumber],
        ['Payment reference', p.paymentReference],
        ['Order amount', naira(p.totalAmount)],
        ['Payment status', 'Processing'],
      ])}

      ${notice(
        `Please <strong style="color:${brand.ink};">don’t make another payment</strong> just yet.
         If your account has been debited, there’s nothing to worry about. We’ll email you as soon as it’s confirmed.`,
        'warn',
      )}

      ${gap(26)}
      ${button('Check My Order', p.orderUrl)}

      ${paragraph('Need help? Contact our support team and include your payment reference.', { muted: true })}`,
  });

  const text = `Your payment is being confirmed

Hi ${p.customerName}, we're waiting for final confirmation from our payment provider.

Order number: ${p.orderNumber}
Payment reference: ${p.paymentReference}
Order amount: ${naira(p.totalAmount)}
Status: Processing

Please don't pay again yet. We'll email you once it's confirmed.
${p.orderUrl}`;

  return { subject: 'Your Amaget Payment is Being Confirmed', html, text };
}

/* ---------- 4. Logistics (internal) ---------- */
export function logisticsOrderTemplate(p: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryLocation: string;
  deliveryMethod: string;
  totalAmount: number;
  orderItems: OrderItem[];
}) {
  const rows = p.orderItems
    .map((i, idx) => {
      const unit = Number(i.unit_price);
      const border = idx ? `border-top:1px solid ${brand.line};` : '';
      return `
      <tr>
        <td style="padding:12px 0;${border}font-size:14px;color:${brand.ink};font-weight:600;">${escapeHtml(i.product_name)}</td>
        <td align="center" style="padding:12px 8px;${border}font-size:14px;color:${brand.body};">${i.quantity}</td>
        <td align="right" style="padding:12px 0;${border}font-size:14px;color:${brand.body};white-space:nowrap;">${naira(unit)}</td>
        <td align="right" style="padding:12px 0 12px 8px;${border}font-size:14px;color:${brand.ink};font-weight:700;white-space:nowrap;">${naira(unit * i.quantity)}</td>
      </tr>`;
    })
    .join('');

  const th = `padding:0 0 8px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${brand.muted};`;

  const itemsTable = `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
         style="background-color:#f9fafb;border:1px solid ${brand.line};border-radius:12px;">
    <tr>
      <td class="box" style="padding:20px 22px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td style="${th}border-bottom:1px solid ${brand.line};">Product</td>
            <td align="center" style="${th}border-bottom:1px solid ${brand.line};">Qty</td>
            <td align="right" style="${th}border-bottom:1px solid ${brand.line};">Unit</td>
            <td align="right" style="${th}border-bottom:1px solid ${brand.line};">Total</td>
          </tr>
          ${rows}
          <tr>
            <td colspan="3" align="right" style="padding:14px 0 0;border-top:2px solid ${brand.line};font-size:14px;font-weight:700;color:${brand.ink};">Order total</td>
            <td align="right" style="padding:14px 0 0 8px;border-top:2px solid ${brand.line};font-size:16px;font-weight:800;color:${brand.primary};white-space:nowrap;">${naira(p.totalAmount)}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;

  const html = renderEmail({
    title: `New paid order ${p.orderNumber}`,
    preheader: `Order ${p.orderNumber} is paid and ready for fulfilment.`,
    content: `
      ${badge('Paid · Ready to process', '#047857', '#d1fae5')}
      ${heading('New order ready for fulfilment 📦', 'This order has been paid for. Please review and proceed.')}

      ${detailsCard('Order', [
        ['Order number', p.orderNumber],
        ['Payment status', 'Paid'],
        ['Total', naira(p.totalAmount)],
      ])}
      ${gap(18)}
      ${detailsCard('Customer', [
        ['Name', p.customerName],
        ['Phone', p.customerPhone],
        ['Email', p.customerEmail],
      ])}
      ${gap(18)}
      ${detailsCard('Delivery', [
        ['Address', p.deliveryAddress],
        ['Location', p.deliveryLocation],
        ['Method', p.deliveryMethod],
      ])}
      ${gap(18)}
      ${itemsTable}`,
  });

  const lines = p.orderItems
    .map(
      (i) =>
        `- ${i.product_name} x${i.quantity} @ ${naira(Number(i.unit_price))}`,
    )
    .join('\n');

  const text = `NEW PAID ORDER ${p.orderNumber}
Total: ${naira(p.totalAmount)}

Customer: ${p.customerName} | ${p.customerPhone} | ${p.customerEmail}
Address: ${p.deliveryAddress}
Location: ${p.deliveryLocation}
Method: ${p.deliveryMethod}

Items:
${lines}`;

  return { subject: `New Paid Order - ${p.orderNumber} | Amaget`, html, text };
}
