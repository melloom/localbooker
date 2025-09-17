/**
 * PayPal Integration
 * 
 * Required Setup:
 * 1. Create PayPal Developer account: https://developer.paypal.com/
 * 2. Create an application to get Client ID and Secret
 * 3. Set up webhooks endpoint: https://yourdomain.com/api/webhooks/paypal
 * 4. Add environment variables:
 *    - PAYPAL_CLIENT_ID
 *    - PAYPAL_CLIENT_SECRET
 *    - PAYPAL_ENVIRONMENT (sandbox or live)
 *    - PAYPAL_WEBHOOK_ID (for webhook verification)
 * 
 * Required NPM packages:
 * npm install axios
 */

import axios from 'axios';

interface PayPalConfig {
  clientId: string;
  clientSecret: string;
  environment: 'sandbox' | 'live';
  webhookId?: string;
}

interface PaymentData {
  amount: {
    currency_code: string;
    value: string;
  };
  description?: string;
  custom_id?: string;
  invoice_id?: string;
  soft_descriptor?: string;
}

interface PayerData {
  email_address?: string;
  name?: {
    given_name: string;
    surname: string;
  };
  phone?: {
    phone_type: string;
    phone_number: {
      national_number: string;
    };
  };
  address?: {
    address_line_1: string;
    address_line_2?: string;
    admin_area_2: string; // city
    admin_area_1: string; // state
    postal_code: string;
    country_code: string;
  };
}

export class PayPalIntegration {
  private config: PayPalConfig;
  private accessToken?: string;
  private tokenExpiry?: Date;

  constructor(config: PayPalConfig) {
    this.config = config;
  }

  /**
   * Get base URL for API calls
   */
  private getBaseUrl(): string {
    return this.config.environment === 'live' 
      ? 'https://api.paypal.com'
      : 'https://api.sandbox.paypal.com';
  }

  /**
   * Get access token for API calls
   */
  private async getAccessToken(): Promise<string> {
    // Check if we have a valid token
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const auth = Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64');
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v1/oauth2/token`,
        'grant_type=client_credentials',
        {
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      this.accessToken = response.data.access_token;
      // Set expiry to 1 hour from now (minus 5 minutes buffer)
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in - 300) * 1000);

      return this.accessToken;
    } catch (error) {
      console.error('Error getting PayPal access token:', error);
      throw error;
    }
  }

  /**
   * Create an order
   */
  async createOrder(payment: PaymentData, payer?: PayerData): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      
      const orderData = {
        intent: 'CAPTURE',
        payer: payer ? {
          email_address: payer.email_address,
          name: payer.name,
          phone: payer.phone,
          address: payer.address,
        } : undefined,
        purchase_units: [{
          amount: payment.amount,
          description: payment.description,
          custom_id: payment.custom_id,
          invoice_id: payment.invoice_id,
          soft_descriptor: payment.soft_descriptor,
        }],
        application_context: {
          return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/paypal/success`,
          cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/paypal/cancel`,
          brand_name: 'Your Business Name',
          landing_page: 'BILLING',
          user_action: 'PAY_NOW',
        },
      };

      const response = await axios.post(
        `${this.getBaseUrl()}/v2/checkout/orders`,
        orderData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error creating PayPal order:', error);
      throw error;
    }
  }

  /**
   * Capture an order
   */
  async captureOrder(orderId: string): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v2/checkout/orders/${orderId}/capture`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error capturing PayPal order:', error);
      throw error;
    }
  }

  /**
   * Get order details
   */
  async getOrder(orderId: string): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.get(
        `${this.getBaseUrl()}/v2/checkout/orders/${orderId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error fetching PayPal order:', error);
      throw error;
    }
  }

  /**
   * Create a subscription plan
   */
  async createSubscriptionPlan(planData: {
    name: string;
    description: string;
    billing_cycles: Array<{
      frequency: {
        interval_unit: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';
        interval_count: number;
      };
      tenure_type: 'REGULAR' | 'TRIAL';
      sequence: number;
      total_cycles: number;
      pricing_scheme: {
        fixed_price: {
          currency_code: string;
          value: string;
        };
      };
    }>;
  }): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v1/billing/plans`,
        {
          product_id: await this.createProduct(),
          ...planData,
          payment_preferences: {
            auto_bill_outstanding: true,
            setup_fee_failure_action: 'CONTINUE',
            payment_failure_threshold: 3,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error creating PayPal subscription plan:', error);
      throw error;
    }
  }

  /**
   * Create a subscription
   */
  async createSubscription(planId: string, subscriberData?: {
    name: { given_name: string; surname: string };
    email_address: string;
  }): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v1/billing/subscriptions`,
        {
          plan_id: planId,
          subscriber: subscriberData,
          application_context: {
            brand_name: 'Your Business Name',
            locale: 'en-US',
            shipping_preference: 'NO_SHIPPING',
            user_action: 'SUBSCRIBE_NOW',
            payment_method: {
              payer_selected: 'PAYPAL',
              payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED',
            },
            return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/paypal/subscription/success`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/paypal/subscription/cancel`,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error creating PayPal subscription:', error);
      throw error;
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string, reason: string): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v1/billing/subscriptions/${subscriptionId}/cancel`,
        {
          reason: reason,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error canceling PayPal subscription:', error);
      throw error;
    }
  }

  /**
   * Verify webhook signature
   */
  async verifyWebhookSignature(
    webhookPayload: string,
    headers: Record<string, string>
  ): Promise<boolean> {
    if (!this.config.webhookId) {
      throw new Error('PayPal webhook ID not configured');
    }

    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v1/notifications/verify-webhook-signature`,
        {
          auth_algo: headers['paypal-auth-algo'],
          cert_id: headers['paypal-cert-id'],
          transmission_id: headers['paypal-transmission-id'],
          transmission_sig: headers['paypal-transmission-sig'],
          transmission_time: headers['paypal-transmission-time'],
          webhook_id: this.config.webhookId,
          webhook_event: JSON.parse(webhookPayload),
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.verification_status === 'SUCCESS';
    } catch (error) {
      console.error('Error verifying PayPal webhook:', error);
      return false;
    }
  }

  /**
   * Create a product (required for subscription plans)
   */
  private async createProduct(): Promise<string> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.getBaseUrl()}/v1/catalogs/products`,
        {
          name: 'Subscription Service',
          description: 'Subscription to business services',
          type: 'SERVICE',
          category: 'DIGITAL_MEDIA_BOOKS_MOVIES_MUSIC',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.id;
    } catch (error) {
      console.error('Error creating PayPal product:', error);
      throw error;
    }
  }

  /**
   * Test the connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const accessToken = await this.getAccessToken();
      return !!accessToken;
    } catch (error) {
      console.error('PayPal connection test failed:', error);
      return false;
    }
  }
}

/**
 * Helper function to create PayPal integration instance
 */
export function createPayPalIntegration(): PayPalIntegration {
  const config: PayPalConfig = {
    clientId: process.env.PAYPAL_CLIENT_ID!,
    clientSecret: process.env.PAYPAL_CLIENT_SECRET!,
    environment: (process.env.PAYPAL_ENVIRONMENT as 'sandbox' | 'live') || 'sandbox',
    webhookId: process.env.PAYPAL_WEBHOOK_ID,
  };

  if (!config.clientId || !config.clientSecret) {
    throw new Error('PayPal credentials not configured');
  }

  return new PayPalIntegration(config);
}