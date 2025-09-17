/**
 * QuickBooks Integration (Intuit QuickBooks API)
 * 
 * Required Setup:
 * 1. Create Intuit Developer account: https://developer.intuit.com/
 * 2. Create an app and get keys
 * 3. Add redirect URI: https://yourdomain.com/api/auth/quickbooks/callback
 * 4. Add environment variables:
 *    - QUICKBOOKS_CLIENT_ID
 *    - QUICKBOOKS_CLIENT_SECRET
 *    - QUICKBOOKS_ENVIRONMENT (sandbox or production)
 * 
 * Required NPM packages:
 * npm install node-quickbooks oauth
 */

import axios from 'axios';
import { createHmac } from 'crypto';

interface QuickBooksConfig {
  clientId: string;
  clientSecret: string;
  environment: 'sandbox' | 'production';
  redirectUri: string;
}

interface CustomerData {
  name: string;
  email?: string;
  phone?: string;
  address?: {
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

interface InvoiceData {
  customerId: string;
  lineItems: Array<{
    description: string;
    amount: number;
    quantity?: number;
    itemRef?: string;
  }>;
  dueDate?: string;
  memo?: string;
}

interface PaymentData {
  customerId: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  memo?: string;
}

export class QuickBooksIntegration {
  private config: QuickBooksConfig;
  private accessToken?: string;
  private refreshToken?: string;
  private realmId?: string;

  constructor(config: QuickBooksConfig) {
    this.config = config;
  }

  /**
   * Get authorization URL for OAuth flow
   */
  getAuthUrl(state: string): string {
    const baseUrl = this.config.environment === 'production' 
      ? 'https://appcenter.intuit.com/connect/oauth2'
      : 'https://appcenter.intuit.com/connect/oauth2';

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      scope: 'com.intuit.quickbooks.accounting',
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      access_type: 'offline',
      state: state,
    });

    return `${baseUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokens(code: string, realmId: string): Promise<any> {
    try {
      const tokenUrl = this.config.environment === 'production'
        ? 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer'
        : 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer';

      const auth = Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64');

      const response = await axios.post(
        tokenUrl,
        new URLSearchParams({
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: this.config.redirectUri,
        }),
        {
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      this.accessToken = response.data.access_token;
      this.refreshToken = response.data.refresh_token;
      this.realmId = realmId;

      return response.data;
    } catch (error) {
      console.error('Error getting QuickBooks tokens:', error);
      throw error;
    }
  }

  /**
   * Set tokens
   */
  setTokens(accessToken: string, refreshToken: string, realmId: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.realmId = realmId;
  }

  /**
   * Make authenticated API request
   */
  private async makeApiRequest(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', data?: any) {
    if (!this.accessToken || !this.realmId) {
      throw new Error('QuickBooks not authenticated');
    }

    const baseUrl = this.config.environment === 'production'
      ? `https://quickbooks-api.intuit.com/v3/company/${this.realmId}`
      : `https://sandbox-quickbooks-api.intuit.com/v3/company/${this.realmId}`;

    try {
      const response = await axios({
        method,
        url: `${baseUrl}${endpoint}`,
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        data,
      });

      return response.data;
    } catch (error) {
      console.error('QuickBooks API error:', error);
      throw error;
    }
  }

  /**
   * Create a customer
   */
  async createCustomer(customerData: CustomerData): Promise<any> {
    try {
      const customer = {
        Name: customerData.name,
        PrimaryEmailAddr: customerData.email ? { Address: customerData.email } : undefined,
        PrimaryPhone: customerData.phone ? { FreeFormNumber: customerData.phone } : undefined,
        BillAddr: customerData.address ? {
          Line1: customerData.address.line1,
          City: customerData.address.city,
          CountrySubDivisionCode: customerData.address.state,
          PostalCode: customerData.address.postalCode,
          Country: customerData.address.country,
        } : undefined,
      };

      return await this.makeApiRequest('/customer', 'POST', { Customer: customer });
    } catch (error) {
      console.error('Error creating QuickBooks customer:', error);
      throw error;
    }
  }

