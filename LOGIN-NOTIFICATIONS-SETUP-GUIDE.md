# 🔔 Login Notifications Setup Guide

## Overview
Login Notifications provide real-time email alerts for security events, including new device logins, failed login attempts, and suspicious activity. This system integrates with your trusted devices and 2FA functionality to provide comprehensive security monitoring.

## ✨ Features
- **New Device Alerts**: Email notifications when someone logs in from an unrecognized device
- **Failed Login Tracking**: Monitor and alert on suspicious login attempts
- **Device Intelligence**: Detailed device information including browser, OS, IP, and location
- **Configurable Alerts**: Enable/disable specific notification types per business
- **Professional Email Templates**: Beautiful, responsive email notifications
- **Security Insights**: Location tracking and device fingerprinting for threat detection

## 🚀 Quick Start

### 1. Database Setup
Run this SQL in your **Supabase SQL Editor**:

```sql
-- Add Login Notifications and Email Alerts
-- Run this in your Supabase SQL editor

-- Create login_events table to track all login attempts
CREATE TABLE IF NOT EXISTS public.login_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL, -- Supabase auth user id
  event_type TEXT NOT NULL CHECK (event_type IN ('login_success', 'login_failed', 'login_new_device', 'login_trusted_device', 'logout', 'password_change', '2fa_enabled', '2fa_disabled')),
  device_fingerprint TEXT,
  device_info JSONB DEFAULT '{}'::jsonb, -- browser, OS, IP, user agent, location
  ip_address INET,
  user_agent TEXT,
  location_info JSONB DEFAULT '{}'::jsonb, -- country, city, timezone
  success BOOLEAN NOT NULL DEFAULT true,
  failure_reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb, -- additional event data
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create login_notifications table for email alerts
CREATE TABLE IF NOT EXISTS public.login_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL, -- Supabase auth user id
  notification_type TEXT NOT NULL CHECK (notification_type IN ('new_device', 'failed_login', 'suspicious_activity', 'trusted_device_login', 'untrusted_device_login')),
  email_sent BOOLEAN NOT NULL DEFAULT false,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  email_content JSONB DEFAULT '{}'::jsonb, -- email template data
  read_by_user BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add notification settings to businesses table
ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS login_notifications_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS login_notification_settings JSONB DEFAULT '{
  "new_device_alerts": true,
  "failed_login_alerts": true,
  "suspicious_activity_alerts": true,
  "trusted_device_alerts": false,
  "email_templates": {
    "new_device": "default",
    "failed_login": "default",
    "suspicious_activity": "default"
  },
  "alert_thresholds": {
    "failed_login_attempts": 3,
    "suspicious_ip_changes": 2
  }
}'::jsonb;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_login_events_business_id ON public.login_events(business_id);
CREATE INDEX IF NOT EXISTS idx_login_events_owner_id ON public.login_events(owner_id);
CREATE INDEX IF NOT EXISTS idx_login_events_event_type ON public.login_events(event_type);
CREATE INDEX IF NOT EXISTS idx_login_events_created_at ON public.login_events(created_at);
CREATE INDEX IF NOT EXISTS idx_login_events_device_fingerprint ON public.login_events(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_login_events_ip_address ON public.login_events(ip_address);

CREATE INDEX IF NOT EXISTS idx_login_notifications_business_id ON public.login_notifications(business_id);
CREATE INDEX IF NOT EXISTS idx_login_notifications_owner_id ON public.login_notifications(owner_id);
CREATE INDEX IF NOT EXISTS idx_login_notifications_type ON public.login_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_login_notifications_created_at ON public.login_notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_businesses_login_notifications ON businesses(login_notifications_enabled);

-- Enable RLS and create policies (included in migration file)
```

### 2. Test the Functionality
1. **Go to Dashboard → Security Settings → Authentication**
2. **Enable "Login Notifications" toggle**
3. **Sign out** and **sign back in** from a different device/browser
4. **Check your email** for the new device login alert
5. **Review the notification** with device details and security tips

## 🏗️ Architecture

### Core Components

#### **Login Event Tracker (`src/lib/services/loginEventTracker.ts`)**
- **Event Tracking**: Automatically logs all login-related events
- **Device Intelligence**: Collects device fingerprint, IP, location, and browser info
- **Notification Triggers**: Determines when to send email alerts
- **Business Integration**: Works with your existing business structure

