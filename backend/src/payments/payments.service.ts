import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Pool, PoolClient } from 'pg';
import { CreateOrderDto } from 'src/DTOs/payments/checkingOrders';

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
type StatusProps = 'initializing' | 'pending' | 'unknown';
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
  created_at: Date;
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

@Injectable()
export class PaymentService {
  private readonly secretKey = process.env.PAYSTACK_SECRET_KEY;
  private readonly callbackUrl = process.env.PAYSTACK_CALLBACK_URL;
  private readonly paystackUrl = 'https://api.paystack.co';

  constructor(@Inject('PG_POOL') private readonly db: Pool) {
    if (!this.secretKey) {
      throw new Error('PAYSTACK_SECRET_KEY is missing');
    }

    if (!this.callbackUrl) {
      throw new Error('PAYSTACK_CALLBACK_URL is missing');
    }
  }

  //fetch orderItems to be paid for
  async createOrder(userId: string, dto: CreateOrderDto) {
    const client = await this.db.connect();
    console.log('dto:', dto);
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
       LEFT JOIN new_products p ON p.legacy_product_id = ci.product_id
       WHERE ci.new_cart_id = $1`,
        [cart.id],
      );

      const items = itemsResult.rows;

      if (items.length === 0) {
        throw new BadRequestException('Your cart is empty');
      }

      // 3. Calculate subtotal
      const preSubtotal = items.reduce(
        (total, item) => total + Number(item.unit_price) * item.quantity,
        0,
      );

      const subtotal = preSubtotal * 1400;

      // 4. Calculate total
      const deliveryFee = Number(dto.delivery_Fee);
      const totalAmount = subtotal + deliveryFee;

      // 6. Insert order
      // 5. Insert order (with user_id, status, and RETURNING)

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

      // 6. Snapshot the line items (price at time of purchase)
      await client.query(
        `INSERT INTO new_order_items (order_id, product_id, product_name, quantity, unit_price)
       SELECT $1, ci.product_id, p.name, ci.quantity, p.price
       FROM new_cart_items ci
       JOIN new_products p ON p.legacy_product_id = ci.product_id
       WHERE ci.new_cart_id = $2`,
        [order.id, cart.id],
      );

      // 7. Close the cart
      await client.query(
        `UPDATE new_cart SET cart_status = 'converted' WHERE id = $1`,
        [cart.id],
      );

      await client.query('COMMIT');

      return { message: 'Order created successfully', order };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  //initialize payment
  async initializeTransaction(userId: string) {
    const client = await this.db.connect();

    let orderNumber: string | null = null;
    let lockAcquired = false;

    try {
      // Find the unpaid order.
      console.log('initializing payment');
      const initialOrder = await client.query<orderResultProps>(
        `
        SELECT
          id,
          order_number,
          customer_name,
          customer_email,
          total_amount
        FROM new_order
        WHERE user_id = $1
        AND payment_status = 'unpaid'
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [userId],
      );

      if (initialOrder.rows.length === 0) {
        throw new NotFoundException('No unpaid order found');
      }

      orderNumber = initialOrder.rows[0].order_number;

      // Serialize payment requests for this order.
      await client.query(
        `
        SELECT pg_advisory_lock(
          hashtextextended($1, 74123)
        )
        `,
        [orderNumber],
      );

      lockAcquired = true;

      await client.query('BEGIN');

      // Recheck the order after acquiring the lock.
      const orderResult = await client.query<orderItems>(
        `
        SELECT
          id,
          order_number,
          customer_name,
          customer_email,
          total_amount,
          payment_status
        FROM new_order
        WHERE order_number = $1
        AND user_id = $2
        FOR UPDATE
        `,
        [orderNumber, userId],
      );

      if (orderResult.rows.length === 0) {
        throw new NotFoundException('Order not found');
      }

      const order = orderResult.rows[0];

      if (order.payment_status !== 'unpaid') {
        throw new ConflictException('This order has already been paid');
      }

      const amountInNaira = Number(order.total_amount);

      if (!Number.isFinite(amountInNaira) || amountInNaira <= 0) {
        throw new ConflictException('Invalid order amount');
      }