  /**
   * Get customers
   */
  async getCustomers(): Promise<any> {
    try {
      return await this.makeApiRequest("/query?query=SELECT * FROM Customer");
    } catch (error) {
      console.error('Error fetching QuickBooks customers:', error);
      throw error;
    }
  }

  /**
   * Create an invoice
   */
  async createInvoice(invoiceData: InvoiceData): Promise<any> {
    try {
      const lines = invoiceData.lineItems.map((item, index) => ({
        Id: index + 1,
        Amount: item.amount,
        DetailType: 'SalesItemLineDetail',
        SalesItemLineDetail: {
          ItemRef: {
            value: item.itemRef || '1', // Default item
            name: item.description,
          },
          Qty: item.quantity || 1,
        },
      }));

      const invoice = {
        CustomerRef: {
          value: invoiceData.customerId,
        },
        Line: lines,
        DueDate: invoiceData.dueDate,
        PrivateNote: invoiceData.memo,
      };

      return await this.makeApiRequest('/invoice', 'POST', { Invoice: invoice });
    } catch (error) {
      console.error('Error creating QuickBooks invoice:', error);
      throw error;
    }
  }

  /**
   * Record a payment
   */
  async recordPayment(paymentData: PaymentData): Promise<any> {
    try {
      const payment = {
        CustomerRef: {
          value: paymentData.customerId,
        },
        TotalAmt: paymentData.amount,
        PaymentMethodRef: {
          value: '1', // Cash - you may want to create proper payment methods
        },
        PrivateNote: paymentData.memo,
        PaymentRefNum: paymentData.reference,
      };

      return await this.makeApiRequest('/payment', 'POST', { Payment: payment });
    } catch (error) {
      console.error('Error recording QuickBooks payment:', error);
      throw error;
    }
  }

  /**
   * Get company information
   */
  async getCompanyInfo(): Promise<any> {
    try {
      return await this.makeApiRequest('/companyinfo/1');
    } catch (error) {
      console.error('Error fetching company info:', error);
      throw error;
    }
  }

  /**
   * Get items (products/services)
   */
  async getItems(): Promise<any> {
    try {
      return await this.makeApiRequest("/query?query=SELECT * FROM Item");
    } catch (error) {
      console.error('Error fetching QuickBooks items:', error);
      throw error;
    }
  }

  /**
   * Create an item (product/service)
   */
  async createItem(itemData: {
    name: string;
    description?: string;
    unitPrice?: number;
    type: 'Service' | 'Inventory' | 'NonInventory';
  }): Promise<any> {
    try {
      const item = {
        Name: itemData.name,
        Description: itemData.description,
        Type: itemData.type,
        UnitPrice: itemData.unitPrice,
        IncomeAccountRef: {
          value: '79', // Default income account
        },
      };

      return await this.makeApiRequest('/item', 'POST', { Item: item });
    } catch (error) {
      console.error('Error creating QuickBooks item:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshTokens(): Promise<any> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const tokenUrl = 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer';
      const auth = Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64');

      const response = await axios.post(
        tokenUrl,
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: this.refreshToken,
        }),
        {
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      this.accessToken = response.data.access_token;
      this.refreshToken = response.data.refresh_token;

      return response.data;
    } catch (error) {
      console.error('Error refreshing QuickBooks tokens:', error);
      throw error;
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string, webhookToken: string): boolean {
    try {
      const expectedSignature = createHmac('sha256', webhookToken)
        .update(payload)
        .digest('base64');

      return signature === expectedSignature;
    } catch (error) {
      console.error('Error verifying QuickBooks webhook signature:', error);
      return false;
    }
  }
}

/**
 * Helper function to create QuickBooks integration instance
 */
export function createQuickBooksIntegration(): QuickBooksIntegration {
  const config: QuickBooksConfig = {
    clientId: process.env.QUICKBOOKS_CLIENT_ID!,
    clientSecret: process.env.QUICKBOOKS_CLIENT_SECRET!,
    environment: (process.env.QUICKBOOKS_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox',
    redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/quickbooks/callback`,
  };

  if (!config.clientId || !config.clientSecret) {
    throw new Error('QuickBooks credentials not configured');
  }

  return new QuickBooksIntegration(config);
}