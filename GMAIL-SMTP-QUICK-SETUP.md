# 📧 Gmail SMTP Quick Setup (Step by Step)

## 🎯 **What This Does:**
- ✅ **Your Gmail** sends emails FROM your business
- ✅ **Customer emails** receive notifications at THEIR email address
- ✅ **Each user** controls their own notification preferences
- ✅ **Completely FREE** - 500 emails per day

## 🚀 **Step-by-Step Setup:**

### **Step 1: Get Gmail App Password (5 minutes)**

1. **Go to Google Account Security:**
   - Open: https://myaccount.google.com/security
   - Sign in with your Gmail account

2. **Enable 2-Step Verification:**
   - Look for "2-Step Verification" section
   - Click "Get started" if not already enabled
   - Follow the setup process (usually phone verification)

3. **Generate App Password:**
   - Go to "App passwords" section
   - Click "Select app" → Choose "Mail"
   - Click "Select device" → Choose "Other" → Type "Schedulely Business"
   - Click "Generate"
   - **Copy the 16-character password** (like: `abcd efgh ijkl mnop`)
   - **Remove spaces**: `abcdefghijklmnop`

### **Step 2: Update Your App Configuration**

Run this command:
```bash
node scripts/update-smtp-config.js
```

**Or manually update `.env.local`:**
```bash
# Replace these lines in your .env.local file:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password

NOTIFICATION_FROM_EMAIL=your-email@gmail.com
NOTIFICATION_REPLY_TO=your-email@gmail.com
```

### **Step 3: Test It**

1. **Restart your development server:**
   ```bash
   npm run dev
   ```

2. **Go to Settings → Notifications**
3. **Check status** - should show "Email Notifications: ✅ Configured"
4. **Send test email** - enter your email and click "Send Test Notification"
5. **Check your email** (and spam folder)

## 🎯 **How It Works:**

### **Email Flow:**
```
Your Business (your-email@gmail.com) 
    ↓ Sends via Gmail SMTP
Customer Email (customer@gmail.com)
    ↓ Customer receives
Booking confirmation, reminders, etc.
```

### **User Experience:**
1. **Customer signs up** with their email (e.g., `customer@gmail.com`)
2. **Customer chooses** notification preferences (email on/off, types, etc.)
3. **When they book** → System sends email FROM your business TO their email
4. **They receive** professional emails at their own email address
5. **They control** their own notification settings

## ✅ **Expected Results:**

After setup, you should see:
- **Email Notifications**: ✅ **Configured**
- **Provider**: **SMTP**
- **Test emails working**
- **No more "Not Configured" status**

## 🔧 **Troubleshooting:**

### **"Invalid credentials" error:**
- Double-check your app password (16 characters, no spaces)
- Make sure 2-factor authentication is enabled
- Try generating a new app password

### **Still showing "Not Configured":**
- Restart your development server
- Check `.env.local` file has correct values
- Make sure there are no extra spaces or quotes

### **Emails going to spam:**
- Check your spam folder
- Mark emails as "Not spam"
- Use a business email for better deliverability

## 🎉 **Benefits:**

### **For You (Business Owner):**
- ✅ **Professional emails** sent from your business
- ✅ **Completely FREE** - no costs ever
- ✅ **500 emails per day** - more than enough
- ✅ **Users control** their own preferences

### **For Your Customers:**
- ✅ **Receive emails** at their own email address
- ✅ **Control notifications** (on/off, types, timing)
- ✅ **Professional experience** with your business branding
- ✅ **Respect their preferences** (quiet hours, etc.)

## 🚀 **Ready to Set Up?**

Run this command to get started:
```bash
node scripts/update-smtp-config.js
```

This will give you **completely free email notifications** where:
- **Your Gmail** sends emails FROM your business
- **Customer emails** receive notifications at THEIR address
- **Each user** controls their own preferences

**Total cost: $0** 💰  
**Setup time: 5 minutes** ⏱️  
**Daily limit: 500 emails** 📧

Perfect for getting started! 🚀