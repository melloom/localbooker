/**
 * Login Event Tracker Service
 * Tracks login events and triggers email notifications for security
 */

import { generateDeviceFingerprint } from '@/lib/utils/deviceFingerprint';

export interface LoginEvent {
  eventType: 'login_success' | 'login_failed' | 'login_new_device' | 'login_trusted_device' | 'logout' | 'password_change' | '2fa_enabled' | '2fa_disabled';
  businessId: string;
  ownerId: string;
  deviceFingerprint?: string;
  deviceInfo?: any;
  ipAddress?: string;
  userAgent?: string;
  locationInfo?: any;
  success: boolean;
  failureReason?: string;
  metadata?: any;
}

export interface LoginNotification {
  notificationType: 'new_device' | 'failed_login' | 'suspicious_activity' | 'trusted_device_login' | 'untrusted_device_login';
  businessId: string;
  ownerId: string;
  emailContent: any;
}

export class LoginEventTracker {
  private static instance: LoginEventTracker;

  static getInstance(): LoginEventTracker {
    if (!LoginEventTracker.instance) {
      LoginEventTracker.instance = new LoginEventTracker();
    }
    return LoginEventTracker.instance;
  }

  /**
   * Track a login event and potentially trigger notifications
   */
  async trackEvent(event: LoginEvent): Promise<void> {
    try {
      // Get client IP address
      const ipAddress = await this.getClientIP();
      
      // Get device information
      const deviceInfo = generateDeviceFingerprint();
      
      // Get location information from IP
      const locationInfo = await this.getLocationFromIP(ipAddress);
      
      // Prepare event data
      const eventData = {
        ...event,
        ipAddress: ipAddress || event.ipAddress,
        deviceInfo: deviceInfo,
        locationInfo: locationInfo,
        userAgent: navigator.userAgent || event.userAgent
      };

      // Log the event to database
      await this.logEventToDatabase(eventData);

      // Check if we should send notifications
      await this.checkAndSendNotifications(eventData);

    } catch (error) {
      console.error('Error tracking login event:', error);
      // Don't throw - we don't want login tracking to break the main flow
    }
  }

  /**
   * Track successful login
   */
  async trackSuccessfulLogin(businessId: string, ownerId: string, isNewDevice: boolean = false, isTrustedDevice: boolean = false): Promise<void> {
    const eventType = isNewDevice ? 'login_new_device' : 
                     isTrustedDevice ? 'login_trusted_device' : 'login_success';

    await this.trackEvent({
      eventType,
      businessId,
      ownerId,
      success: true,
      metadata: {
        isNewDevice,
        isTrustedDevice,
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Track failed login attempt
   */
  async trackFailedLogin(businessId: string, ownerId: string, failureReason: string): Promise<void> {
    await this.trackEvent({
      eventType: 'login_failed',
      businessId,
      ownerId,
      success: false,
      failureReason,
      metadata: {
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Track logout event
   */
  async trackLogout(businessId: string, ownerId: string): Promise<void> {
    await this.trackEvent({
      eventType: 'logout',
      businessId,
      ownerId,
      success: true,
      metadata: {
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Track 2FA events
   */
  async track2FAEvent(businessId: string, ownerId: string, enabled: boolean): Promise<void> {
    await this.trackEvent({
      eventType: enabled ? '2fa_enabled' : '2fa_disabled',
      businessId,
      ownerId,
      success: true,
      metadata: {
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Track password change
   */
  async trackPasswordChange(businessId: string, ownerId: string): Promise<void> {
    await this.trackEvent({
      eventType: 'password_change',
      businessId,
      ownerId,
      success: true,
      metadata: {
        timestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Get client IP address
   */
  private async getClientIP(): Promise<string | null> {
    try {
      const response = await fetch('/api/security/check-ip');
      const data = await response.json();
      return data.ip || null;
    } catch (error) {
      console.error('Error getting client IP:', error);
      return null;
    }
  }

  /**
   * Get location information from IP address
   */
  private async getLocationFromIP(ipAddress: string): Promise<any> {
    if (!ipAddress || ipAddress === 'unknown') {
      return {};
    }

    try {
      // Use a free IP geolocation service
      const response = await fetch(`https://ipapi.co/${ipAddress}/json/`);
      const data = await response.json();
      
      return {
        country: data.country_name,
        city: data.city,
        region: data.region,
        timezone: data.timezone,
        latitude: data.latitude,
        longitude: data.longitude
      };
    } catch (error) {
      console.error('Error getting location from IP:', error);
      return {};
    }
  }

  /**
   * Log event to database
   */
  private async logEventToDatabase(event: LoginEvent): Promise<void> {
    try {
      await fetch('/api/security/login-events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });
    } catch (error) {
      console.error('Error logging event to database:', error);
    }
  }

  /**
   * Check if notifications should be sent and send them
   */
  private async checkAndSendNotifications(event: LoginEvent): Promise<void> {
    try {
      // Check business notification settings
      const notificationSettings = await this.getBusinessNotificationSettings(event.businessId);
      
      if (!notificationSettings.enabled) {
        return;
      }

      let shouldNotify = false;
      let notificationType: string | null = null;

      // Determine notification type based on event
      switch (event.eventType) {
        case 'login_new_device':
          if (notificationSettings.newDeviceAlerts) {
            shouldNotify = true;
            notificationType = 'new_device';
          }
          break;

        case 'login_failed':
          if (notificationSettings.failedLoginAlerts) {
            shouldNotify = true;
            notificationType = 'failed_login';
          }
          break;

        case 'login_trusted_device':
          if (notificationSettings.trustedDeviceAlerts) {
            shouldNotify = true;
            notificationType = 'trusted_device_login';
          }
          break;

        default:
          break;
      }

      if (shouldNotify && notificationType) {
        await this.sendLoginNotification({
          notificationType: notificationType as any,
          businessId: event.businessId,
          ownerId: event.ownerId,
          emailContent: {
            eventType: event.eventType,
            deviceInfo: event.deviceInfo,
            locationInfo: event.locationInfo,
            ipAddress: event.ipAddress,
            timestamp: new Date().toISOString(),
            businessId: event.businessId
          }
        });
      }

    } catch (error) {
      console.error('Error checking notifications:', error);
    }
  }

  /**
   * Get business notification settings
   */
  private async getBusinessNotificationSettings(businessId: string): Promise<any> {
    try {
      const response = await fetch(`/api/security/login-notifications/settings?businessId=${businessId}`);
      const data = await response.json();
      return data.settings || { enabled: false };
    } catch (error) {
      console.error('Error getting notification settings:', error);
      return { enabled: false };
    }
  }

  /**
   * Send login notification
   */
  private async sendLoginNotification(notification: LoginNotification): Promise<void> {
    try {
      await fetch('/api/security/login-notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(notification),
      });
    } catch (error) {
      console.error('Error sending login notification:', error);
    }
  }
}

// Export singleton instance
export const loginEventTracker = LoginEventTracker.getInstance(); 