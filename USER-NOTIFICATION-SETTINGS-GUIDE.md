# 👥 User Notification Settings Guide

## 🎯 How It Works

### Your Gmail SMTP Setup (For System Emails)
- **Your Gmail** = Used to SEND emails FROM your business
- **User emails** = Where emails are SENT TO (your customers)
- **Each user** = Can configure their own notification preferences

## 📧 Email Flow Example

```
Your Business (noreply@yourbusiness.com) 
    ↓ Sends via Gmail SMTP
Customer Email (customer@gmail.com)
    ↓ Customer receives
Booking confirmation, reminders, etc.
```

## 🔧 Two-Part Setup

### Part 1: Your Business Email (Gmail SMTP)
This is what we just set up - your Gmail sends emails on behalf of your business.

### Part 2: User Notification Preferences
Each user can configure:
- ✅ **Email notifications** (on/off)
- ✅ **Push notifications** (on/off) 
- ✅ **SMS notifications** (on/off)
- ✅ **Which types** of notifications they want
- ✅ **Quiet hours** for notifications

## 🎛️ User Settings Interface

When users sign up, they'll see:

### Notification Channels
- 📧 **Email Notifications** - Toggle on/off
- 🔔 **Push Notifications** - Subscribe/unsubscribe
- 📱 **SMS Notifications** - Toggle on/off (if configured)
- 💬 **Slack Notifications** - Toggle on/off (if configured)

### Notification Types
- ✅ **Booking Confirmations** - When they book appointments
- ✅ **Booking Reminders** - 24h, 1h, 30min before
- ✅ **Cancellation Notifications** - When appointments are cancelled
- ✅ **Security Alerts** - Login notifications, etc.
- ✅ **Marketing Emails** - Promotional content (optional)

### Timing Controls
- ⏰ **Quiet Hours** - No notifications 10 PM - 8 AM
- 🌍 **Business Hours Only** - Only during your business hours
- 📅 **Custom Schedules** - User-defined notification times

## 🚀 How to Set This Up

### Step 1: Configure Your Business Email (Gmail SMTP)

Let's set up your Gmail to send emails FROM your business:

```bash
# Run this to configure your business email
node scripts/setup-gmail-smtp.js
```

This sets up:
- **From Email**: `noreply@yourbusiness.com` (or your Gmail)
- **Reply-To**: `support@yourbusiness.com` (or your Gmail)
- **SMTP Server**: Gmail's servers

### Step 2: User Registration Flow

When users sign up, they'll see:

```typescript
// Example user notification preferences
const userPreferences = {
  email: {
    enabled: true,
    address: "customer@gmail.com", // Their email
    types: ["booking_confirmation", "booking_reminder"],
    quietHours: { enabled: true, start: "22:00", end: "08:00" }
  },
  push: {
    enabled: true,
    deviceTokens: ["device_token_123"],
    types: ["booking_confirmation", "security_alert"]
  },
  sms: {
    enabled: false,
    phone: "+1234567890",
    types: ["urgent_reminder"]
  }
}
```

### Step 3: Sending Notifications

When you send a notification:

```typescript
// Send to user's email (not yours)
await notificationService.sendNotification({
  type: 'booking_confirmation',
  recipient: {
    email: user.email, // Customer's email
    deviceTokens: user.deviceTokens // Customer's devices
  },
  businessId: businessId,
  businessName: "Your Business Name",
  data: bookingData,
  channels: {
    email: user.preferences.email.enabled,
    push: user.preferences.push.enabled
  }
});
```

## 🎯 User Experience

### During Signup
1. **User enters their email** (e.g., `customer@gmail.com`)
2. **User chooses notification preferences**:
   - ✅ Email notifications
   - ✅ Push notifications (if they allow)
   - ❌ SMS notifications
3. **User sets quiet hours** (optional)
4. **User chooses notification types** they want

### When They Book
1. **System sends email** FROM your business TO their email
2. **Email goes to** `customer@gmail.com` (their email)
3. **Email appears to come from** `noreply@yourbusiness.com` (your business)
4. **They receive push notification** (if enabled)

### In Their Settings
Users can later:
- ✅ **Change notification preferences**
- ✅ **Subscribe/unsubscribe** from push notifications
- ✅ **Update quiet hours**
- ✅ **Choose which types** of notifications to receive
- ✅ **Unsubscribe** from marketing emails

## 🔧 Technical Implementation

### User Notification Preferences Table
```sql
CREATE TABLE user_notification_preferences (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  email_enabled BOOLEAN DEFAULT true,
  email_address TEXT,
  push_enabled BOOLEAN DEFAULT false,
  device_tokens TEXT[],
  sms_enabled BOOLEAN DEFAULT false,
  phone_number TEXT,
  notification_types TEXT[],
  quiet_hours JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Sending Notifications
```typescript
// Get user preferences
const preferences = await getUserNotificationPreferences(userId);

// Send based on their preferences
await notificationService.sendNotification({
  type: 'booking_confirmation',
  recipient: {
    email: preferences.email_address,
    deviceTokens: preferences.device_tokens
  },
  channels: {
    email: preferences.email_enabled,
    push: preferences.push_enabled,
    sms: preferences.sms_enabled
  }
});
```

## 🎉 Benefits

### For You (Business Owner)
- ✅ **Professional emails** sent from your business
- ✅ **Users control** their own preferences
- ✅ **Compliance** with email laws (unsubscribe options)
- ✅ **Better engagement** (users choose what they want)

### For Users (Customers)
- ✅ **Control their notifications** (on/off, types, timing)
- ✅ **Receive emails** at their own email address
- ✅ **Push notifications** on their devices
- ✅ **Respect their preferences** (quiet hours, etc.)

## 🚀 Ready to Set Up?

1. **Configure your business email** (Gmail SMTP):
   ```bash
   node scripts/setup-gmail-smtp.js
   ```

2. **Users will automatically get**:
   - Their own notification preferences
   - Emails sent to their email address
   - Push notification subscriptions
   - Full control over their settings

This way, **your Gmail sends emails FROM your business TO each user's email address**, and **each user controls their own notification preferences**! 🎯