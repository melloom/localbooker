# 🔔 Notification System Setup Guide

## Overview
Your business scheduling app now has a comprehensive notification system that can send emails for various business events. This guide will help you set it up and test it.

## 🚀 Quick Start

### 1. Choose Your Email Service Provider

#### **Option A: SendGrid (Recommended for Production)**
- **Pros**: Reliable, good deliverability, easy setup
- **Cons**: Costs money after free tier (100 emails/day free)
- **Setup**: 
  1. Go to [SendGrid](https://sendgrid.com/) and create account
  2. Get your API key from Settings → API Keys
  3. Add to `.env.local`: `SENDGRID_API_KEY=your_key_here`

#### **Option B: AWS SES (Cost-Effective)**
- **Pros**: Very cheap ($0.10 per 1000 emails), reliable
- **Cons**: More complex setup, requires AWS account
- **Setup**:
  1. Create AWS account
  2. Go to SES service and verify your domain/email
  3. Create IAM user with SES permissions
  4. Add to `.env.local`:
     ```bash
     AWS_ACCESS_KEY_ID=your_key_here
     AWS_SECRET_ACCESS_KEY=your_secret_here
     AWS_REGION=us-east-1
     ```

#### **Option C: SMTP (Free but Limited)**
- **Pros**: Free, works with existing email
- **Cons**: Limited sending capacity, may go to spam
- **Setup**:
  1. Use Gmail, Outlook, or your email provider
  2. Generate app password (don't use regular password)
  3. Add to `.env.local`:
     ```bash
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=your_email@gmail.com
     SMTP_PASS=your_app_password_here
     ```

### 2. Environment Configuration

Copy these to your `.env.local`:

```bash
# Choose ONE email service from above

# Notification Settings
NOTIFICATION_FROM_EMAIL=noreply@yourbusiness.com
NOTIFICATION_REPLY_TO=support@yourbusiness.com
```

### 3. Test Your Setup

1. **Go to Settings → Notifications**
2. **Enter your email address** in the test section
3. **Choose notification type** (start with "Generic Test Email")
4. **Click "Send Test Notification"**
5. **Check your email** (and spam folder)

## 📧 Notification Types Available

### **Customer Notifications**
- ✅ **Booking Confirmations**: When customers book appointments
- ✅ **Booking Reminders**: 1 week, 24h, 1h, 30min before appointments
- ✅ **Cancellation Notifications**: When appointments are cancelled
- ✅ **No-Show Follow-ups**: After missed appointments
- ✅ **Marketing Emails**: Promotional content
- ✅ **Service Follow-ups**: After service completion
- ✅ **Birthday/Anniversary**: Customer relationship building

### **Business Notifications**
- ✅ **New Bookings**: When customers book appointments
- ✅ **Booking Changes**: When appointments are modified
- ✅ **Cancellations**: When appointments are cancelled
- ✅ **No-Shows**: When customers don't show up
- ✅ **Daily Schedule**: Morning overview of the day
- ✅ **Weekly Reports**: End-of-week business summary

### **Security Notifications**
- ✅ **New Device Logins**: First-time access from new devices
- ✅ **Failed Login Attempts**: Security alerts
- ✅ **Suspicious Activity**: Unusual access patterns

## ⚙️ Configuration Options

### **Notification Channels**
- 📧 **Email**: Primary notification method
- 📱 **SMS**: Text message alerts (coming soon)
- 🔔 **Push**: App-based notifications (coming soon)
- 💬 **Slack**: Team communication (coming soon)

### **Timing Controls**
- **Business Hours Only**: Prevents late-night notifications
- **Quiet Hours**: No notifications 10 PM - 8 AM
- **Custom Schedules**: Set your preferred notification times

### **Language & Priority**
- **Language**: English, Spanish, French, German, Portuguese
- **Priority**: Low, Normal, High notification levels

## 🔧 Advanced Setup

### **Custom Email Templates**

You can customize email templates by editing the `EmailService` class:

```typescript
// In src/lib/services/emailService.ts
private getBookingConfirmationTemplate(data: any, businessName: string): NotificationTemplate {
  return {
    subject: `Appointment Confirmed - ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #2563eb;">Booking Confirmed!</h1>
        <p>Hi ${data.customerName},</p>
        <p>Your appointment with <strong>${businessName}</strong> has been confirmed.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Appointment Details:</h3>
          <p><strong>Service:</strong> ${data.service}</p>
          <p><strong>Date:</strong> ${data.date}</p>
          <p><strong>Time:</strong> ${data.time}</p>
        </div>
        <p>We look forward to seeing you!</p>
      </div>
    `,
    text: `Booking Confirmed! Your appointment with ${businessName} has been confirmed for ${data.date} at ${data.time}.`
  };
}
```

### **Integration with Booking System**

To automatically send notifications when bookings are created:

```typescript
// In your booking creation logic
import { emailService } from '@/lib/services/emailService';

// After successful booking creation
if (settings.notifications.confirmation_emails) {
  await emailService.sendBookingConfirmation(
    customerEmail,
    bookingData,
    businessName
  );
}

// Schedule reminder emails
if (settings.notifications.reminder_24h) {
  // Schedule 24h reminder (implement with cron job or similar)
  scheduleReminder(customerEmail, bookingData, '24h');
}
```

## 🧪 Testing Your Notifications

### **Test Checklist**
- [ ] **Generic Test Email**: Basic functionality
- [ ] **Booking Confirmation**: Customer booking flow
- [ ] **Booking Reminder**: Appointment reminders
- [ **Cancellation**: Cancellation workflow
- [ ] **Marketing**: Promotional emails
- [ ] **Security Alerts**: Login notifications

### **Troubleshooting**

#### **Email Not Received**
1. **Check spam folder**
2. **Verify email address is correct**
3. **Check email service configuration**
4. **Look at browser console for errors**
5. **Check API endpoint logs**

#### **Common Issues**
- **SendGrid**: API key invalid or quota exceeded
- **AWS SES**: Email not verified or in sandbox mode
- **SMTP**: App password incorrect or 2FA enabled
- **Supabase**: Edge function not deployed

## 📊 Monitoring & Analytics

### **Track Email Performance**
- **Delivery Rate**: Percentage of emails delivered
- **Open Rate**: How many emails are opened
- **Click Rate**: Engagement with email content
- **Bounce Rate**: Failed deliveries

### **Set Up Monitoring**
```typescript
// Add to your email service
async sendEmail(emailData: EmailData): Promise<boolean> {
  const startTime = Date.now();
  
  try {
    const success = await this.sendViaProvider(emailData);
    
    // Log email metrics
    await this.logEmailMetrics({
      to: emailData.to,
      subject: emailData.subject,
      success,
      deliveryTime: Date.now() - startTime,
      timestamp: new Date().toISOString()
    });
    
    return success;
  } catch (error) {
    await this.logEmailMetrics({
      to: emailData.to,
      subject: emailData.subject,
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}
```

## 🚀 Production Deployment

### **Before Going Live**
1. **Verify email service setup**
2. **Test all notification types**
3. **Set up monitoring and logging**
4. **Configure proper error handling**
5. **Test with real customer emails**

### **Scaling Considerations**
- **Email Queuing**: Handle high volume of emails
- **Rate Limiting**: Respect email service limits
- **Retry Logic**: Handle temporary failures
- **Fallback Services**: Multiple email providers

## 💰 Cost Estimation

### **SendGrid**
- **Free Tier**: 100 emails/day
- **Paid Plans**: $14.95/month for 50k emails

### **AWS SES**
- **Free Tier**: 62,000 emails/month (first year)
- **Paid**: $0.10 per 1,000 emails

### **SMTP (Gmail)**
- **Free**: 500 emails/day
- **Paid**: $6/month for 2,000 emails/day

## 🎯 Next Steps

1. **Choose your email service** and get API keys
2. **Configure environment variables**
3. **Test the notification system**
4. **Customize email templates** for your business
5. **Integrate with your booking system**
6. **Set up monitoring and analytics**

## 🆘 Need Help?

- **Check the browser console** for error messages
- **Verify your environment variables** are set correctly
- **Test with the notification test tool** in Settings
- **Check the API endpoints** are working
- **Review email service logs** for delivery issues

Your notification system is now fully functional! 🎉 