# 📧 SendGrid Email Setup Guide

## 🚀 Quick Setup

### 1. Create SendGrid Account

1. **Go to [SendGrid](https://sendgrid.com/)**
2. **Sign up** for a free account
3. **Verify your email** address
4. **Complete account setup**

### 2. Create API Key

1. **Login to SendGrid Dashboard**
2. **Go to Settings** → **API Keys**
3. **Click "Create API Key"**
4. **Choose "Full Access"** (for development) or "Restricted Access" (for production)
5. **Name your key** (e.g., "Schedulely Business")
6. **Copy the API key** (you won't see it again!)

### 3. Verify Sender Identity

#### Option A: Single Sender Verification (Quick)
1. **Go to Settings** → **Sender Authentication**
2. **Click "Verify a Single Sender"**
3. **Fill out the form**:
   - From Name: Your Business Name
   - From Email: your-email@yourdomain.com
   - Reply To: support@yourdomain.com
   - Company Address: Your business address
4. **Click "Create"**
5. **Check your email** and click the verification link

#### Option B: Domain Authentication (Recommended for Production)
1. **Go to Settings** → **Sender Authentication**
2. **Click "Authenticate Your Domain"**
3. **Enter your domain** (e.g., yourdomain.com)
4. **Choose your DNS provider**
5. **Add the DNS records** to your domain
6. **Verify domain** (can take up to 48 hours)

### 4. Update Environment Variables

Add your SendGrid API key to `.env.local`:

```bash
# Email Configuration - SendGrid
SENDGRID_API_KEY=SG.your_actual_api_key_here

# Notification Settings
NOTIFICATION_FROM_EMAIL=noreply@yourdomain.com
NOTIFICATION_REPLY_TO=support@yourdomain.com
```

## 🧪 Test Your Setup

### 1. Restart Development Server
```bash
npm run dev
```

### 2. Test Email Notifications
1. **Go to Settings** → **Notifications**
2. **Enter your email address** in the test section
3. **Select "Generic Test Email"**
4. **Click "Send Test Notification"**
5. **Check your email** (and spam folder)

### 3. Check Configuration Status
You should see:
- **Email Notifications**: ✅ **Configured**
- **Provider**: **SendGrid**

## 📊 SendGrid Dashboard

### Monitor Your Usage
- **Go to Activity** → **Email Activity** to see sent emails
- **Check Statistics** for delivery rates
- **Monitor API usage** to stay within limits

### Free Tier Limits
- **100 emails/day** for free accounts
- **40,000 emails** for first 30 days
- **Unlimited** for verified domains

## 🔧 Advanced Configuration

### Custom Email Templates

You can customize email templates by editing the EmailService:

```typescript
// In src/lib/services/emailService.ts
private getBookingConfirmationTemplate(data: any, businessName: string): NotificationTemplate {
  return {
    subject: `Booking Confirmed - ${businessName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Booking Confirmed!</h2>
        <p>Hello ${data.customerName},</p>
        <p>Your appointment has been confirmed:</p>
        <ul>
          <li><strong>Service:</strong> ${data.service}</li>
          <li><strong>Date:</strong> ${data.date}</li>
          <li><strong>Time:</strong> ${data.time}</li>
          <li><strong>Location:</strong> ${data.location}</li>
        </ul>
        <p>Thank you for choosing ${businessName}!</p>
      </div>
    `,
    text: `Booking Confirmed - ${businessName}\n\nHello ${data.customerName},\n\nYour appointment has been confirmed:\nService: ${data.service}\nDate: ${data.date}\nTime: ${data.time}\nLocation: ${data.location}\n\nThank you for choosing ${businessName}!`
  };
}
```

### Email Categories

Add categories to track different types of emails:

```typescript
// Add to your email sending code
const emailData = {
  to: customerEmail,
  subject: 'Booking Confirmation',
  html: emailHtml,
  categories: ['booking', 'confirmation']
};
```

## 🚨 Troubleshooting

### Common Issues

#### 1. "Invalid API Key"
- **Check the API key** format (should start with `SG.`)
- **Verify the key** is copied correctly
- **Ensure the key** has proper permissions

#### 2. "Sender Not Verified"
- **Complete sender verification** in SendGrid dashboard
- **Check your email** for verification link
- **Wait for domain verification** (up to 48 hours)

#### 3. "Emails Going to Spam"
- **Use a verified domain** instead of single sender
- **Add SPF, DKIM, and DMARC records**
- **Avoid spam trigger words** in subject lines
- **Include unsubscribe links**

#### 4. "Rate Limit Exceeded"
- **Check your daily limit** (100 emails/day for free)
- **Upgrade your plan** if needed
- **Implement email queuing** for high volume

### Debug Mode

Enable debug logging by adding to your `.env.local`:

```bash
DEBUG_EMAIL=true
```

This will log detailed information about email sending.

## 📈 Production Best Practices

### 1. Domain Authentication
- **Always use domain authentication** for production
- **Set up SPF, DKIM, and DMARC records**
- **Monitor your domain reputation**

### 2. Email Templates
- **Use consistent branding** across all emails
- **Include unsubscribe links** (required by law)
- **Test templates** on different email clients
- **Optimize for mobile** devices

### 3. Monitoring
- **Set up webhooks** for delivery events
- **Monitor bounce rates** and spam complaints
- **Track open and click rates**
- **Set up alerts** for issues

### 4. Compliance
- **Follow CAN-SPAM Act** requirements
- **Include physical address** in emails
- **Provide clear unsubscribe** options
- **Respect user preferences**

## 🎯 Email Types Available

Your app can send these types of emails:

### Customer Emails
- ✅ **Booking Confirmations**
- ✅ **Booking Reminders** (1 week, 24h, 1h, 30min)
- ✅ **Cancellation Notifications**
- ✅ **No-Show Follow-ups**
- ✅ **Service Follow-ups**
- ✅ **Birthday/Anniversary Emails**
- ✅ **Marketing Emails**

### Business Emails
- ✅ **New Booking Alerts**
- ✅ **Booking Changes**
- ✅ **Cancellation Notifications**
- ✅ **Daily Schedule Summaries**
- ✅ **Weekly Reports**

### Security Emails
- ✅ **New Device Logins**
- ✅ **Failed Login Attempts**
- ✅ **Security Alerts**

## 🔄 Testing Different Email Types

Use the test interface to try different email types:

1. **Go to Settings** → **Notifications**
2. **Select notification type**:
   - Generic Test Email
   - Booking Confirmation
   - Booking Reminder
   - Cancellation
   - Marketing Email
3. **Enter your email address**
4. **Click "Send Test Notification"**

## 📞 Support

### SendGrid Support
- **Documentation**: [SendGrid Docs](https://docs.sendgrid.com/)
- **Status Page**: [SendGrid Status](https://status.sendgrid.com/)
- **Community**: [SendGrid Community](https://community.sendgrid.com/)

### Common Resources
- **Email Template Gallery**: [SendGrid Templates](https://sendgrid.com/templates/)
- **Deliverability Guide**: [SendGrid Deliverability](https://sendgrid.com/blog/deliverability/)
- **API Reference**: [SendGrid API](https://docs.sendgrid.com/api-reference/)

## 🎉 You're All Set!

Once configured, your email notifications will:
- ✅ **Send automatically** for bookings and reminders
- ✅ **Use professional templates** with your branding
- ✅ **Track delivery** and engagement
- ✅ **Respect user preferences** and quiet hours
- ✅ **Handle errors gracefully** with retry logic

Your customers will receive beautiful, professional emails for all their booking activities! 📧✨