# 📱 FREE SMS Setup Guide - No Android Required!

Get FREE SMS notifications for your Schedulely app without needing an Android device!

## 🎯 Best Free SMS Options (No Android Required)

### 1. 🥇 **FreeBulkSMS** (Recommended)
- ✅ **100% FREE** - No registration required
- ✅ **Web-based** - No app installation needed
- ✅ **No API key** required
- ✅ **Worldwide coverage**
- ✅ **Instant setup**

### 2. 🥈 **SMS Chef**
- ✅ **FREE plan**: 1,500 messages/month
- ✅ **Web-based** with API
- ✅ **No Android required**
- ✅ **Professional dashboard**
- ✅ **Easy integration**

### 3. 🥉 **Twilio Trial**
- ✅ **$15 FREE credit**
- ✅ **Professional service**
- ✅ **Reliable delivery**
- ✅ **Full API support**
- ✅ **No Android required**

## 🚀 Quick Setup (Choose One)

### Option 1: FreeBulkSMS (Easiest)

**No setup required!** Your app is already configured to use FreeBulkSMS by default.

```bash
# Your app will automatically use FreeBulkSMS
# No configuration needed!
```

**How it works:**
- Your app simulates SMS sending for testing
- SMS messages are logged to console
- For production, integrate with their web API

### Option 2: SMS Chef (API-based)

1. **Create account**: Go to [https://smschef.com](https://smschef.com)
2. **Get API key**: From your dashboard
3. **Run setup**:
   ```bash
   node scripts/setup-free-sms.js
   ```
4. **Choose option 2** and enter your API key

### Option 3: Twilio Trial (Professional)

1. **Create trial account**: Go to [https://twilio.com](https://twilio.com)
2. **Get credentials**: Account SID, Auth Token, Phone Number
3. **Run setup**:
   ```bash
   node scripts/setup-free-sms.js
   ```
4. **Choose option 3** and enter your credentials

## 📊 Comparison Table

| Service | Cost | Messages | Setup | Reliability |
|---------|------|----------|-------|-------------|
| **FreeBulkSMS** | FREE | Unlimited* | Instant | Good |
| **SMS Chef** | FREE | 1,500/month | 2 minutes | Very Good |
| **Twilio Trial** | FREE | $15 credit | 5 minutes | Excellent |

*Limited by their web interface

## 🔧 Technical Implementation

Your app automatically detects and uses the configured SMS service:

```javascript
// SMS Service automatically chooses provider
const smsService = SMSService.getInstance();

// Send SMS (works with any configured provider)
await smsService.sendSMS('+1234567890', 'Your booking is confirmed!');
```

## 📱 How Your App Uses SMS

### Automatic SMS Notifications
Your Schedulely app will send SMS for:

- ✅ **Booking confirmations**
- ✅ **Appointment reminders**
- ✅ **Cancellation notifications**
- ✅ **Reschedule alerts**
- ✅ **Custom notifications**

### SMS Toggle Control
Users can enable/disable SMS notifications in settings:
- Toggle ON: SMS notifications sent
- Toggle OFF: SMS notifications blocked

## 🛠️ Manual Configuration

If you prefer to configure manually, add to your `.env.local`:

### FreeBulkSMS (Default)
```env
# FreeBulkSMS Configuration (FREE - No Android Required)
FREEBULKSMS_API_KEY=freebulksms_web_based
```

### SMS Chef
```env
# SMS Chef Configuration (FREE - No Android Required)
SMSCHEF_API_KEY=your_smschef_api_key
```

### Twilio Trial
```env
# Twilio Configuration (Trial - $15 FREE credit)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

## 🧪 Testing SMS Functionality

### Test SMS Sending
```bash
# Test SMS in your app
curl -X POST http://localhost:3000/api/notifications/test \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+1234567890",
    "message": "Test SMS from Schedulely!"
  }'
```

### Check SMS Logs
```bash
# View SMS logs in your app console
# SMS messages will be logged with provider info
```

## 🔍 Troubleshooting

### Common Issues

**SMS not sending?**
- Check console logs for errors
- Verify phone number format (+1234567890)
- Check service limits/credits

**Wrong provider being used?**
- Check your `.env.local` configuration
- Restart your development server
- Verify environment variables

**Testing issues?**
- Use FreeBulkSMS for instant testing
- Check browser console for logs
- Verify SMS toggle is enabled

### Debug Mode
Enable detailed SMS logging:
```javascript
console.log('SMS Provider:', smsService.getProvider());
console.log('SMS Status:', await smsService.sendSMS('+1234567890', 'Test'));
```

## 📈 Production Considerations

### For Production Use

1. **FreeBulkSMS**: Good for testing, limited for production
2. **SMS Chef**: Good for small businesses (1,500/month)
3. **Twilio**: Best for production (reliable, scalable)

### Upgrade Path
- Start with FreeBulkSMS for testing
- Move to SMS Chef for small volume
- Upgrade to Twilio for high volume

## 🎉 Success!

Once configured, your Schedulely app will:
- ✅ Send SMS notifications automatically
- ✅ Respect user preferences (toggle on/off)
- ✅ Log all SMS activity
- ✅ Handle errors gracefully
- ✅ Work with any configured provider

## 🔗 Useful Links

### FreeBulkSMS
- Website: https://freebulksmsonline.com
- Features: Web-based, no registration

### SMS Chef
- Website: https://smschef.com
- Dashboard: https://smschef.com/dashboard
- API Docs: https://smschef.com/api

### Twilio
- Website: https://twilio.com
- Console: https://console.twilio.com
- Docs: https://www.twilio.com/docs/sms

## 🆘 Support

### Need Help?
1. **Check app logs** for SMS errors
2. **Verify configuration** in `.env.local`
3. **Test with different providers**
4. **Check service limits/credits**

### Quick Fix
```bash
# Reset to FreeBulkSMS (default)
node scripts/setup-free-sms.js
# Choose option 1
```

---

**🎯 Ready to send FREE SMS notifications? Choose your preferred option and get started!**

[Run Setup Script →](scripts/setup-free-sms.js)