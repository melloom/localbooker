/**
 * Comprehensive Notification Service
 * Orchestrates all notification channels: Email, SMS, Push, Slack
 */

import { emailService } from './emailService';
import { smsService } from './smsService';
import { pushNotificationService } from './pushNotificationService';
import { slackService } from './slackService';

export interface NotificationChannel {
  email?: boolean;
  sms?: boolean;
  push?: boolean;
  slack?: boolean;
}

export interface NotificationData {
  type: string;
  recipient: {
    email?: string;
    phone?: string;
    userId?: string;
    deviceTokens?: string[];
  };
  businessId: string;
  businessName: string;
  data: any;
  channels: NotificationChannel;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  scheduledFor?: Date;
  retryCount?: number;
  maxRetries?: number;
}

export interface NotificationResult {
  success: boolean;
  channel: string;
  messageId?: string;
  error?: string;
  retryable?: boolean;
}

export interface NotificationPreferences {
  email: {
    enabled: boolean;
    address: string;
    types: string[];
    quietHours: {
      enabled: boolean;
      start: string; // "22:00"
      end: string;   // "08:00"
    };
  };
  sms: {
    enabled: boolean;
    phone: string;
    types: string[];
    quietHours: {
      enabled: boolean;
      start: string;
      end: string;
    };
  };
  push: {
    enabled: boolean;
    deviceTokens: string[];
    types: string[];
  };
  slack: {
    enabled: boolean;
    webhookUrl: string;
    channel: string;
    types: string[];
  };
}

export class NotificationService {
  private static instance: NotificationService;
  private notificationQueue: NotificationData[] = [];
  private isProcessing = false;

