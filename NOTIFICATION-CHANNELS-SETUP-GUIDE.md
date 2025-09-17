# 🔔 Complete Notification Channels Setup Guide

## Overview
Your Schedulely Business app now has a comprehensive multi-channel notification system supporting Email, SMS, Push Notifications, and Slack integration. This guide will help you set up and configure all notification channels.

## 🚀 Quick Start

### 1. Environment Configuration

Add these environment variables to your `.env.local` file:

```bash
# Email Configuration (Choose ONE)
# Option A: SendGrid
SENDGRID_API_KEY=your_sendgrid_api_key_here

# Option B: AWS SES
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1

# Option C: SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# SMS Configuration (Choose ONE)
# Option A: Twilio
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Option B: AWS SNS (uses same AWS credentials as SES)
# Option C: MessageBird
MESSAGEBIRD_API_KEY=your_messagebird_api_key
MESSAGEBIRD_PHONE_NUMBER=+1234567890

# Push Notifications
# Option A: Firebase FCM
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY_ID=your_private_key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_CLIENT_ID=your_client_id

# Option B: Web Push (VAPID Keys)
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key

# Slack Integration
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token

# General Notification Settings
NOTIFICATION_FROM_EMAIL=noreply@yourbusiness.com
NOTIFICATION_REPLY_TO=support@yourbusiness.com
SMS_FROM_NUMBER=Schedulely
```

## 📧 Email Setup