#### **API Endpoints**
- **`POST /api/security/login-events`**: Log login events to database
- **`GET /api/security/login-events`**: Retrieve login event history
- **`POST /api/security/login-notifications/send`**: Send email notifications
- **`GET /api/security/login-notifications/settings`**: Get notification settings
- **`PUT /api/security/login-notifications/settings`**: Update notification settings

#### **Database Schema**
```sql
-- login_events table
login_events:
├── id (UUID) - Primary key
├── business_id (UUID) - Reference to businesses table
├── owner_id (UUID) - Supabase auth user ID
├── event_type (TEXT) - Type of login event
├── device_fingerprint (TEXT) - Unique device identifier
├── device_info (JSONB) - Browser, OS, screen, timezone
├── ip_address (INET) - Client IP address
├── user_agent (TEXT) - Browser user agent string
├── location_info (JSONB) - Country, city, timezone from IP
├── success (BOOLEAN) - Whether the event was successful
├── failure_reason (TEXT) - Reason for failure if applicable
├── metadata (JSONB) - Additional event-specific data
└── created_at (TIMESTAMP) - When the event occurred

-- login_notifications table
login_notifications:
├── id (UUID) - Primary key
├── business_id (UUID) - Reference to businesses table
├── owner_id (UUID) - Supabase auth user ID
├── notification_type (TEXT) - Type of notification
├── email_sent (BOOLEAN) - Whether email was sent
├── email_sent_at (TIMESTAMP) - When email was sent
├── email_content (JSONB) - Email template data
├── read_by_user (BOOLEAN) - Whether user has read notification
├── read_at (TIMESTAMP) - When user read notification
└── created_at (TIMESTAMP) - When notification was created
```

## 🔧 Configuration

### Notification Settings
```json
{
  "enabled": true,
  "newDeviceAlerts": true,
  "failedLoginAlerts": true,
  "suspiciousActivityAlerts": true,
  "trustedDeviceAlerts": false,
  "untrustedDeviceAlerts": true,
  "emailTemplates": {
    "newDevice": "default",
    "failedLogin": "default",
    "suspiciousActivity": "default"
  },
  "alertThresholds": {
    "failedLoginAttempts": 3,
    "suspiciousIpChanges": 2
  }
}
```

### Event Types Tracked
- **`login_success`**: Successful login from known device
- **`login_new_device`**: First-time login from new device
- **`login_trusted_device`**: Login from trusted device (2FA bypass)
- **`login_failed`**: Failed login attempt
- **`logout`**: User sign out
- **`password_change`**: Password updated
- **`2fa_enabled`**: Two-factor authentication enabled
- **`2fa_disabled`**: Two-factor authentication disabled

## 📱 User Experience

### Email Notifications
Users receive professional, responsive email alerts containing:

#### **New Device Login Alert**
- 🔐 **Alert Icon** and clear title
- **Device Details**: Browser, OS, screen resolution
- **Location Information**: City, country from IP address
- **Security Tips**: Actionable security recommendations
- **Business Branding**: Your business name and contact info

#### **Failed Login Alert**
- ⚠️ **Warning Icon** and security messaging
- **Attempt Details**: Time, IP address, device info
- **Security Recommendations**: Password change, 2FA enable
- **Support Contact**: How to get help if needed

#### **Suspicious Activity Alert**
- 🚨 **High Priority** alert with urgent messaging
- **Activity Details**: What triggered the alert
- **Immediate Actions**: Steps to secure account
- **Emergency Contact**: Support team contact info

### Security Dashboard
Users can view their login activity in the security settings:

- **Recent Logins**: Timeline of all login attempts
- **Device Management**: View and manage trusted devices
- **Security Insights**: Patterns and potential threats
- **Notification History**: Track all sent alerts

## 🛡️ Security Features

### Device Intelligence
- **Fingerprinting**: Unique device identification
- **Location Tracking**: IP-based geolocation
- **Browser Detection**: Browser type and version
- **OS Recognition**: Operating system details
- **Screen Resolution**: Device characteristics

### Threat Detection
- **New Device Alerts**: Immediate notification of unknown devices
- **Failed Login Monitoring**: Track suspicious attempts
- **IP Change Detection**: Alert on location changes
- **Pattern Recognition**: Identify unusual login patterns
- **Rate Limiting**: Prevent notification spam