  private constructor() {}

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Send notification through specified channels
   */
  async sendNotification(notificationData: NotificationData): Promise<NotificationResult[]> {
    const results: NotificationResult[] = [];
    
    try {
      // Get user preferences
      const preferences = await this.getNotificationPreferences(notificationData.businessId);
      
      // Check if notification should be sent based on quiet hours
      if (this.isQuietHours(notificationData, preferences)) {
        console.log('Notification skipped due to quiet hours');
        return results;
      }

      // Process each enabled channel
      const channelPromises: Promise<NotificationResult>[] = [];

      if (notificationData.channels.email && preferences.email.enabled) {
        channelPromises.push(this.sendEmailNotification(notificationData, preferences));
      }

      if (notificationData.channels.sms && preferences.sms.enabled) {
        channelPromises.push(this.sendSMSNotification(notificationData, preferences));
      }

      if (notificationData.channels.push && preferences.push.enabled) {
        channelPromises.push(this.sendPushNotification(notificationData, preferences));
      }

      if (notificationData.channels.slack && preferences.slack.enabled) {
        channelPromises.push(this.sendSlackNotification(notificationData, preferences));
      }

      // Execute all notifications in parallel
      const channelResults = await Promise.allSettled(channelPromises);
      
      channelResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            success: false,
            channel: ['email', 'sms', 'push', 'slack'][index] || 'unknown',
            error: result.reason?.message || 'Unknown error'
          });
        }
      });

      // Log notification results
      await this.logNotificationResults(notificationData, results);

      return results;

    } catch (error) {
      console.error('Notification service error:', error);
      return [{
        success: false,
        channel: 'service',
        error: error instanceof Error ? error.message : 'Unknown error'
      }];
    }
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(
    notificationData: NotificationData,
    preferences: NotificationPreferences
  ): Promise<NotificationResult> {
    try {
      if (!notificationData.recipient.email) {
        throw new Error('No email address provided');
      }

      const success = await emailService.sendNotification(
        notificationData.type,
        notificationData.recipient.email,
        notificationData.data,
        notificationData.businessName
      );

      return {
        success,
        channel: 'email',
        messageId: success ? `email_${Date.now()}` : undefined,
        error: success ? undefined : 'Failed to send email'
      };

    } catch (error) {
      return {
        success: false,
        channel: 'email',
        error: error instanceof Error ? error.message : 'Email sending failed',
        retryable: true
      };
    }
  }

  /**
   * Send SMS notification
   */
  private async sendSMSNotification(
    notificationData: NotificationData,
    preferences: NotificationPreferences
  ): Promise<NotificationResult> {
    try {
      if (!notificationData.recipient.phone) {
        throw new Error('No phone number provided');
      }

      const success = await smsService.sendSMS(
        notificationData.recipient.phone,
        this.getSMSTemplate(notificationData.type, notificationData.data, notificationData.businessName)
      );

      return {
        success,
        channel: 'sms',
        messageId: success ? `sms_${Date.now()}` : undefined,
        error: success ? undefined : 'Failed to send SMS'
      };

    } catch (error) {
      return {
        success: false,
        channel: 'sms',
        error: error instanceof Error ? error.message : 'SMS sending failed',
        retryable: true
      };
    }
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(
    notificationData: NotificationData,
    preferences: NotificationPreferences
  ): Promise<NotificationResult> {
    try {
      if (!notificationData.recipient.deviceTokens || notificationData.recipient.deviceTokens.length === 0) {
        throw new Error('No device tokens provided');
      }

      const success = await pushNotificationService.sendPushNotification(
        notificationData.recipient.deviceTokens,
        {
          title: this.getPushTitle(notificationData.type, notificationData.businessName),
          body: this.getPushBody(notificationData.type, notificationData.data),
          data: notificationData.data
        }
      );

      return {
        success,
        channel: 'push',
        messageId: success ? `push_${Date.now()}` : undefined,
        error: success ? undefined : 'Failed to send push notification'
      };

    } catch (error) {
      return {
        success: false,
        channel: 'push',
        error: error instanceof Error ? error.message : 'Push notification failed',
        retryable: true
      };
    }
  }

  /**
   * Send Slack notification
   */
  private async sendSlackNotification(
    notificationData: NotificationData,
    preferences: NotificationPreferences
  ): Promise<NotificationResult> {
    try {
      const success = await slackService.sendMessage(
        preferences.slack.webhookUrl,
        this.getSlackMessage(notificationData.type, notificationData.data, notificationData.businessName),
        preferences.slack.channel
      );

      return {
        success,
        channel: 'slack',
        messageId: success ? `slack_${Date.now()}` : undefined,
        error: success ? undefined : 'Failed to send Slack message'
      };

    } catch (error) {
      return {
        success: false,
        channel: 'slack',
        error: error instanceof Error ? error.message : 'Slack notification failed',
        retryable: true
      };
    }
  }

  /**
   * Queue notification for later processing
   */
  async queueNotification(notificationData: NotificationData): Promise<void> {
    this.notificationQueue.push(notificationData);
    
    if (!this.isProcessing) {
      this.processQueue();
    }
  }

  /**
   * Process notification queue
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.notificationQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.notificationQueue.length > 0) {
      const notification = this.notificationQueue.shift();
      if (notification) {
        try {
          await this.sendNotification(notification);
        } catch (error) {
          console.error('Failed to process queued notification:', error);
          
          // Retry logic
          if (notification.retryCount === undefined) {
            notification.retryCount = 0;
          }
          
          if (notification.retryCount < (notification.maxRetries || 3)) {
            notification.retryCount++;
            this.notificationQueue.push(notification);
          }
        }
      }
    }

    this.isProcessing = false;
  }

  /**
   * Get notification preferences for business
   */
  private async getNotificationPreferences(businessId: string): Promise<NotificationPreferences> {
    try {
      // Try to get user's actual notification preferences from localStorage or database
      // For now, we'll check localStorage for the current user's settings
      const pushEnabled = localStorage.getItem('push_notifications_enabled') === 'true';
      const emailEnabled = localStorage.getItem('email_notifications_enabled') !== 'false'; // Default to true
      const smsEnabled = localStorage.getItem('sms_notifications_enabled') === 'true';
      const slackEnabled = localStorage.getItem('slack_notifications_enabled') === 'true';
      
      // Get device tokens for push notifications
      const deviceTokens = JSON.parse(localStorage.getItem('push_device_tokens') || '[]');
      
      return {
        email: {
          enabled: emailEnabled,
          address: localStorage.getItem('user_notification_email') || '',
          types: ['booking_confirmation', 'booking_reminder', 'cancellation', 'security_alert'],
          quietHours: {
            enabled: true,
            start: '22:00',
            end: '08:00'
          }
        },
        sms: {
          enabled: smsEnabled,
          phone: localStorage.getItem('user_notification_phone') || '',
          types: ['booking_reminder', 'urgent_alert'],
          quietHours: {
            enabled: true,
            start: '22:00',
            end: '08:00'
          }
        },
        push: {
          enabled: pushEnabled,
          deviceTokens: deviceTokens,
          types: ['booking_confirmation', 'booking_reminder', 'security_alert']
        },
        slack: {
          enabled: slackEnabled,
          webhookUrl: localStorage.getItem('slack_webhook_url') || '',
          channel: '#notifications',
          types: ['new_booking', 'cancellation', 'security_alert']
        }
      };
    } catch (error) {
      console.error('Error getting notification preferences:', error);
      // Return default preferences if there's an error
    return {
      email: {
        enabled: true,
        address: '',
        types: ['booking_confirmation', 'booking_reminder', 'cancellation', 'security_alert'],
        quietHours: {
          enabled: true,
          start: '22:00',
          end: '08:00'
        }
      },
      sms: {
        enabled: false,
        phone: '',
        types: ['booking_reminder', 'urgent_alert'],
        quietHours: {
          enabled: true,
          start: '22:00',
          end: '08:00'
        }
      },
      push: {
        enabled: false,
        deviceTokens: [],
        types: ['booking_confirmation', 'booking_reminder', 'security_alert']
      },
      slack: {
        enabled: false,
        webhookUrl: '',
        channel: '#notifications',
        types: ['new_booking', 'cancellation', 'security_alert']
      }
    };
    }
  }

  /**
   * Check if current time is within quiet hours
   */
  private isQuietHours(notificationData: NotificationData, preferences: NotificationPreferences): boolean {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    // Check email quiet hours
    if (notificationData.channels.email && preferences.email.quietHours.enabled) {
      const startTime = this.parseTime(preferences.email.quietHours.start);
      const endTime = this.parseTime(preferences.email.quietHours.end);
      
      if (this.isTimeInRange(currentTime, startTime, endTime)) {
        return true;
      }
    }

    // Check SMS quiet hours
    if (notificationData.channels.sms && preferences.sms.quietHours.enabled) {
      const startTime = this.parseTime(preferences.sms.quietHours.start);
      const endTime = this.parseTime(preferences.sms.quietHours.end);
      
      if (this.isTimeInRange(currentTime, startTime, endTime)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Parse time string (HH:MM) to minutes
   */
  private parseTime(timeString: string): number {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Check if time is within range (handles overnight ranges)
   */
  private isTimeInRange(currentTime: number, startTime: number, endTime: number): boolean {
    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      return currentTime >= startTime || currentTime <= endTime;
    }
  }

  /**
   * Get SMS template for notification type
   */
  private getSMSTemplate(type: string, data: any, businessName: string): string {
    switch (type) {
      case 'booking_confirmation':
        return `Your appointment with ${businessName} is confirmed for ${data.date} at ${data.time}. Reply STOP to opt out.`;
      case 'booking_reminder':
        return `Reminder: You have an appointment with ${businessName} ${data.reminderType === '24h' ? 'tomorrow' : 'today'} at ${data.time}. Reply STOP to opt out.`;
      case 'cancellation':
        return `Your appointment with ${businessName} on ${data.date} has been cancelled. Reply STOP to opt out.`;
      case 'security_alert':
        return `Security alert: ${data.message} for ${businessName}. Reply STOP to opt out.`;
      default:
        return `Notification from ${businessName}: ${data.message || 'Please check your account.'}`;
    }
  }

  /**
   * Get push notification title
   */
  private getPushTitle(type: string, businessName: string): string {
    switch (type) {
      case 'booking_confirmation':
        return 'Appointment Confirmed';
      case 'booking_reminder':
        return 'Appointment Reminder';
      case 'cancellation':
        return 'Appointment Cancelled';
      case 'security_alert':
        return 'Security Alert';
      default:
        return businessName;
    }
  }

  /**
   * Get push notification body
   */
  private getPushBody(type: string, data: any): string {
    switch (type) {
      case 'booking_confirmation':
        return `Your appointment is confirmed for ${data.date} at ${data.time}`;
      case 'booking_reminder':
        return `Reminder: You have an appointment ${data.reminderType === '24h' ? 'tomorrow' : 'today'} at ${data.time}`;
      case 'cancellation':
        return `Your appointment on ${data.date} has been cancelled`;
      case 'security_alert':
        return data.message || 'Please check your account for security updates';
      default:
        return data.message || 'You have a new notification';
    }
  }

  /**
   * Get Slack message for notification type
   */
  private getSlackMessage(type: string, data: any, businessName: string): string {
    switch (type) {
      case 'new_booking':
        return `📅 New booking: ${data.customerName} - ${data.service} on ${data.date} at ${data.time}`;
      case 'cancellation':
        return `❌ Booking cancelled: ${data.customerName} - ${data.service} on ${data.date}`;
      case 'security_alert':
        return `🚨 Security Alert: ${data.message}`;
      default:
        return `📢 ${businessName}: ${data.message || 'New notification'}`;
    }
  }

  /**
   * Log notification results
   */
  private async logNotificationResults(notificationData: NotificationData, results: NotificationResult[]): Promise<void> {
    // This would typically save to database
    console.log('Notification results:', {
      type: notificationData.type,
      businessId: notificationData.businessId,
      results: results.map(r => ({
        channel: r.channel,
        success: r.success,
        error: r.error
      }))
    });
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();