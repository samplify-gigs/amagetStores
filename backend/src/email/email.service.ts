import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { OrderItem } from 'src/payments/payments.service';
import { welcomeTemplate } from './templates/welcome';
import { passwordResetTemplate } from './templates/auth';
import {
  failedOrderTemplate,
  logisticsOrderTemplate,
  orderConfirmationTemplate,
  pendingOrderTemplate,
} from './templates/order';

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
    await this.send(to, passwordResetTemplate(resetUrl));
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
    await this.send(
      to,
      orderConfirmationTemplate({
        customerName,
        orderNumber,
        totalAmount,
        paymentReference,
        orderUrl,
      }),
    );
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
    await this.send(
      to,
      failedOrderTemplate({
        customerName,
        orderNumber,
        paymentReference,
        totalAmount,
        orderStatus,
        orderUrl,
      }),
    );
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
    await this.send(
      to,
      pendingOrderTemplate({
        customerName,
        orderNumber,
        paymentReference,
        totalAmount,
        orderUrl,
      }),
    );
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
    await this.send(
      process.env.LOGISTICS_EMAIL!,
      logisticsOrderTemplate({
        orderNumber,
        customerName,
        customerPhone,
        customerEmail,
        deliveryAddress,
        deliveryLocation,
        deliveryMethod,
        totalAmount,
        orderItems,
      }),
    );
  }
}