      // check existing active payment attempt.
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
        `,
        [order.order_number],
      );

      let payment = paymentResult.rows[0];

      // If there is no existing payment, create one.
      if (!payment) {
        const reference = `AMG-${randomUUID()}`;

        const insertResult = await client.query<PaymentItems>(
          `
          INSERT INTO new_payments (
            order_number,
            payment_reference,
            payment_gateway,
            amount,
            currency,
            status
          )
          VALUES ($1, $2, 'paystack', $3, 'NGN', 'initializing')
          RETURNING *
          `,
          [order.order_number, reference, amountInNaira],
        );

        payment = insertResult.rows[0];
        console.log('New payment inserted:', payment);
      }

      await client.query('COMMIT');

      // Reuse an existing authorization URL.
      if (payment.status === 'pending' && payment.authorization_url) {
        return {
          status: 'pending',
          authorization_url: payment.authorization_url,
          reference: payment.payment_reference,
        };
      }

      // A recent initialization may still be running.
      const paymentAge = Date.now() - new Date(payment.created_at).getTime();

      if (payment.status === 'initializing' && paymentAge < 30000) {
        return {
          status: 'processing',
          message: 'Payment initialization is already processing',
          reference: payment.payment_reference,
        };
      }

      // For an uncertain or stale attempt, verify first.
      if (
        payment.status === 'unknown' ||
        payment.status === 'initializing' ||
        payment.status === 'pending'
      ) {
        const verification = await this.verifyWithPaystack(
          payment.payment_reference,
        );

        if (verification.kind === 'success') {
          await this.markPaymentSuccessful(client, payment, verification.data);

          return {
            status: 'success',
            message: 'Payment has already been completed',
            reference: payment.payment_reference,
          };
        }

        if (verification.kind === 'processing') {
          return {
            status: 'processing',
            message: 'Your payment is still being processed',
            reference: payment.payment_reference,
          };
        }

        if (verification.kind === 'failed') {
          await this.markPaymentFailed(client, payment.id, verification.data);

          throw new ConflictException(
            'The previous payment attempt failed. Please try again.',
          );
        }

        // If Paystack confirms the reference does not exist,
        // retry initialization using that same reference.
      }

      // Initialize with a new or previously verified reference.
      return await this.sendInitializationRequest(
        client,
        order,
        payment,
        userId,
      );
    } catch (error) {
      // Roll back only if a transaction is still open.
      try {
        await client.query('ROLLBACK');
      } catch {
        // No open transaction to roll back.
      }

      throw error;
    } finally {
      // Release the advisory lock.
      if (lockAcquired && orderNumber) {
        try {
          await client.query(
            `
            SELECT pg_advisory_unlock(
              hashtextextended($1, 74123)
            )
            `,
            [orderNumber],
          );
        } catch {
          // Releasing the connection also releases session locks.
        }
      }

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

      console.log('paystack initialize response', result);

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

  private async verifyWithPaystack(reference: string) {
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

    if (response.status === 404) {
      return {
        kind: 'not_found',
        data: result,
      };
    }

    if (!response.ok || !result.status) {
      throw new InternalServerErrorException(
        'Could not verify payment with Paystack',
      );
    }

    const transaction = result.data;

    if (!transaction) {
      throw new InternalServerErrorException(
        'Invalid Paystack verification response',
      );
    }

    if (transaction.status === 'success') {
      return {
        kind: 'success',
        data: transaction,
      };
    }

    if (['failed', 'abandoned', 'reversed'].includes(transaction.status)) {
      return {
        kind: 'failed',
        data: transaction,
      };
    }

    return {
      kind: 'processing',
      data: transaction,
    };
  }

  private async markPaymentSuccessful(
    client: PoolClient,
    payment: PaymentItems,
    transaction: any,
  ) {
    const expectedAmount = Math.round(Number(payment.amount) * 100);

    // Never trust a successful status alone.
    if (
      transaction.reference !== payment.payment_reference ||
      Number(transaction.amount) !== expectedAmount ||
      transaction.currency !== 'NGN' ||
      transaction.status !== 'success'
    ) {
      throw new ConflictException(
        'Payment verification details do not match the order',
      );
    }

    await client.query('BEGIN');

    try {
      await client.query(
        `
        UPDATE new_payments
        SET
          status = 'success',
          gateway_response = $1::jsonb,
          updated_at = NOW()
        WHERE id = $2
        `,
        [JSON.stringify(transaction), payment.id],
      );

      await client.query(
        `
        UPDATE new_order
        SET
          payment_status = 'paid',
          updated_at = NOW()
        WHERE order_number = $1
        `,
        [payment.order_number],
      );

      await client.query('COMMIT');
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
}
