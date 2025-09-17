/**
 * Slack Service for sending notifications to Slack channels
 * Supports webhooks, bot tokens, and interactive messages
 */

export interface SlackMessage {
  text: string;
  channel?: string;
  username?: string;
  icon_emoji?: string;
  icon_url?: string;
  attachments?: SlackAttachment[];
  blocks?: SlackBlock[];
  thread_ts?: string;
  reply_broadcast?: boolean;
}

export interface SlackAttachment {
  color?: string;
  fallback: string;
  title?: string;
  title_link?: string;
  text?: string;
  fields?: SlackField[];
  footer?: string;
  footer_icon?: string;
  ts?: number;
  actions?: SlackAction[];
}

export interface SlackField {
  title: string;
  value: string;
  short?: boolean;
}

export interface SlackAction {
  type: string;
  text: string;
  url?: string;
  value?: string;
  style?: string;
}

export interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
  };
  elements?: any[];
  accessory?: any;
}

export interface SlackResult {
  success: boolean;
  messageId?: string;
  error?: string;
  response?: any;
}

export class SlackService {
  private static instance: SlackService;
  private botToken: string | null = null;

  private constructor() {
    this.botToken = process.env.SLACK_BOT_TOKEN || null;
  }

  public static getInstance(): SlackService {
    if (!SlackService.instance) {
      SlackService.instance = new SlackService();
    }
    return SlackService.instance;
  }