### SendGrid (Recommended)
1. **Sign up** at [SendGrid](https://sendgrid.com/)
2. **Create API Key**:
   - Go to Settings → API Keys
   - Create API Key with "Full Access"
   - Copy the key to `SENDGRID_API_KEY`
3. **Verify Sender**:
   - Go to Settings → Sender Authentication
   - Verify your domain or single sender
4. **Test**: Use the notification test feature in your app

### AWS SES (Cost-Effective)
1. **Create AWS Account** and go to SES service
2. **Verify Domain/Email**:
   - Add your domain or email address
   - Complete verification process
3. **Create IAM User**:
   - Create user with SES permissions
   - Generate access keys
4. **Request Production Access** (if needed for high volume)

### SMTP (Free but Limited)
1. **Gmail Setup**:
   - Enable 2-factor authentication
   - Generate app password
   - Use: `smtp.gmail.com:587`
2. **Outlook Setup**:
   - Use: `smtp-mail.outlook.com:587`
3. **Custom SMTP**: Use your hosting provider's SMTP settings

## 📱 SMS Setup

### Twilio (Recommended)
1. **Sign up** at [Twilio](https://twilio.com/)
2. **Get Credentials**:
   - Account SID and Auth Token from dashboard
   - Purchase a phone number
3. **Configure**:
   ```bash
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

### AWS SNS
1. **Use existing AWS credentials** (same as SES)
2. **Enable SMS** in SNS console
3. **Set spending limits** to control costs
4. **No additional configuration needed**

### MessageBird
1. **Sign up** at [MessageBird](https://messagebird.com/)
2. **Get API Key** from dashboard
3. **Purchase phone number** (optional)
4. **Configure**:
   ```bash
   MESSAGEBIRD_API_KEY=your_api_key
   MESSAGEBIRD_PHONE_NUMBER=+1234567890
   ```

## 🔔 Push Notifications Setup

### Firebase FCM (Recommended for Mobile)
1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project
2. **Add Web App**:
   - Click "Add app" → Web
   - Register your app
3. **Get Service Account**:
   - Go to Project Settings → Service Accounts
   - Generate new private key
   - Download JSON file
4. **Extract Credentials** from JSON:
   ```bash
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_PRIVATE_KEY_ID=your-private-key-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=your-client-id
   ```

### Web Push (VAPID Keys)
1. **Generate VAPID Keys**:
   ```bash
   npm install web-push
   npx web-push generate-vapid-keys
   ```
2. **Add to Environment**:
   ```bash
   VAPID_PUBLIC_KEY=your_public_key
   VAPID_PRIVATE_KEY=your_private_key
   ```

## 💬 Slack Integration Setup

### Webhook Method (Simple)
1. **Create Slack App**:
   - Go to [api.slack.com/apps](https://api.slack.com/apps)
   - Click "Create New App" → "From scratch"
2. **Enable Incoming Webhooks**:
   - Go to "Incoming Webhooks"
   - Toggle "Activate Incoming Webhooks" to On
3. **Create Webhook**:
   - Click "Add New Webhook to Workspace"
   - Choose channel and authorize
   - Copy webhook URL
4. **Test**: Use the webhook URL in your notification settings

### Bot Token Method (Advanced)
1. **Create Slack App** (same as above)
2. **Add Bot Token Scopes**:
   - Go to "OAuth & Permissions"
   - Add scopes: `chat:write`, `channels:read`, `groups:read`
3. **Install App**:
   - Click "Install to Workspace"
   - Copy Bot User OAuth Token
4. **Configure**:
   ```bash
   SLACK_BOT_TOKEN=xoxb-your-bot-token-here
   ```

## 🧪 Testing Your Setup

### 1. Use the Built-in Test Feature
1. **Go to Settings → Notifications**
2. **Enter test information**:
   - Email address
   - Phone number (E.164 format: +1234567890)
   - Slack webhook URL
3. **Click "Test All Channels"**
4. **Check results** for each channel

### 2. Test Individual Channels
- **Email**: Check your inbox (and spam folder)
- **SMS**: Verify message delivery
- **Push**: Check browser/app notifications
- **Slack**: Look for message in your channel

### 3. Configuration Status
The app will show you the configuration status for each channel:
- ✅ **Green**: Properly configured and ready
- ❌ **Red**: Missing configuration or credentials

## 📋 Notification Types Available

### Customer Notifications
- **Booking Confirmations**: When customers book appointments
- **Booking Reminders**: 1 week, 24h, 1h, 30min before appointments
- **Cancellation Notifications**: When appointments are cancelled
- **No-Show Follow-ups**: After missed appointments
- **Marketing Emails**: Promotional content
- **Service Follow-ups**: After service completion
- **Birthday/Anniversary**: Customer relationship building

### Business Notifications
- **New Bookings**: When customers book appointments
- **Booking Changes**: When appointments are modified
- **Cancellations**: When appointments are cancelled
- **No-Shows**: When customers don't show up
- **Daily Schedule**: Morning overview of the day
- **Weekly Reports**: End-of-week business summary

### Security Notifications
- **New Device Logins**: First-time access from new devices
- **Failed Login Attempts**: Security alerts
- **Suspicious Activity**: Unusual access patterns

## ⚙️ Advanced Configuration

### Quiet Hours
Configure when notifications should not be sent:
```javascript
// In your notification settings
quietHours: {
  enabled: true,
  start: "22:00",  // 10 PM
  end: "08:00"     // 8 AM
}
```

### Channel-Specific Settings
Each channel can be configured independently:
- **Email**: HTML templates, attachments, priority
- **SMS**: Character limits, delivery reports
- **Push**: Rich notifications, actions, badges
- **Slack**: Rich formatting, interactive buttons

### Notification Queue
The system includes automatic retry logic:
- **Failed notifications** are retried up to 3 times
- **Exponential backoff** prevents spam
- **Dead letter queue** for permanently failed notifications

## 🔧 Troubleshooting

### Common Issues

#### Email Not Working
- ✅ Check spam folder
- ✅ Verify email service credentials
- ✅ Ensure sender is verified
- ✅ Check rate limits

#### SMS Not Working
- ✅ Verify phone number format (E.164)
- ✅ Check SMS provider balance
- ✅ Ensure phone number is verified
- ✅ Check carrier restrictions

#### Push Notifications Not Working
- ✅ Check browser/app permissions
- ✅ Verify VAPID keys or FCM setup
- ✅ Ensure device is subscribed
- ✅ Check notification settings

#### Slack Not Working
- ✅ Verify webhook URL is correct
- ✅ Check Slack app permissions
- ✅ Ensure bot is added to channel
- ✅ Verify channel exists

### Debug Mode
Enable debug logging by setting:
```bash
DEBUG_NOTIFICATIONS=true
```

This will log detailed information about notification processing.

## 📊 Monitoring & Analytics

### Notification Delivery Reports
- **Success rates** by channel
- **Delivery times** and performance
- **Error logs** and failure reasons
- **Usage statistics** and costs

### Cost Management
- **SMS costs**: Monitor usage and set limits
- **Email costs**: Track sending volume
- **Push notifications**: Usually free
- **Slack**: Free for basic usage

## 🚀 Production Deployment

### Security Checklist
- ✅ Use environment variables for all credentials
- ✅ Enable HTTPS for web push
- ✅ Set up proper CORS policies
- ✅ Implement rate limiting
- ✅ Monitor for abuse

### Performance Optimization
- ✅ Use notification queues for high volume
- ✅ Implement caching for templates
- ✅ Batch similar notifications
- ✅ Monitor delivery performance

### Backup & Recovery
- ✅ Backup notification preferences
- ✅ Store notification history
- ✅ Implement fallback channels
- ✅ Test disaster recovery procedures

## 📞 Support

If you need help setting up notifications:

1. **Check the logs** in your application
2. **Use the test feature** to diagnose issues
3. **Verify environment variables** are set correctly
4. **Check provider documentation** for specific issues
5. **Contact support** with specific error messages

## 🎉 You're All Set!

Your notification system is now ready to keep you and your customers informed about all business activities. The multi-channel approach ensures reliable delivery and gives you flexibility in how you communicate with your customers.

Remember to:
- **Test regularly** to ensure everything works
- **Monitor costs** especially for SMS
- **Keep credentials secure** and rotate them periodically
- **Update templates** to match your brand
- **Review analytics** to optimize performance

Happy notifying! 🔔✨