/**
 * Stripe Payment Integration
 * 
 * Required Setup:
 * 1. Create Stripe account: https://stripe.com/
 * 2. Get API keys from Dashboard
 * 3. Set up webhooks endpoint: https://yourdomain.com/api/webhooks/stripe
 * 4. Add environment variables:
 *    - STRIPE_PUBLISHABLE_KEY (for frontend)
 *    - STRIPE_SECRET_KEY (for backend)
 *    - STRIPE_WEBHOOK_SECRET (for webhook verification)
 * 
 * Required NPM packages:
 * npm install stripe @stripe/stripe-js
 */

import Stripe from 'stripe';

interface StripeConfig {
  secretKey: string;
  publishableKey: string;
  webhookSecret?: string;
}

interface PaymentIntentData {
  amount: number; // in cents
  currency: string;
  customerId?: string;
  metadata?: Record<string, string>;
  description?: string;
  receiptEmail?: string;
}

interface CustomerData {
  email: string;
  name?: string;
  phone?: string;
  metadata?: Record<string, string>;
}

export class StripeIntegration {
  private stripe: Stripe;
  private webhookSecret?: string;

  constructor(config: StripeConfig) {
    this.stripe = new Stripe(config.secretKey, {
      apiVersion: '2023-10-16',
    });
    this.webhookSecret = config.webhookSecret;
  }

  /**
   * Create a payment intent
   */
  async createPaymentIntent(data: PaymentIntentData): Promise<Stripe.PaymentIntent> {
    try {
      return await this.stripe.paymentIntents.create({
        amount: data.amount,
        currency: data.currency,
        customer: data.customerId,
        metadata: data.metadata,
        description: data.description,
        receipt_email: data.receiptEmail,
        automatic_payment_methods: {
          enabled: true,
        },
      });
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Create a customer
   */
  async createCustomer(data: CustomerData): Promise<Stripe.Customer> {
    try {
      return await this.stripe.customers.create({
        email: data.email,
        name: data.name,
        phone: data.phone,
        metadata: data.metadata,
      });
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  }

  /**
   * Get or create customer by email
   */
  async getOrCreateCustomer(email: string, data?: Partial<CustomerData>): Promise<Stripe.Customer> {
    try {
      // First, try to find existing customer
      const existingCustomers = await this.stripe.customers.list({
        email: email,
        limit: 1,
      });

      if (existingCustomers.data.length > 0) {
        return existingCustomers.data[0];
      }

      // Create new customer if not found
      return await this.createCustomer({
        email,
        ...data,
      });
    } catch (error) {
      console.error('Error getting or creating customer:', error);
      throw error;
    }
  }

  /**
   * Create a setup intent for saving payment methods
   */
  async createSetupIntent(customerId: string): Promise<Stripe.SetupIntent> {
    try {
      return await this.stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
      });
    } catch (error) {
      console.error('Error creating setup intent:', error);
      throw error;
    }
  }

  /**
   * Get customer's payment methods
   */
  async getPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]> {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });
      return paymentMethods.data;
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw error;
    }
  }

  /**
   * Create a subscription
   */
  async createSubscription(customerId: string, priceId: string, metadata?: Record<string, string>): Promise<Stripe.Subscription> {
    try {
      return await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        metadata,
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      return await this.stripe.subscriptions.cancel(subscriptionId);
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  }

  /**
   * Create a refund
   */
  async createRefund(paymentIntentId: string, amount?: number): Promise<Stripe.Refund> {
    try {
      return await this.stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount,
      });
    } catch (error) {
      console.error('Error creating refund:', error);
      throw error;
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): Stripe.Event {
    if (!this.webhookSecret) {
      throw new Error('Webhook secret not configured');
    }

    try {
      return this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
    } catch (error) {
      console.error('Error verifying webhook signature:', error);
      throw error;
    }
  }

  /**
   * Get payment intent
   */
  async getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      console.error('Error fetching payment intent:', error);
      throw error;
    }
  }

  /**
   * Update payment intent
   */
  async updatePaymentIntent(paymentIntentId: string, data: Partial<PaymentIntentData>): Promise<Stripe.PaymentIntent> {
    try {
      return await this.stripe.paymentIntents.update(paymentIntentId, {
        amount: data.amount,
        metadata: data.metadata,
        description: data.description,
        receipt_email: data.receiptEmail,
      });
    } catch (error) {
      console.error('Error updating payment intent:', error);
      throw error;
    }
  }
}

/**
 * Helper function to create Stripe integration instance
 */
export function createStripeIntegration(): StripeIntegration {
  const config: StripeConfig = {
    secretKey: process.env.STRIPE_SECRET_KEY!,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY!,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  };

  if (!config.secretKey || !config.publishableKey) {
    throw new Error('Stripe credentials not configured');
  }

  return new StripeIntegration(config);
}

/**
 * Get Stripe publishable key for frontend
 */
export function getStripePublishableKey(): string {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error('Stripe publishable key not configured');
  }
  return key;
}