  /**
   * Send message via webhook
   */
  async sendMessage(
    webhookUrl: string,
    message: string | SlackMessage,
    channel?: string
  ): Promise<boolean> {
    try {
      const payload = typeof message === 'string' 
        ? { text: message, channel }
        : { ...message, channel: channel || message.channel };

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Slack webhook error: ${response.status} ${errorText}`);
      }

      console.log('Slack message sent successfully');
      return true;

    } catch (error) {
      console.error('Slack webhook error:', error);
      return false;
    }
  }

  /**
   * Send message via bot token
   */
  async sendBotMessage(
    channel: string,
    message: string | SlackMessage
  ): Promise<SlackResult> {
    try {
      if (!this.botToken) {
        throw new Error('Slack bot token not configured');
      }

      const payload = typeof message === 'string' 
        ? { channel, text: message }
        : { channel, ...message };

      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.botToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!result.ok) {
        throw new Error(`Slack API error: ${result.error}`);
      }

      return {
        success: true,
        messageId: result.ts,
        response: result
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Slack bot message failed'
      };
    }
  }

  /**
   * Send booking notification to Slack
   */
  async sendBookingNotification(
    webhookUrl: string,
    bookingData: any,
    businessName: string,
    notificationType: 'new' | 'cancelled' | 'modified' = 'new'
  ): Promise<boolean> {
    try {
      const emoji = notificationType === 'new' ? '📅' : 
                   notificationType === 'cancelled' ? '❌' : '✏️';
      
      const color = notificationType === 'new' ? 'good' : 
                   notificationType === 'cancelled' ? 'danger' : 'warning';

      const message: SlackMessage = {
        text: `${emoji} Booking ${notificationType}: ${bookingData.customerName}`,
        attachments: [{
          color,
          fallback: `Booking ${notificationType}: ${bookingData.customerName}`,
          title: `${businessName} - Booking ${notificationType.charAt(0).toUpperCase() + notificationType.slice(1)}`,
          fields: [
            {
              title: 'Customer',
              value: bookingData.customerName,
              short: true
            },
            {
              title: 'Service',
              value: bookingData.service,
              short: true
            },
            {
              title: 'Date & Time',
              value: `${bookingData.date} at ${bookingData.time}`,
              short: true
            },
            {
              title: 'Phone',
              value: bookingData.phone || 'Not provided',
              short: true
            }
          ],
          footer: 'Schedulely Business',
          footer_icon: 'https://your-domain.com/icon.png',
          ts: Math.floor(Date.now() / 1000)
        }]
      };

      return await this.sendMessage(webhookUrl, message);

    } catch (error) {
      console.error('Booking notification error:', error);
      return false;
    }
  }

  /**
   * Send security alert to Slack
   */
  async sendSecurityAlert(
    webhookUrl: string,
    alertData: any,
    businessName: string
  ): Promise<boolean> {
    try {
      const message: SlackMessage = {
        text: `🚨 Security Alert: ${alertData.type}`,
        attachments: [{
          color: 'danger',
          fallback: `Security Alert: ${alertData.type}`,
          title: `${businessName} - Security Alert`,
          text: alertData.message,
          fields: [
            {
              title: 'Alert Type',
              value: alertData.type,
              short: true
            },
            {
              title: 'Severity',
              value: alertData.severity || 'High',
              short: true
            },
            {
              title: 'IP Address',
              value: alertData.ipAddress || 'Unknown',
              short: true
            },
            {
              title: 'Device',
              value: alertData.deviceInfo || 'Unknown',
              short: true
            }
          ],
          footer: 'Schedulely Security',
          footer_icon: 'https://your-domain.com/security-icon.png',
          ts: Math.floor(Date.now() / 1000)
        }]
      };

      return await this.sendMessage(webhookUrl, message);

    } catch (error) {
      console.error('Security alert error:', error);
      return false;
    }
  }

  /**
   * Send daily schedule summary to Slack
   */
  async sendDailySchedule(
    webhookUrl: string,
    scheduleData: any,
    businessName: string
  ): Promise<boolean> {
    try {
      const today = new Date().toLocaleDateString();
      const totalBookings = scheduleData.bookings?.length || 0;
      const totalRevenue = scheduleData.totalRevenue || 0;

      const message: SlackMessage = {
        text: `📊 Daily Schedule Summary - ${today}`,
        attachments: [{
          color: 'good',
          fallback: `Daily Schedule Summary for ${today}`,
          title: `${businessName} - Daily Summary`,
          fields: [
            {
              title: 'Total Bookings',
              value: totalBookings.toString(),
              short: true
            },
            {
              title: 'Total Revenue',
              value: `$${totalRevenue.toFixed(2)}`,
              short: true
            },
            {
              title: 'Upcoming Appointments',
              value: scheduleData.upcoming?.length?.toString() || '0',
              short: true
            },
            {
              title: 'Completed Today',
              value: scheduleData.completed?.length?.toString() || '0',
              short: true
            }
          ],
          footer: 'Schedulely Business',
          footer_icon: 'https://your-domain.com/icon.png',
          ts: Math.floor(Date.now() / 1000)
        }]
      };

      // Add upcoming appointments if any
      if (scheduleData.upcoming && scheduleData.upcoming.length > 0) {
        const upcomingText = scheduleData.upcoming
          .slice(0, 5) // Show only first 5
          .map((booking: any) => 
            `• ${booking.time} - ${booking.customerName} (${booking.service})`
          )
          .join('\n');

        message.attachments?.push({
          color: '#36a64f',
          fallback: 'Upcoming appointments',
          title: 'Upcoming Appointments',
          text: upcomingText,
          footer: 'Schedulely Business'
        });
      }

      return await this.sendMessage(webhookUrl, message);

    } catch (error) {
      console.error('Daily schedule error:', error);
      return false;
    }
  }

  /**
   * Send weekly business report to Slack
   */
  async sendWeeklyReport(
    webhookUrl: string,
    reportData: any,
    businessName: string
  ): Promise<boolean> {
    try {
      const weekStart = new Date(reportData.weekStart).toLocaleDateString();
      const weekEnd = new Date(reportData.weekEnd).toLocaleDateString();

      const message: SlackMessage = {
        text: `📈 Weekly Business Report - ${weekStart} to ${weekEnd}`,
        attachments: [{
          color: '#36a64f',
          fallback: `Weekly Business Report for ${weekStart} to ${weekEnd}`,
          title: `${businessName} - Weekly Report`,
          fields: [
            {
              title: 'Total Bookings',
              value: reportData.totalBookings?.toString() || '0',
              short: true
            },
            {
              title: 'Total Revenue',
              value: `$${reportData.totalRevenue?.toFixed(2) || '0.00'}`,
              short: true
            },
            {
              title: 'New Customers',
              value: reportData.newCustomers?.toString() || '0',
              short: true
            },
            {
              title: 'Cancellations',
              value: reportData.cancellations?.toString() || '0',
              short: true
            },
            {
              title: 'No-Shows',
              value: reportData.noShows?.toString() || '0',
              short: true
            },
            {
              title: 'Average Rating',
              value: reportData.averageRating?.toFixed(1) || 'N/A',
              short: true
            }
          ],
          footer: 'Schedulely Business',
          footer_icon: 'https://your-domain.com/icon.png',
          ts: Math.floor(Date.now() / 1000)
        }]
      };

      return await this.sendMessage(webhookUrl, message);

    } catch (error) {
      console.error('Weekly report error:', error);
      return false;
    }
  }

  /**
   * Send interactive message with buttons
   */
  async sendInteractiveMessage(
    webhookUrl: string,
    message: string,
    actions: SlackAction[],
    channel?: string
  ): Promise<boolean> {
    try {
      const slackMessage: SlackMessage = {
        text: message,
        channel,
        attachments: [{
          fallback: message,
          text: message,
          actions
        }]
      };

      return await this.sendMessage(webhookUrl, slackMessage);

    } catch (error) {
      console.error('Interactive message error:', error);
      return false;
    }
  }

  /**
   * Send message to thread
   */
  async sendThreadReply(
    webhookUrl: string,
    message: string,
    threadTs: string,
    channel?: string
  ): Promise<boolean> {
    try {
      const slackMessage: SlackMessage = {
        text: message,
        channel,
        thread_ts: threadTs
      };

      return await this.sendMessage(webhookUrl, slackMessage);

    } catch (error) {
      console.error('Thread reply error:', error);
      return false;
    }
  }

  /**
   * Validate webhook URL
   */
  validateWebhookUrl(webhookUrl: string): boolean {
    try {
      const url = new URL(webhookUrl);
      return url.hostname === 'hooks.slack.com' && url.pathname.startsWith('/services/');
    } catch (error) {
      return false;
    }
  }

  /**
   * Test webhook connection
   */
  async testWebhook(webhookUrl: string): Promise<boolean> {
    try {
      const testMessage: SlackMessage = {
        text: '🧪 Test message from Schedulely Business',
        attachments: [{
          color: 'good',
          fallback: 'Test message from Schedulely Business',
          title: 'Connection Test',
          text: 'This is a test message to verify your Slack integration is working correctly.',
          footer: 'Schedulely Business',
          ts: Math.floor(Date.now() / 1000)
        }]
      };

      return await this.sendMessage(webhookUrl, testMessage);

    } catch (error) {
      console.error('Webhook test error:', error);
      return false;
    }
  }
}

// Export singleton instance
export const slackService = SlackService.getInstance();