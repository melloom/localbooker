/**
 * Outlook Calendar Integration (Microsoft Graph API)
 * 
 * Required Setup:
 * 1. Create Azure App Registration: https://portal.azure.com/
 * 2. Add Microsoft Graph permissions: Calendars.ReadWrite, User.Read
 * 3. Add redirect URI: https://yourdomain.com/api/auth/outlook/callback
 * 4. Add environment variables:
 *    - OUTLOOK_CLIENT_ID (Application ID)
 *    - OUTLOOK_CLIENT_SECRET
 *    - OUTLOOK_TENANT_ID (optional, use 'common' for multi-tenant)
 * 
 * Required NPM packages:
 * npm install @azure/msal-node axios
 */

import { ConfidentialClientApplication, AuthenticationResult } from '@azure/msal-node';
import axios from 'axios';

interface OutlookConfig {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  redirectUri: string;
}

interface OutlookEvent {
  id?: string;
  subject: string;
  body?: {
    contentType: 'HTML' | 'Text';
    content: string;
  };
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    emailAddress: {
      address: string;
      name?: string;
    };
  }>;
  location?: {
    displayName: string;
  };
}

export class OutlookCalendarIntegration {
  private msalClient: ConfidentialClientApplication;
  private accessToken?: string;

  constructor(config: OutlookConfig) {
    this.msalClient = new ConfidentialClientApplication({
      auth: {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        authority: `https://login.microsoftonline.com/${config.tenantId}`
      }
    });
  }

  /**
   * Get authorization URL for OAuth flow
   */
  getAuthUrl(): string {
    const scopes = ['https://graph.microsoft.com/Calendars.ReadWrite', 'https://graph.microsoft.com/User.Read'];
    
    return this.msalClient.getAuthCodeUrl({
      scopes,
      redirectUri: process.env.NEXT_PUBLIC_APP_URL + '/api/auth/outlook/callback',
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokens(code: string): Promise<AuthenticationResult> {
    try {
      const tokenRequest = {
        code,
        scopes: ['https://graph.microsoft.com/Calendars.ReadWrite'],
        redirectUri: process.env.NEXT_PUBLIC_APP_URL + '/api/auth/outlook/callback',
      };

      const response = await this.msalClient.acquireTokenByCode(tokenRequest);
      this.accessToken = response.accessToken;
      return response;
    } catch (error) {
      console.error('Error getting Outlook tokens:', error);
      throw error;
    }
  }

  /**
   * Set access token
   */
  setAccessToken(token: string) {
    this.accessToken = token;
  }

  /**
   * Make authenticated request to Microsoft Graph
   */
  private async makeGraphRequest(endpoint: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET', data?: any) {
    if (!this.accessToken) {
      throw new Error('No access token available');
    }

    try {
      const response = await axios({
        method,
        url: `https://graph.microsoft.com/v1.0${endpoint}`,
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        data
      });
      return response.data;
    } catch (error) {
      console.error('Microsoft Graph API error:', error);
      throw error;
    }
  }

  /**
   * Create a calendar event
   */
  async createEvent(event: OutlookEvent) {
    try {
      return await this.makeGraphRequest('/me/events', 'POST', event);
    } catch (error) {
      console.error('Error creating Outlook event:', error);
      throw error;
    }
  }

  /**
   * Update a calendar event
   */
  async updateEvent(eventId: string, event: Partial<OutlookEvent>) {
    try {
      return await this.makeGraphRequest(`/me/events/${eventId}`, 'PATCH', event);
    } catch (error) {
      console.error('Error updating Outlook event:', error);
      throw error;
    }
  }

  /**
   * Delete a calendar event
   */
  async deleteEvent(eventId: string) {
    try {
      await this.makeGraphRequest(`/me/events/${eventId}`, 'DELETE');
    } catch (error) {
      console.error('Error deleting Outlook event:', error);
      throw error;
    }
  }

  /**
   * Get user's calendars
   */
  async getCalendars() {
    try {
      const response = await this.makeGraphRequest('/me/calendars');
      return response.value;
    } catch (error) {
      console.error('Error fetching Outlook calendars:', error);
      throw error;
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile() {
    try {
      return await this.makeGraphRequest('/me');
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshTokens(refreshToken: string) {
    try {
      const tokenRequest = {
        refreshToken,
        scopes: ['https://graph.microsoft.com/Calendars.ReadWrite'],
      };

      const response = await this.msalClient.acquireTokenByRefreshToken(tokenRequest);
      this.accessToken = response.accessToken;
      return response;
    } catch (error) {
      console.error('Error refreshing Outlook tokens:', error);
      throw error;
    }
  }
}

/**
 * Helper function to create Outlook Calendar integration instance
 */
export function createOutlookCalendarIntegration(): OutlookCalendarIntegration {
  const config: OutlookConfig = {
    clientId: process.env.OUTLOOK_CLIENT_ID!,
    clientSecret: process.env.OUTLOOK_CLIENT_SECRET!,
    tenantId: process.env.OUTLOOK_TENANT_ID || 'common',
    redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/outlook/callback`
  };

  if (!config.clientId || !config.clientSecret) {
    throw new Error('Outlook Calendar credentials not configured');
  }

  return new OutlookCalendarIntegration(config);
}