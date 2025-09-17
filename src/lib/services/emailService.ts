/**
 * Email Service for Business Notifications
 * Supports multiple email providers and notification types
 */

import nodemailer from 'nodemailer';
import { EmailTemplates, EmailTemplateData } from '@/lib/templates/emailTemplates';

export interface EmailData {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}

export interface NotificationTemplate {
  subject: string;
  html: string;
  text: string;
}

export class EmailService {
  private static instance: EmailService;
  private emailProvider: 'sendgrid' | 'ses' | 'smtp' | 'supabase' = 'supabase';

  private constructor() {
    // Initialize email provider based on environment
    if (process.env.SMTP_HOST && process.env.SMTP_HOST !== 'smtp.example.com') {
      this.emailProvider = 'smtp';
    } else if (process.env.SENDGRID_API_KEY && 
               process.env.SENDGRID_API_KEY !== 'your_sendgrid_api_key' && 
               process.env.SENDGRID_API_KEY !== 'your_sendgrid_api_key_here') {
      this.emailProvider = 'sendgrid';
    } else if (process.env.AWS_ACCESS_KEY_ID) {
      this.emailProvider = 'ses';
    }
  }

  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  /**
   * Send email notification
   */
  async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      console.log('EmailService: Using provider:', this.emailProvider);
      switch (this.emailProvider) {
        case 'sendgrid':
          return await this.sendViaSendGrid(emailData);
        case 'ses':
          return await this.sendViaSES(emailData);
        case 'smtp':
          return await this.sendViaSMTP(emailData);
        case 'supabase':
        default:
          return await this.sendViaSupabase(emailData);
      }
    } catch (error) {
      console.error('Email sending failed:', error);
      return false;
    }
  }

  /**
   * Send notification based on type and data
   */
  async sendNotification(
    type: string,
    to: string,
    data: any,
    businessName: string = 'Your Business'
  ): Promise<boolean> {
    const template = this.getNotificationTemplate(type, data, businessName);
    
    if (!template) {
      console.error('No template found for notification type:', type);
      return false;
    }

    const emailData: EmailData = {
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
      from: process.env.NOTIFICATION_FROM_EMAIL || 'noreply@yourbusiness.com',
      replyTo: process.env.NOTIFICATION_REPLY_TO || 'support@yourbusiness.com'
    };

    return await this.sendEmail(emailData);
  }

  /**
   * Send booking confirmation email
   */
  async sendBookingConfirmation(
    customerEmail: string,
    bookingData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('booking_confirmation', customerEmail, bookingData, businessName);
  }

  /**
   * Send booking reminder email
   */
  async sendBookingReminder(
    customerEmail: string,
    bookingData: any,
    businessName: string,
    reminderType: '1week' | '24h' | '1h' | '30min'
  ): Promise<boolean> {
    const data = { ...bookingData, reminderType };
    return await this.sendNotification('booking_reminder', customerEmail, data, businessName);
  }

  /**
   * Send cancellation email
   */
  async sendCancellationEmail(
    customerEmail: string,
    bookingData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('cancellation', customerEmail, bookingData, businessName);
  }

  /**
   * Send no-show follow-up email
   */
  async sendNoShowFollowUp(
    customerEmail: string,
    bookingData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('no_show_followup', customerEmail, bookingData, businessName);
  }

  /**
   * Send marketing email
   */
  async sendMarketingEmail(
    customerEmail: string,
    marketingData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('marketing', customerEmail, marketingData, businessName);
  }

  /**
   * Send follow-up after service
   */
  async sendServiceFollowUp(
    customerEmail: string,
    serviceData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('service_followup', customerEmail, serviceData, businessName);
  }

  /**
   * Send birthday/anniversary email
   */
  async sendBirthdayEmail(
    customerEmail: string,
    customerData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('birthday', customerEmail, customerData, businessName);
  }

  /**
   * Send security alert email
   */
  async sendSecurityAlert(
    userEmail: string,
    securityData: any,
    businessName: string
  ): Promise<boolean> {
    return await this.sendNotification('security_alert', userEmail, securityData, businessName);
  }

  /**
   * Send via SendGrid
   */
  private async sendViaSendGrid(emailData: EmailData): Promise<boolean> {
    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: emailData.to }] }],
          from: { email: emailData.from || 'noreply@yourbusiness.com', name: 'Your Business' },
          subject: emailData.subject,
          content: [
            { type: 'text/html', value: emailData.html },
            ...(emailData.text ? [{ type: 'text/plain', value: emailData.text }] : [])
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('SendGrid error:', errorText);
        return false;
      }

      return true;
    } catch (error) {
      console.error('SendGrid sending error:', error);
      return false;
    }
  }

  /**
   * Send via AWS SES
   */
  private async sendViaSES(emailData: EmailData): Promise<boolean> {
    try {
      // This would require AWS SDK - implement if needed
      console.log('AWS SES not implemented yet');
      return false;
    } catch (error) {
      console.error('AWS SES sending error:', error);
      return false;
    }
  }

  /**
   * Send via SMTP
   */
  private async sendViaSMTP(emailData: EmailData): Promise<boolean> {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text,
        replyTo: emailData.replyTo,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('SMTP email sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('SMTP sending error:', error);
      return false;
    }
  }

  /**
   * Send via Supabase (Edge Functions)
   */
  private async sendViaSupabase(emailData: EmailData): Promise<boolean> {
    try {
      // Use Supabase Edge Function for email sending
      const response = await fetch('/api/notifications/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Supabase email error:', errorText);
        return false;
      }

      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Supabase email sending error:', error);
      return false;
    }
  }

  /**
   * Get notification template based on type
   */
  private getNotificationTemplate(type: string, data: any, businessName: string): NotificationTemplate | null {
    switch (type) {
      case 'booking_confirmation':
        return this.getBookingConfirmationTemplate(data, businessName);
      case 'booking_reminder':
        return this.getBookingReminderTemplate(data, businessName);
      case 'cancellation':
        return this.getCancellationTemplate(data, businessName);
      case 'no_show_followup':
        return this.getNoShowFollowUpTemplate(data, businessName);
      case 'marketing':
        return this.getMarketingTemplate(data, businessName);
      case 'service_followup':
        return this.getServiceFollowUpTemplate(data, businessName);
      case 'birthday':
        return this.getBirthdayTemplate(data, businessName);
      case 'security_alert':
        return this.getSecurityAlertTemplate(data, businessName);
      default:
        return null;
    }
  }

  // Template methods - using professional EmailTemplates
  private getBookingConfirmationTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer',
      serviceName: data.service || 'Service',
      date: data.date || new Date().toLocaleDateString(),
      time: data.time || new Date().toLocaleTimeString(),
      duration: data.duration,
      location: data.location,
      price: data.price,
      bookingId: data.bookingId,
      customMessage: data.customMessage
    };

    return EmailTemplates.getBookingConfirmation(templateData);
  }

  private getBookingReminderTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer',
      serviceName: data.service || 'Service',
      date: data.date || new Date().toLocaleDateString(),
      time: data.time || new Date().toLocaleTimeString(),
      duration: data.duration,
      location: data.location,
      reminderType: data.reminderType
    };

    return EmailTemplates.getBookingReminder(templateData);
  }

  private getCancellationTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer',
      serviceName: data.service || 'Service',
      date: data.date || new Date().toLocaleDateString(),
      time: data.time || new Date().toLocaleTimeString(),
      bookingId: data.bookingId,
      cancellationReason: data.cancellationReason
    };

    return EmailTemplates.getBookingCancellation(templateData);
  }

  private getNoShowFollowUpTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer',
      serviceName: data.service || 'Service',
      date: data.date || new Date().toLocaleDateString(),
      time: data.time || new Date().toLocaleTimeString()
    };

    return EmailTemplates.getNoShowFollowUp(templateData);
  }

  private getMarketingTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer',
      customMessage: data.message || 'Check out our latest offers!'
    };

    return EmailTemplates.getMarketingEmail(templateData);
  }

  private getServiceFollowUpTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer',
      serviceName: data.service || 'Service',
      date: data.date || new Date().toLocaleDateString()
    };

    return EmailTemplates.getServiceFollowUp(templateData);
  }

  private getBirthdayTemplate(data: any, businessName: string): NotificationTemplate {
    const templateData: EmailTemplateData = {
      businessName,
      customerName: data.customerName || 'Valued Customer'
    };

    return EmailTemplates.getBirthdayAnniversary(templateData);
  }

  private getSecurityAlertTemplate(data: any, businessName: string): NotificationTemplate {
    return {
      subject: `Security Alert - ${businessName}`,
      html: `<h1>Security Alert</h1><p>A security event has been detected on your ${businessName} account.</p>`,
      text: `Security Alert: A security event has been detected on your ${businessName} account.`
    };
  }
}

// Export singleton instance
export const emailService = EmailService.getInstance(); 