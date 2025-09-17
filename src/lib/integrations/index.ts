/**
 * Client-Safe Integration Manager
 * 
 * This manager provides a safe interface for client components to interact with integrations
 * via API routes, without importing server-side libraries.
 */

export interface IntegrationStatus {
  name: string;
  connected: boolean;
  lastSync?: Date;
  error?: string;
  config?: any;
}

/**
 * Integration manager class - client-side safe
 */
export class IntegrationManager {
  /**
   * Initialize all integrations (client-side safe)
   */
  async initializeIntegrations(): Promise<IntegrationStatus[]> {
    // For now, return mock statuses since integrations should be called from API routes
    return [
      {
        name: 'Google Calendar',
        connected: false,
        error: 'Configure in environment variables',
      },
      {
        name: 'Outlook Calendar',
        connected: false,
        error: 'Configure in environment variables',
      },
      {
        name: 'Stripe',
        connected: false,
        error: 'Configure in environment variables',
      },
      {
        name: 'PayPal',
        connected: false,
        error: 'Configure in environment variables',
      },
      {
        name: 'QuickBooks',
        connected: false,
        error: 'Configure in environment variables',
      },
      {
        name: 'Mailchimp',
        connected: false,
        error: 'Configure in environment variables',
      },
    ];
  }

  /**
   * Test integration connection via API route
   */
  async testIntegration(name: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/integrations/test?name=${encodeURIComponent(name)}`);
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error(`Error testing ${name} integration:`, error);
      return false;
    }
  }

  /**
   * Sync data for a specific integration via API route
   */
  async syncIntegration(name: string, businessId: string): Promise<any> {
    try {
      const response = await fetch('/api/integrations/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, businessId }),
      });
      return await response.json();
    } catch (error) {
      console.error(`Error syncing ${name} integration:`, error);
      throw error;
    }
  }

  /**
   * Get integration configuration
   */
  getIntegrationConfig(name: string): any {
    // This would typically fetch from your database
    return {
      name,
      configured: false,
      setupUrl: this.getSetupUrl(name),
    };
  }

  /**
   * Get setup URL for integration
   */
  private getSetupUrl(name: string): string {
    switch (name) {
      case 'Google Calendar':
        return 'https://console.cloud.google.com/';
      case 'Outlook Calendar':
        return 'https://portal.azure.com/';
      case 'Stripe':
        return 'https://dashboard.stripe.com/';
      case 'PayPal':
        return 'https://developer.paypal.com/';
      case 'QuickBooks':
        return 'https://developer.intuit.com/';
      case 'Mailchimp':
        return 'https://mailchimp.com/';
      default:
        return '#';
    }
  }
}

/**
 * Create and export integration manager instance
 */
export const integrationManager = new IntegrationManager(); 