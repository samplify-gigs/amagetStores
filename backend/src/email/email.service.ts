import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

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
  async welcomeUserEmail(to: string, verifyUrl: string) {
    const { error } = await this.resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject: 'Welcome to Amaget! Verify Your Account',
      html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <meta name="color-scheme" content="light" />
          <meta name="supported-color-schemes" content="light" />
          <title>Welcome to Amaget</title>
        </head>

        <body style="
          margin: 0;
          padding: 0;
          background-color: #f3f4f6;
          font-family: Arial, Helvetica, sans-serif;
          color: #111927;
        ">

          <table role="presentation" width="100%" cellspacing="0"
            cellpadding="0" border="0" style="background-color: #f3f4f6;">
            <tr>
              <td align="center" style="padding: 35px 15px;">

                <table role="presentation" width="100%" cellspacing="0"
                  cellpadding="0" border="0"
                  style="max-width: 560px; background-color: #ffffff;
                  border-radius: 12px; overflow: hidden;">

                  <!-- Logo -->
                  <tr>
                    <td align="center" style="padding: 30px 20px 20px;">
                      <img
                        src="https://amaget.com/images/Amaget-Logo-Optimized.png"
                        alt="Amaget"
                        width="145"
                        style="display: block; width: 145px;
                        max-width: 100%; height: auto; border: 0;"
                      />
                    </td>
                  </tr>

                  <!-- Divider -->
                  <tr>
                    <td style="padding: 0 30px;">
                      <div style="border-top: 1px solid #e5e7eb;"></div>
                    </td>
                  </tr>

                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 35px 30px 15px;">

                      <h1 style="
                        margin: 0 0 12px;
                        font-size: 26px;
                        line-height: 1.3;
                        text-align: center;
                        color: #111927;
                      ">
                        Welcome to Amaget!
                      </h1>

                      <p style="
                        margin: 0;
                        font-size: 15px;
                        line-height: 1.7;
                        text-align: center;
                        color: #4b5563;
                      ">
                        We're glad to have you here. You're just one step
                        away from enjoying a better shopping experience
                        with Amaget.
                      </p>

                    </td>
                  </tr>

                  <!-- Verification Section -->
                  <tr>
                    <td style="padding: 20px 30px 30px;">

                      <table role="presentation" width="100%"
                        cellspacing="0" cellpadding="0" border="0"
                        style="background-color: #fff1f5; border-radius: 10px;">

                        <tr>
                          <td align="center" style="padding: 25px 20px;">

                            <h2 style="
                              margin: 0 0 10px;
                              font-size: 18px;
                              color: #111927;
                            ">
                              Verify your email address
                            </h2>

                            <p style="
                              margin: 0 0 22px;
                              font-size: 14px;
                              line-height: 1.6;
                              color: #4b5563;
                            ">
                              Confirm your email address to activate
                              your Amaget account.
                            </p>

                            <table role="presentation" cellspacing="0"
                              cellpadding="0" border="0">
                              <tr>
                                <td align="center" bgcolor="#fc0056"
                                  style="border-radius: 7px;">
                                  <a href="${verifyUrl}"
                                    style="
                                      display: inline-block;
                                      padding: 14px 28px;
                                      color: #ffffff;
                                      font-size: 15px;
                                      font-weight: bold;
                                      text-decoration: none;
                                      border-radius: 7px;
                                    ">
                                    Verify My Account
                                  </a>
                                </td>
                              </tr>
                            </table>

                          </td>
                        </tr>
                      </table>

                    </td>
                  </tr>

                  <!-- Expiry -->
                  <tr>
                    <td align="center" style="padding: 0 30px 25px;">
                      <p style="
                        margin: 0;
                        font-size: 13px;
                        line-height: 1.6;
                        color: #6b7280;
                      ">
                        This verification link expires in
                        <strong>15 minutes.</strong>
                      </p>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="
                      padding: 22px 30px;
                      background-color: #f9fafb;
                      border-top: 1px solid #e5e7eb;
                    ">

                      <p style="
                        margin: 0 0 15px;
                        font-size: 12px;
                        line-height: 1.7;
                        text-align: center;
                        color: #6b7280;
                      ">
                        If you didn't create an account with Amaget,
                        you can safely ignore this email.
                      </p>

                      <p style="
                        margin: 0;
                        font-size: 13px;
                        font-weight: bold;
                        text-align: center;
                        color: #111927;
                      ">
                        Amaget – Your Trusted Gadget Plug.
                      </p>

                    </td>
                  </tr>

                </table>

                <!-- Copyright -->
                <p style="
                  margin: 20px 0 0;
                  font-size: 11px;
                  color: #9ca3af;
                  text-align: center;
                ">
                  © Amaget Store. All rights reserved.
                </p>

              </td>
            </tr>
          </table>

        </body>
      </html>
    `,
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error(error.message);
    }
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
    orderItems: {
      product_name: string;
      quantity: number;
      unit_price: number;
    }[],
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
