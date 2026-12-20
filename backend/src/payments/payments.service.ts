import {
  BadRequestException,
  ConflictException,
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Pool, PoolClient } from 'pg';
import { CreateOrderDto } from 'src/DTOs/payments/checkingOrders';
import { ConfigService } from '@nestjs/config';
import { EmailService } from 'src/email/email.service';
interface CartId {
  id: number;
}

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'failed';

export interface OrderRow {
  id: string; // uuid (use number if it's SERIAL)
  user_id: string;
  delivery_location_id: string;
  state_id: string; // you were passing String(dto.state_Id)
  payment_method: string;
  delivery_address: string;
  subtotal: string; // see note below
  delivery_fee: string;
  total_amount: string;
  order_number: string;
  delivery_type: string;
  status: OrderStatus;
  created_at: Date;
  updated_at: Date;
}

interface ItemsResultProps {
  product_id: number;
  quantity: number;
  name: string;
  unit_price: number;
}

type orderResultProps = {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
};

type payment_Staus = 'unpaid' | 'paid';
type StatusProps = 'initializing' | 'pending' | 'unknown' | 'success';
interface orderItems extends orderResultProps {
  payment_status: payment_Staus;
}

interface PaymentItems {
  id: number;
  order_number: string;
  payment_reference: string;
  amount: number;
  currency: string;
  status: StatusProps;
  authorization_url: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_amount: number;
  created_at: Date;
  order_id: string;

  // Delivery details
  delivery_address: string;
  delivery_location: string;
  delivery_method: string;
}

export interface OrderItem {
  product_name: string;
  quantity: number;
  unit_price: string | number;
}

interface PaystackResponseProps {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    referrence: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at: string;
    channel: string;
    customer: {
      email: string;
      customer_code: string;
    };
    authorization?: {
      authorization_code: string;
      reusable: boolean;
      last4: string;
      brand: string;
    };
  };
}

type PaystackTransaction = {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string;
  channel: string;
  customer: {
    email: string;
    customer_code: string;
  };
  authorization?: {
    authorization_code: string;
    reusable: boolean;
    last4: string;
    brand: string;
  };
};

export interface DisplayOrderProps {
  payment_reference: string;
  order_number: string;
  amount: number;
  payment_status: string;
  subtotal: number;
  total_amount: number;
  updated_at: Date;
}

const USD_TO_NGN = Number(process.env.USD_TO_NGN ?? 1400);

@Injectable()
export class PaymentService {
  private readonly secretKey: string;
  private readonly callbackUrl: string;
  private readonly paystackUrl: string;