### Privacy Protection
- **No Personal Data**: Device info only, no user content
- **Secure Storage**: Encrypted database storage
- **Access Control**: Users only see their own data
- **Data Retention**: Configurable retention policies
- **GDPR Compliant**: Privacy-focused design

## 🧪 Testing

### Manual Testing Steps
1. **Enable Notifications**:
   - Go to Security Settings → Authentication
   - Enable "Login Notifications" toggle

2. **Test New Device Alert**:
   - Sign out from current device
   - Open incognito/private browser
   - Sign in with your credentials
   - Check email for new device alert

3. **Test Failed Login Alert**:
   - Attempt login with wrong password
   - Verify failed login is tracked
   - Check if notification is sent (if enabled)

4. **Test Trusted Device Login**:
   - Enable "Remember Device" during 2FA
   - Sign out and sign back in
   - Verify trusted device login is tracked

### Automated Testing
```typescript
// Example test cases
describe('Login Notifications', () => {
  test('tracks new device login', async () => {
    const event = await loginEventTracker.trackSuccessfulLogin(
      businessId, userId, true, false
    );
    expect(event.eventType).toBe('login_new_device');
  });

  test('sends email notification for new device', async () => {
    const notification = await sendLoginNotification({
      type: 'new_device',
      businessId,
      userId,
      emailContent: deviceInfo
    });
    expect(notification.emailSent).toBe(true);
  });

  test('respects business notification settings', async () => {
    const settings = await getNotificationSettings(businessId);
    expect(settings.newDeviceAlerts).toBe(true);
  });
});
```

## 🔍 Troubleshooting

### Common Issues

#### **Notifications Not Sending**
- **Check**: Login notifications are enabled in settings
- **Verify**: Business has valid email configuration
- **Confirm**: User email exists in Supabase auth
- **Review**: API logs for notification errors

#### **Events Not Tracking**
- **Check**: Database tables exist and have correct permissions
- **Verify**: RLS policies are properly configured
- **Confirm**: Business ID matches owner ID
- **Review**: Console logs for tracking errors

#### **Email Delivery Issues**
- **Check**: Email service configuration
- **Verify**: SMTP settings and credentials
- **Confirm**: Email templates are properly formatted
- **Review**: Email service logs and delivery status

### Debug Steps
1. **Check Database**: Verify tables exist and have data
2. **Review API Logs**: Check for errors in login events API
3. **Test Email Service**: Verify email sending functionality
4. **Check Permissions**: Ensure RLS policies are working
5. **Monitor Console**: Look for JavaScript errors in browser

## 📊 Monitoring

### Metrics to Track
- **Notification Success Rate**: Percentage of emails delivered
- **Event Tracking Accuracy**: Login events properly logged
- **User Engagement**: How users respond to alerts
- **Security Impact**: Reduction in suspicious activity
- **System Performance**: API response times and reliability

### Database Queries
```sql
-- Recent login events
SELECT event_type, device_info, location_info, created_at 
FROM login_events 
WHERE business_id = 'your-business-id'
ORDER BY created_at DESC 
LIMIT 10;

-- Notification delivery status
SELECT notification_type, email_sent, created_at 
FROM login_notifications 
WHERE business_id = 'your-business-id'
ORDER BY created_at DESC;

-- Device login patterns
SELECT device_fingerprint, COUNT(*) as login_count, 
       MIN(created_at) as first_login, MAX(created_at) as last_login
FROM login_events 
WHERE business_id = 'your-business-id' AND success = true
GROUP BY device_fingerprint
ORDER BY login_count DESC;
```

## 🚀 Production Deployment

### Environment Setup
1. **Database Migration**: Run the login notifications migration
2. **Email Service**: Configure production email service (SendGrid, AWS SES, etc.)
3. **API Endpoints**: Ensure all login notification APIs are deployed
4. **Monitoring**: Enable logging and alerting for production

### Email Service Integration
For production, integrate with a professional email service:

#### **SendGrid Integration**
```typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendEmailNotification(emailData: any) {
  const msg = {
    to: emailData.to,
    from: 'security@yourbusiness.com',
    subject: emailData.subject,
    html: emailData.html,
    text: emailData.text
  };

  try {
    await sgMail.send(msg);
    return true;
  } catch (error) {
    console.error('SendGrid error:', error);
    return false;
  }
}
```

