/**
 * Google Calendar Integration
 * 
 * Required Setup:
 * 1. Create Google Cloud Project: https://console.cloud.google.com/
 * 2. Enable Google Calendar API
 * 3. Create OAuth 2.0 credentials (Web application)
 * 4. Add authorized redirect URIs: https://yourdomain.com/api/auth/google/callback
 * 5. Add environment variables:
 *    - GOOGLE_CLIENT_ID
 *    - GOOGLE_CLIENT_SECRET
 * 
 * Required NPM packages:
 * npm install googleapis google-auth-library
 */

import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

interface GoogleCalendarConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
  }>;
}

export class GoogleCalendarIntegration {
  private oauth2Client: OAuth2Client;
  private calendar: any;

  constructor(config: GoogleCalendarConfig) {
    this.oauth2Client = new google.auth.OAuth2(
      config.clientId,
      config.clientSecret,
      config.redirectUri
    );

    this.calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
  }

  /**
   * Get authorization URL for OAuth flow
   */
  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokens(code: string) {
    const { tokens } = await this.oauth2Client.getAccessToken(code);
    this.oauth2Client.setCredentials(tokens);
    return tokens;
  }

  /**
   * Set stored tokens
   */
  setTokens(tokens: any) {
    this.oauth2Client.setCredentials(tokens);
  }

  /**
   * Create a calendar event
   */
  async createEvent(event: CalendarEvent, calendarId: string = 'primary') {
    try {
      const response = await this.calendar.events.insert({
        calendarId,
        resource: event,
        sendUpdates: 'all'
      });
      return response.data;
    } catch (error) {
      console.error('Error creating Google Calendar event:', error);
      throw error;
    }
  }

  /**
   * Update a calendar event
   */
  async updateEvent(eventId: string, event: Partial<CalendarEvent>, calendarId: string = 'primary') {
    try {
      const response = await this.calendar.events.update({
        calendarId,
        eventId,
        resource: event,
        sendUpdates: 'all'
      });
      return response.data;
    } catch (error) {
      console.error('Error updating Google Calendar event:', error);
      throw error;
    }
  }

  /**
   * Delete a calendar event
   */
  async deleteEvent(eventId: string, calendarId: string = 'primary') {
    try {
      await this.calendar.events.delete({
        calendarId,
        eventId,
        sendUpdates: 'all'
      });
    } catch (error) {
      console.error('Error deleting Google Calendar event:', error);
      throw error;
    }
  }

  /**
   * Get user's calendar list
   */
  async getCalendars() {
    try {
      const response = await this.calendar.calendarList.list();
      return response.data.items;
    } catch (error) {
      console.error('Error fetching calendars:', error);
      throw error;
    }
  }

  /**
   * Check if tokens are still valid
   */
  async validateTokens(): Promise<boolean> {
    try {
      await this.calendar.calendarList.list();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Refresh access token
   */
  async refreshTokens() {
    try {
      const { credentials } = await this.oauth2Client.refreshAccessToken();
      this.oauth2Client.setCredentials(credentials);
      return credentials;
    } catch (error) {
      console.error('Error refreshing Google tokens:', error);
      throw error;
    }
  }
}

/**
 * Helper function to create Google Calendar integration instance
 */
export function createGoogleCalendarIntegration(): GoogleCalendarIntegration {
  const config: GoogleCalendarConfig = {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
  };

  if (!config.clientId || !config.clientSecret) {
    throw new Error('Google Calendar credentials not configured');
  }

  return new GoogleCalendarIntegration(config);
}