  constructor(
    @Inject('PG_POOL') private readonly db: Pool,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {
    this.paystackUrl =
      this.configService.get<string>('PAYSTACK_BASE_URL') ??
      'https://api.paystack.co';

    this.secretKey = this.configService.getOrThrow<string>(
      'PAYSTACK_SECRET_KEY',
    );

    this.callbackUrl = this.configService.getOrThrow<string>(
      'PAYSTACK_CALLBACK_URL',
    );
  }

  //fetch orderItems to be paid for
  async createOrder(userId: string, dto: CreateOrderDto) {
    const client = await this.db.connect();

    try {
      await client.query('BEGIN');

      // 1. Find the user's active cart
      const cartResult = await client.query<CartId>(
        `
      SELECT id
      FROM new_cart
      WHERE user_id = $1
      AND cart_status = 'active'
      `,
        [userId],
      );

      const cart = cartResult.rows[0];

      if (!cart) {
        throw new NotFoundException('no active cart');
      }

      // 2. Retrieve cart items and actual product details
      const itemsResult = await client.query<ItemsResultProps>(
        `SELECT
          ci.product_id,
          ci.quantity,
          p.name  AS product_name,
          p.price AS unit_price
          FROM new_cart_items ci
          INNER JOIN new_products p ON p.legacy_product_id = ci.product_id
          WHERE ci.new_cart_id = $1`,
        [cart.id],
      );
      const cartCount = await client.query<{ count: string }>(
        `SELECT COUNT(*) FROM new_cart_items WHERE new_cart_id = $1`,
        [cart.id],
      );
      const items = itemsResult.rows;

      if (Number(cartCount.rows[0].count) === 0) {
        throw new BadRequestException('Your cart is empty');
      }

      if (items.length !== Number(cartCount.rows[0].count)) {
        throw new ConflictException(
          'Some items in your cart are no longer available',
        );
      }
      // 3. Calculate subtotal
      const preSubtotal = items.reduce(
        (total, item) => total + Number(item.unit_price) * item.quantity,
        0,
      );

      const subtotal = preSubtotal * USD_TO_NGN;

      // 4. Calculate total
      const deliveryFee = Number(dto.delivery_Fee);
      const totalAmount = subtotal + deliveryFee;

      console.log('this is create order:', totalAmount);

      // 6. Insert order
      // 5. Insert order (with user_id, status and RETURNING)

      const orderResult = await client.query<OrderRow>(
        `
        UPDATE new_order
        SET
          delivery_location_id = $1,
          state_id = $2,
          payment_method = $3,
          delivery_address = $4,
          subtotal = $5,
          delivery_fee = $6,
          total_amount = $7,
          delivery_type = $8,
          updated_at = NOW()
        WHERE user_id = $9
          AND payment_status = 'unpaid'
        RETURNING *
  `,
        [
          dto.location_Id,
          dto.state_Id,
          dto.paymentMethod,
          dto.delievery_Address,
          subtotal,
          deliveryFee,
          totalAmount,
          dto.delivery_Label,
          userId,
        ],
      );

      if (orderResult.rowCount === 0) {
        throw new NotFoundException('No unpaid order found for this user');
      }

      const order = orderResult.rows[0];
      if (!order)
        throw new InternalServerErrorException('Failed to create order');

      await client.query(
        `
        UPDATE new_deliveries
        SET
          delivery_location = $1,
          delivery_type     = $2,
          delivery_fee      = $3,
          updated_at        = NOW()
        WHERE order_number = $4
        `,
        [
          dto.delievery_Address,
          dto.delivery_Label,
          deliveryFee,
          order.order_number,
        ],
      );

      await client.query('COMMIT');

      return { message: 'Order created successfully', order };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  // Initialize payment
  async initTransaction(userId: string) {
    const client = await this.db.connect();

    let transactionStarted = false;

    try {
      // 1. Start database transaction
      await client.query('BEGIN');
      transactionStarted = true;

      // 2. Find and lock the customer's pending, unpaid order
      const orderResult = await client.query<orderItems>(
        `
          SELECT
            id,
            order_number,
            customer_name,
            customer_email,
            total_amount
          FROM new_order
          WHERE user_id = $1
            AND status = 'pending'
            AND payment_status = 'unpaid'
          ORDER BY created_at DESC
          LIMIT 1
          FOR UPDATE
      `,
        [userId],
      );

      if (orderResult.rows.length === 0) {
        throw new NotFoundException('No pending unpaid order found');
      }

      const order = orderResult.rows[0];

      // 3. Validate order amount
      const amountInNaira = Number(order.total_amount);

      if (!Number.isFinite(amountInNaira) || amountInNaira <= 0) {
        throw new ConflictException('Invalid order amount');
      }

      // 4. Check for an existing active payment attempt
      const paymentResult = await client.query<PaymentItems>(
        `
      SELECT
        id,
        order_number,
        payment_reference,
        amount,
        currency,
        status,
        authorization_url,
        created_at
      FROM new_payments
      WHERE order_number = $1
        AND status IN ('initializing', 'pending', 'unknown')
      ORDER BY created_at DESC
      LIMIT 1
      FOR UPDATE
      `,
        [order.order_number],
      );

      let existing: PaymentItems | undefined = paymentResult.rows[0];
      // The order total changed since this attempt was created: retire the old one
      if (existing && Number(existing.amount) !== amountInNaira) {
        await client.query(
          `UPDATE new_payments SET status = 'failed', updated_at = NOW() WHERE id = $1`,
          [existing.id],
        );
        existing = undefined;
      }

      let payment: PaymentItems;
      let isNewPayment = false;

      if (existing) {
        payment = existing;
      } else {
        const reference = `AMG-${randomUUID()}`;

        const insertResult = await client.query<PaymentItems>(
          `
          INSERT INTO new_payments (
            order_number, payment_reference, payment_gateway, amount, currency, status
          )
          VALUES ($1, $2, 'paystack', $3, 'NGN', 'initializing')
          RETURNING *
    `,
          [order.order_number, reference, amountInNaira],
        );

        if (insertResult.rows.length === 0) {
          throw new InternalServerErrorException(
            'Failed to create payment record',
          );
        }

        payment = insertResult.rows[0];
        isNewPayment = true;
      }

      await client.query('COMMIT');
      transactionStarted = false;

      // 7. Reuse an existing authorization URL
      if (payment.status === 'pending' && payment.authorization_url) {
        return {
          status: 'pending',
          authorization_url: payment.authorization_url,
          reference: payment.payment_reference,
        };
      }

      // 8. Existing uncertain attempt: don't create another one
      if (!isNewPayment) {
        return {
          status: 'processing',
          message: 'Your previous payment attempt is being processed',
          reference: payment.payment_reference,
        };
      }

      // 9. Initialize the new payment with Paystack
      return await this.sendInitializationRequest(
        client,
        order,
        payment,
        userId,
      );
    } catch (error) {
      console.error('Payment initialization error:', error);

      if (transactionStarted) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          console.error('Payment rollback failed:', rollbackError);
        }
      }

      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException('Could not initialize payment');
    } finally {
      client.release();
    }
  }

  private async sendInitializationRequest(
    client: PoolClient,
    order: orderItems,
    payment: PaymentItems,
    userId: string,
  ) {
    const amountInKobo = Math.round(Number(payment.amount) * 100);

    try {
      const response = await fetch(
        `${this.paystackUrl}/transaction/initialize`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: order.customer_email,
            amount: amountInKobo,
            currency: 'NGN',
            reference: payment.payment_reference,
            callback_url: this.callbackUrl,
            metadata: {
              order_number: order.order_number,
              user_id: userId,
            },
          }),
          signal: AbortSignal.timeout(20000),
        },
      );

