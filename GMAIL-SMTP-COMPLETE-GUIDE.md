# 📧 Gmail SMTP Complete Setup Guide

## 🚨 Current Issue
Your email notifications are showing as "Not Configured" because no email provider is set up yet. Let's fix this with Gmail SMTP (100% FREE).

## 🎯 What We'll Do
1. Set up Gmail SMTP (completely free)
2. Configure your app to use Gmail
3. Test email notifications
4. Fix the "Not Configured" status

## 📋 Prerequisites
- Gmail account (any Gmail address)
- 5 minutes of your time
- No money required! 💰

## 🚀 Step-by-Step Setup

### Step 1: Enable 2-Factor Authentication on Gmail

1. **Go to Google Account Security**
   - Open: https://myaccount.google.com/security
   - Sign in with your Gmail account

2. **Enable 2-Step Verification**
   - Look for "2-Step Verification" section
   - Click "Get started" if not already enabled
   - Follow the setup process (usually involves phone verification)

3. **Verify it's enabled**
   - You should see "2-Step Verification: On" in green

### Step 2: Generate App Password

1. **Go to App Passwords**
   - In the same security page, look for "App passwords"
   - Click on it

2. **Generate New Password**
   - Click "Select app" → Choose "Mail"
   - Click "Select device" → Choose "Other" → Type "Schedulely Business"
   - Click "Generate"

3. **Copy the Password**
   - You'll see a 16-character password like: `abcd efgh ijkl mnop`
   - **IMPORTANT**: Copy this password (you won't see it again!)
   - Remove the spaces: `abcdefghijklmnop`

### Step 3: Configure Your App

#### Option A: Use the Setup Script (Easiest)
```bash
node scripts/setup-gmail-smtp.js
```

#### Option B: Manual Configuration
1. **Open your `.env.local` file**
2. **Add these lines**:
   ```bash
   # Email Configuration - Gmail SMTP (Free)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-character-app-password
   
   # Notification Settings
   NOTIFICATION_FROM_EMAIL=your-email@gmail.com
   NOTIFICATION_REPLY_TO=your-email@gmail.com
   ```

3. **Replace the values**:
   - `your-email@gmail.com` → Your actual Gmail address
   - `your-16-character-app-password` → The password you copied

### Step 4: Test the Configuration

1. **Restart your development server**
   ```bash
   npm run dev
   ```

2. **Go to your app**
   - Open: http://localhost:3000
   - Go to Settings → Notifications

3. **Check the status**
   - You should now see: "Email Notifications: ✅ Configured"
   - Provider should show: "SMTP"

4. **Send a test email**
   - Enter your email address in the test section
   - Click "Send Test Notification"
   - Check your email (and spam folder)

## 🔧 Troubleshooting

### Issue: "Invalid credentials"
**Solution**: 
- Double-check your app password (16 characters, no spaces)
- Make sure 2-factor authentication is enabled
- Try generating a new app password

### Issue: "Connection refused"
**Solution**:
- Check your internet connection
- Verify SMTP settings:
  - Host: smtp.gmail.com
  - Port: 587
  - Security: TLS

### Issue: "Emails going to spam"
**Solution**:
- Check your spam folder
- Mark emails as "Not spam"
- Use a business email for better deliverability

### Issue: Still showing "Not Configured"
**Solution**:
- Restart your development server
- Check `.env.local` file has correct values
- Make sure there are no extra spaces or quotes

## 📊 What You Get

### Gmail SMTP Benefits:
- ✅ **Completely FREE** - No costs ever
- ✅ **500 emails per day** - More than enough for small businesses
- ✅ **Reliable delivery** - Google's infrastructure
- ✅ **Easy setup** - Just Gmail + app password
- ✅ **No signup required** - Use existing Gmail

### Email Types You Can Send:
- ✅ Booking confirmations
- ✅ Booking reminders
- ✅ Cancellation notifications
- ✅ Security alerts
- ✅ Marketing emails
- ✅ And much more!

## 🎯 Expected Results

After setup, you should see:
- **Email Notifications**: ✅ **Configured**
- **Provider**: **SMTP**
- **Test emails working**
- **No more "Not Configured" status**

## 🚨 Important Notes

### Security:
- **Never share your app password**
- **Don't commit it to version control**
- **Use environment variables only**

### Limits:
- **500 emails per day** (Gmail limit)
- **May go to spam initially**
- **Consider upgrading for high volume**

### Best Practices:
- **Use business email** for better deliverability
- **Include unsubscribe links**
- **Avoid spam trigger words**
- **Test regularly**

## 🎉 Success!

Once configured, your app will automatically send professional email notifications for all business activities. The "Not Configured" status will be fixed, and you'll have a fully functional email system for FREE!

## 📞 Need Help?

If you run into issues:
1. **Check the troubleshooting section above**
2. **Verify your Gmail settings**
3. **Restart your development server**
4. **Check the browser console for errors**

Your email notifications are now ready to go! 📧✨