# 📧 SendGrid Quick Setup

## 🚀 3-Step Setup

### Step 1: Get SendGrid API Key
1. **Go to [SendGrid](https://sendgrid.com/)** and sign up
2. **Go to Settings** → **API Keys**
3. **Create API Key** with "Full Access"
4. **Copy the key** (starts with `SG.`)

### Step 2: Verify Sender
1. **Go to Settings** → **Sender Authentication**
2. **Click "Verify a Single Sender"**
3. **Enter your email** and business details
4. **Check your email** and click verification link

### Step 3: Configure Your App
Run the setup script:
```bash
node scripts/setup-sendgrid.js
```

Or manually update `.env.local`:
```bash
SENDGRID_API_KEY=SG.your_actual_api_key_here
NOTIFICATION_FROM_EMAIL=noreply@yourdomain.com
NOTIFICATION_REPLY_TO=support@yourdomain.com
```

## 🧪 Test It
1. **Restart server**: `npm run dev`
2. **Go to Settings** → **Notifications**
3. **Enter your email** and click "Send Test Notification"
4. **Check your email** (and spam folder)

## ✅ Success!
You should see:
- **Email Notifications**: ✅ **Configured**
- **Provider**: **SendGrid**

## 📊 Free Tier Limits
- **100 emails/day**
- **40,000 emails** first 30 days
- **Unlimited** for verified domains

## 🔧 Troubleshooting
- **API Key**: Must start with `SG.`
- **Sender**: Must be verified in SendGrid
- **Spam**: Check spam folder, use verified domain
- **Limits**: Check daily email limit

## 📚 Full Guide
See `SENDGRID-EMAIL-SETUP.md` for detailed instructions.

Your email notifications are ready! 📧✨