#### **AWS SES Integration**
```typescript
import AWS from 'aws-sdk';

const ses = new AWS.SES({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

async function sendEmailNotification(emailData: any) {
  const params = {
    Source: 'security@yourbusiness.com',
    Destination: { ToAddresses: [emailData.to] },
    Message: {
      Subject: { Data: emailData.subject },
      Body: {
        Html: { Data: emailData.html },
        Text: { Data: emailData.text }
      }
    }
  };

  try {
    await ses.sendEmail(params).promise();
    return true;
  } catch (error) {
    console.error('AWS SES error:', error);
    return false;
  }
}
```

### Security Checklist
- [ ] Database RLS policies are enabled
- [ ] API endpoints require authentication
- [ ] Email service is properly configured
- [ ] Notification settings are secure
- [ ] Audit logging is enabled
- [ ] Data retention policies are set
- [ ] Privacy compliance is maintained

## 🔗 Integration Examples

### With Trusted Devices
```typescript
// During login, check device trust status
const isTrusted = await isDeviceTrusted(userId);
const isNewDevice = !isTrusted;

// Track login event with device information
await loginEventTracker.trackSuccessfulLogin(
  businessId,
  userId,
  isNewDevice,
  isTrusted
);

// Send notification if new device
if (isNewDevice && notificationSettings.newDeviceAlerts) {
  await sendLoginNotification({
    type: 'new_device',
    businessId,
    userId,
    emailContent: deviceInfo
  });
}
```

### With 2FA
```typescript
// Track 2FA events
await loginEventTracker.track2FAEvent(businessId, userId, true);

// Send notification for 2FA changes
if (notificationSettings.securityAlerts) {
  await sendLoginNotification({
    type: 'security_change',
    businessId,
    userId,
    emailContent: { change: '2fa_enabled' }
  });
}
```

### With Login Flow
```typescript
// Enhanced login security with notifications
async function secureLogin(email, password) {
  const loginResult = await signIn(email, password);
  
  if (loginResult.success) {
    // Track successful login
    await loginEventTracker.trackSuccessfulLogin(
      businessId, userId, isNewDevice, isTrusted
    );
    
    // Send appropriate notifications
    if (isNewDevice) {
      await sendNewDeviceAlert(businessId, userId, deviceInfo);
    }
    
    return { success: true };
  } else {
    // Track failed login
    await loginEventTracker.trackFailedLogin(
      businessId, userId, loginResult.error
    );
    
    // Send failed login alert if threshold exceeded
    if (shouldSendFailedLoginAlert(businessId, userId)) {
      await sendFailedLoginAlert(businessId, userId, deviceInfo);
    }
    
    return { success: false, error: loginResult.error };
  }
}
```

## 📚 Advanced Features

### Smart Notifications
- **Intelligent Filtering**: Reduce notification noise
- **Context Awareness**: Consider user behavior patterns
- **Risk Scoring**: Prioritize high-risk alerts
- **User Preferences**: Allow users to customize alerts

### Enterprise Features
- **Admin Dashboard**: Monitor all business notifications
- **Bulk Operations**: Manage notifications across users
- **Compliance Reporting**: Generate security audit reports
- **Integration APIs**: Connect with security tools

### Analytics & Insights
- **Login Patterns**: Identify normal vs. suspicious behavior
- **Device Distribution**: Understand user device usage
- **Geographic Analysis**: Monitor login locations
- **Security Trends**: Track security improvements over time

---

## 🎯 Next Steps

1. **Run the database migration**
2. **Test the notification system**
3. **Configure email service**
4. **Customize notification settings**
5. **Monitor and optimize**

Your Login Notifications system is now ready to provide enterprise-grade security monitoring with professional email alerts! 🔔✨

## 🔗 Related Documentation
- [Trusted Devices Setup Guide](./TRUSTED-DEVICES-SETUP-GUIDE.md)
- [2FA Setup Guide](./2FA-SETUP-GUIDE.md)
- [Magic Link Setup Guide](./MAGIC-LINK-SETUP-GUIDE.md)
- [Security Settings Guide](./SECURITY-SETTINGS-GUIDE.md) 