      const result = (await response.json()) as PaystackResponseProps;

      console.log('paystack initialize response:', result);

      // A server/network-side Paystack error can be ambiguous.
      if (response.status >= 500) {
        await this.updatePaymentStatus(client, payment.id, 'unknown', result);

        return {
          status: 'processing',
          message: 'We are checking your payment status',
          reference: payment.payment_reference,
        };
      }

      // A definite rejection from Paystack.
      if (!response.ok || !result.status) {
        await this.markPaymentFailed(client, payment.id, result);

        throw new ConflictException(
          result.message || 'Paystack could not initialize payment',
        );
      }

      const authorizationUrl = result.data?.authorization_url;

      if (!authorizationUrl) {
        await this.updatePaymentStatus(client, payment.id, 'unknown', result);

        return {
          status: 'processing',
          message: 'We are checking your payment status',
          reference: payment.payment_reference,
        };
      }

      // Save Paystack's response and authorization URL.
      await client.query(
        `
        UPDATE new_payments
        SET
          status = 'pending',
          authorization_url = $1,
          gateway_response = $2::jsonb,
          updated_at = NOW()
        WHERE id = $3
        `,
        [authorizationUrl, JSON.stringify(result), payment.id],
      );

      return {
        status: 'pending',
        authorization_url: authorizationUrl,
        reference: payment.payment_reference,
      };
    } catch (error) {
      // Network errors and timeouts can leave the result uncertain.
      if (error instanceof ConflictException) {
        throw error;
      }

      await this.updatePaymentStatus(client, payment.id, 'unknown', {
        message: error.message,
      });

      return {
        status: 'processing',
        message: 'We are checking your payment status',
        reference: payment.payment_reference,
      };
    }
  }

  async verifyPayment(reference: string, userId: string) {
    const client = await this.db.connect();

    try {
      // 1. Find the payment and confirm it belongs to this user.
      const paymentResult = await client.query<PaymentItems>(
        `
                   SELECT
              np.id,
              np.order_number,
              np.payment_reference,
              np.amount,
              np.currency,
              np.status,

              no.id AS order_id,
              no.customer_name,
              no.customer_email,
              no.customer_phone,
              no.total_amount,
              no.delivery_address,
              no.delivery_location_id AS delivery_location,
              no.delivery_type AS delivery_method

          FROM new_payments np
          JOIN new_order no
              ON no.order_number = np.order_number

          WHERE np.payment_reference = $1
          AND no.user_id = $2;

                                `,
        [reference, userId],
      );

      if (paymentResult.rows.length === 0) {
        throw new NotFoundException('Payment not found');
      }

      const payment = paymentResult.rows[0];

      // 2. If already successful, don't process it again.
      if (payment.status === 'success') {
        return {
          status: 'success',
          message: 'Payment already verified',
          reference,
        };
      }

      const itemsResult = await client.query<OrderItem>(
        `
          SELECT
            product_name,
            quantity,
            unit_price
          FROM new_order_items
          WHERE order_id = $1
          ORDER BY id ASC
  `,
        [payment.order_id],
      );

      // 3. Verify directly with Paystack.
      const response = await fetch(
        `${this.paystackUrl}/transaction/verify/${encodeURIComponent(reference)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(20000),
        },
      );

      const result = (await response.json()) as PaystackVerifyResponse;

      if (!response.ok || !result.status || !result.data) {
        throw new InternalServerErrorException(
          'Could not verify payment with Paystack',
        );
      }

      const transaction = result.data;

      if (transaction.status === 'success') {
        const firstTime = await this.markPaymentSuccessful(
          client,
          payment,
          transaction,
        );
        //send email to customer
        if (firstTime) {
          try {
            await this.emailService.orderConfirmationEmail(
              payment.customer_email,
              payment.customer_name,
              payment.order_number,
              Number(payment.total_amount),
              reference,
              `${process.env.FRONTEND_URL}/account/orders/${payment.order_number}`,
            );
          } catch (error) {
            console.error('Order confirmation email failed:', error);
          }
        }

        try {
          const orderItems = itemsResult.rows;

          await this.emailService.logisticsOrderEmail(
            payment.order_number,
            payment.customer_name,
            payment.customer_phone,
            payment.customer_email,
            payment.delivery_address,
            payment.delivery_location,
            payment.delivery_method,
            Number(payment.total_amount),
            orderItems,
          );
        } catch (error) {
          console.error('Logistics notification email failed:', error);
        }

        return {
          status: 'success',
          message: 'Payment verified successfully',
          reference,
        };
      }

      if (
        ['failed', 'abandoned', 'reversed', 'false'].includes(
          transaction.status,
        )
      ) {
        await this.markPaymentFailed(client, payment.id, transaction);

        //send failed order
        try {
          await this.emailService.failedOrderEmail(
            payment.customer_email,
            payment.customer_name,
            payment.order_number,
            reference,
            Number(payment.total_amount),
            transaction.status,
            `${process.env.FRONTEND_URL}/account/orders/${payment.order_number}`,
          );
        } catch (error) {
          console.error('Failed order notification email:', error);
        }

        return {
          status: 'failed',
          message: 'Payment was unsuccessful',
          reference,
        };
      }

      await this.updatePaymentStatus(
        client,
        payment.id,
        'unknown',
        transaction,
      );

      try {
        await this.emailService.pendingOrderEmail(
          payment.customer_email,
          payment.customer_name,
          payment.order_number,
          reference,
          Number(payment.total_amount),
          `${process.env.FRONTEND_URL}/account/orders/${payment.order_number}`,
        );
      } catch (error) {
        console.error('Pending order notification email:', error);
      }

      return {
        status: 'processing',
        message: 'Payment is still being processed',
        reference,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;

      console.error('Payment verification error:', error);

      throw new InternalServerErrorException('Could not verify payment');
    } finally {
      client.release();
    }
  }

  private async markPaymentSuccessful(
    client: PoolClient,
    payment: PaymentItems,
    transaction: PaystackTransaction,
  ): Promise<boolean> {
    const expectedAmount = Math.round(Number(payment.amount) * 100);

    if (
      transaction.reference !== payment.payment_reference ||
      Number(transaction.amount) !== expectedAmount ||
      transaction.currency !== 'NGN' ||
      transaction.status !== 'success'
    ) {
      console.error('PAYMENT MISMATCH - needs manual review', {
        reference: payment.payment_reference,
        expectedAmount,
        paystackAmount: transaction.amount,
      });
      throw new ConflictException(
        'Payment verification details do not match the order',
      );
    }

    await client.query('BEGIN');

    try {
      const updated = await client.query(
        `UPDATE new_payments
          SET status = 'success', gateway_response = $1::jsonb, updated_at = NOW()
          WHERE id = $2 AND status <> 'success'
          RETURNING id`,
        [JSON.stringify(transaction), payment.id],
      );

      if (updated.rowCount === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      await client.query(
        `UPDATE new_order
        SET payment_status = 'paid', status = 'completed', updated_at= NOW(),completed_at = NOW()
        WHERE order_number = $1`,
        [payment.order_number],
      );

      await client.query(
        `
          UPDATE new_cart
          SET
            cart_status = 'converted',
            updated_at = NOW()
          WHERE user_id = (
          SELECT user_id::uuid
            FROM new_order
            WHERE order_number = $1
          )
          AND cart_status = 'active'
          `,
        [payment.order_number],
      );

      await client.query(
        `
         UPDATE new_order_items oi
           SET
          item_status = 'completed',
          completed_at = NOW()
            FROM new_order o
            JOIN new_payments p
          ON p.order_number = o.order_number
          WHERE
              p.id = $1
          ND oi.order_id = o.id;
          `,
        [payment.order_number],
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }

  private async markPaymentFailed(
    client: PoolClient,
    paymentId: number,
    gatewayResponse: any,
  ) {
    await client.query(
      `
      UPDATE new_payments
      SET
        status = 'failed',
        gateway_response = $1::jsonb,
        updated_at = NOW()
      WHERE id = $2
      `,
      [JSON.stringify(gatewayResponse), paymentId],
    );
  }

  private async updatePaymentStatus(
    client: PoolClient,
    paymentId: number,
    status: string,
    gatewayResponse: any,
  ) {
    await client.query(
      `
      UPDATE new_payments
      SET
        status = $1,
        gateway_response = $2::jsonb,
        updated_at = NOW()
      WHERE id = $3
      `,
      [status, JSON.stringify(gatewayResponse), paymentId],
    );
  }

  async displayOrderDetails(userId: string, reference: string) {
    console.log('reaching fetch order:', reference);
    try {
      const result = await this.db.query<DisplayOrderProps>(
        `
      SELECT
        np.payment_reference,
        np.order_number,
        np.amount,
        np.status AS payment_status,
        no.subtotal,
        no.total_amount,
        no.updated_at
      FROM new_payments np
      JOIN new_order no
        ON no.order_number = np.order_number
      WHERE np.payment_reference = $1
        AND no.user_id = $2
      `,
        [reference, userId],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Order not found');
      }

      return result.rows[0];
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      console.error('Display order details error:', error);

      throw new InternalServerErrorException(
        'Could not retrieve order details',
      );
    }
  }
}
