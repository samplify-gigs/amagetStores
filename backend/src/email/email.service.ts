import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { OrderItem } from 'src/payments/payments.service';
import { welcomeTemplate } from './templates/welcome';

@Injectable()
export class EmailService {
  private readonly resend: Resend;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error('RESEND_API_KEY is missing');
    }

    this.resend = new Resend(apiKey);
  }

  //sign up welcome and verify email

  private async send(
    to: string,
    tpl: { subject: string; html: string; text: string },
  ) {
    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text, // plain-text fallback improves spam scoring
    });
    if (error) {
      console.error('Resend error:', error);
      throw new Error(error.message);
    }
  }

  async welcomeUserEmail(to: string, verifyUrl: string) {
    await this.send(to, welcomeTemplate(verifyUrl));
  }
  //password reset email
  async sendPasswordResetEmail(to: string, resetUrl: string) {
    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject: 'Reset your Amaget password',
      html: `
        <h2>Password Reset</h2>
        <p>We received a request to reset your Amaget password.</p>
        <p>Click the link below to choose a new password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link expires in 15 minutes.</p>
        <p>If you didn't request this, you can ignore this email.</p>
      `,
    });

    if (error) {
      throw new Error(error.message);
    }
  }

  //order confirmed
  async orderConfirmationEmail(
    to: string,
    customerName: string,
    orderNumber: string,
    totalAmount: number,
    paymentReference: string,
    orderUrl: string,
  ) {
    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject: 'Your Amaget Order is Confirmed!',
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
        <h2>Thank you for shopping with Amaget!</h2>

        <p>Hi ${customerName},</p>

        <p>
          We're happy to let you know that your payment was successful
          and your order has been confirmed.
        </p>

        <div style="background: #f7f7f7; padding: 20px; border-radius: 8px;">
          <h3>Your Order Details</h3>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>Amount Paid:</strong> ₦${totalAmount.toLocaleString('en-NG')}</p>
          <p><strong>Payment Reference:</strong> ${paymentReference}</p>
        </div>

        <p style="margin-top: 25px;">
          <a href="${orderUrl}"
             style="background: #97d700; color: #333; padding: 12px 20px;
             text-decoration: none; border-radius: 6px; font-weight: bold;">
            View My Order
          </a>
        </p>

        <p>
          Thank you for choosing Amaget. We appreciate your trust
          and look forward to serving you again!
        </p>

        <p>Need help? Simply reach out to our customer support team.</p>

        <p><strong>Amaget – Your Trusted Gadget Plug.</strong></p>
      </div>
    `,
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error(error.message);
    }
  }

  //order failed
  async failedOrderEmail(
    to: string,
    customerName: string,
    orderNumber: string,
    paymentReference: string,
    totalAmount: number,
    orderStatus: string,
    orderUrl: string,
  ) {
    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject: 'An Issue Occurred With Your Amaget Order',
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
        <h2>We Couldn't Confirm Your Order</h2>

        <p>Hi ${customerName},</p>

        <p>
          We encountered an issue while processing your order on Amaget.
          Unfortunately, we couldn't confirm your order at this time.
        </p>

        <div style="background: #f7f7f7; padding: 20px; border-radius: 8px;">
          <h3>Order Details</h3>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>Payment Reference:</strong> ${paymentReference}</p>
          <p><strong>Order Amount:</strong> ₦${totalAmount.toLocaleString('en-NG')}</p>
          <p><strong>Order Status:</strong> ${orderStatus}</p>
        </div>

        <p style="margin-top: 20px;">
          If your account was debited, please don't panic.
          Your transaction may still be undergoing confirmation.
          We recommend checking your payment status before attempting another payment.
        </p>

        <p style="margin-top: 25px;">
          <a href="${orderUrl}"
             style="background: #97d700; color: #333; padding: 12px 20px;
             text-decoration: none; border-radius: 6px; font-weight: bold;">
            Check My Order
          </a>
        </p>

        <p>
          If you need assistance, please contact our customer support team
          with your order number or payment reference.
        </p>

        <p>We sincerely apologise for the inconvenience and appreciate your patience.</p>

        <p><strong>Amaget – Your Trusted Gadget Plug.</strong></p>
      </div>
    `,
    });

    if (error) {
      console.error('Failed order email error:', error);
      throw new Error(error.message);
    }
  }

  //pending order

  async pendingOrderEmail(
    to: string,
    customerName: string,
    orderNumber: string,
    paymentReference: string,
    totalAmount: number,
    orderUrl: string,
  ) {
    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject: 'Your Amaget Payment is Being Confirmed',
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
        <h2>Your Payment is Being Confirmed</h2>

        <p>Hi ${customerName},</p>

        <p>
          Thank you for shopping with Amaget!
          We've received your payment request, but we're still waiting
          for final confirmation from our payment provider.
        </p>

        <div style="background: #f7f7f7; padding: 20px; border-radius: 8px;">
          <h3>Your Order Details</h3>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>Payment Reference:</strong> ${paymentReference}</p>
          <p><strong>Order Amount:</strong> ₦${totalAmount.toLocaleString('en-NG')}</p>
          <p><strong>Payment Status:</strong> Processing</p>
        </div>

        <p>
          Please don't attempt another payment just yet.
          If your account has been debited, there's no need to worry.
          We're checking the transaction status and will update you
          once confirmation is complete.
        </p>

        <p style="margin-top: 25px;">
          <a href="${orderUrl}"
             style="background: #97d700; color: #333; padding: 12px 20px;
             text-decoration: none; border-radius: 6px; font-weight: bold;">
            Check My Order
          </a>
        </p>

        <p>
          If you need assistance, please contact our customer support team
          and provide your payment reference.
        </p>

        <p>Thank you for your patience and for choosing Amaget.</p>

        <p><strong>Amaget – Your Trusted Gadget Plug.</strong></p>
      </div>
    `,
    });

    if (error) {
      console.error('Pending order email error:', error);
      throw new Error(error.message);
    }
  }

  //logistics email
  async logisticsOrderEmail(
    orderNumber: string,
    customerName: string,
    customerPhone: string,
    customerEmail: string,
    deliveryAddress: string,
    deliveryLocation: string,
    deliveryMethod: string,
    totalAmount: number,
    orderItems: OrderItem[],
  ) {
    const itemsHtml = orderItems
      .map(
        (item) => `
        <tr>
          <td>${item.product_name}</td>
          <td>${item.quantity}</td>
          <td>₦${Number(item.unit_price).toLocaleString('en-NG')}</td>
        </tr>
      `,
      )
      .join('');

    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: process.env.LOGISTICS_EMAIL!,
      subject: `New Paid Order - ${orderNumber} | Amaget`,
      html: `
      <h2>New Order Ready for Processing</h2>
      <p>A new order has been successfully paid for.</p>

      <h3>Order Information</h3>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Payment Status:</strong> Paid</p>
      <p><strong>Total:</strong> ₦${totalAmount.toLocaleString('en-NG')}</p>

      <h3>Customer Information</h3>
      <p><strong>Name:</strong> ${customerName}</p>
      <p><strong>Phone:</strong> ${customerPhone}</p>
      <p><strong>Email:</strong> ${customerEmail}</p>

      <h3>Delivery Information</h3>
      <p><strong>Address:</strong> ${deliveryAddress}</p>
      <p><strong>Location:</strong> ${deliveryLocation}</p>
      <p><strong>Method:</strong> ${deliveryMethod}</p>

      <h3>Order Items</h3>
      <table border="1" cellpadding="8" cellspacing="0">
        <thead>
          <tr>
            <th>Product</th>
            <th>Quantity</th>
            <th>Unit Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <p>Please review and proceed with order fulfilment.</p>
      <p><strong>Amaget Store</strong></p>
    `,
    });

    if (error) {
      console.error('Logistics email error:', error);
      throw new Error(error.message);
    }
  }
}
