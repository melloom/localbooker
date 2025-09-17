# 📱 TextBee SMS Setup Guide - FREE SMS Service

Transform your Android device into a powerful SMS gateway for your Schedulely app - completely FREE!

## 🎯 Why TextBee?

- ✅ **100% FREE** - No credit card required
- ✅ **50 SMS/day, 300 SMS/month** on free plan
- ✅ **Uses your own Android device** - no third-party costs
- ✅ **Easy setup** - 5 minutes to get started
- ✅ **Reliable delivery** - direct from your phone
- ✅ **API integration** - works with your app

## 🚀 Quick Setup (5 Minutes)

### Step 1: Create TextBee Account
1. Go to [https://textbee.dev](https://textbee.dev)
2. Click "Get Started" 
3. Create your FREE account (no credit card needed)

### Step 2: Download Android App
1. Download "TextBee" from Google Play Store
2. Install on your Android device (Android 7.0+ required)

### Step 3: Generate API Key
1. Login to your TextBee dashboard
2. Go to "API Keys" section
3. Click "Generate New API Key"
4. Copy your API key

### Step 4: Connect Your Device
1. In your dashboard, go to "Devices"
2. Click "Add Device"
3. Scan the QR code with your TextBee app
4. Your device will be connected automatically
5. Copy your Device ID

### Step 5: Configure Your App
Run the setup script:
```bash
node scripts/setup-textbee-sms.js
```

Or manually add to your `.env.local`:
```env
# TextBee SMS Configuration (FREE)
TEXTBEE_API_KEY=your_api_key_here
TEXTBEE_DEVICE_ID=your_device_id_here
```

## 📊 Free Plan Limits

| Feature | Free Plan |
|---------|-----------|
| Daily SMS Limit | 50 messages |
| Monthly SMS Limit | 300 messages |
| Devices | 1 device |
| API Keys | 1 key |
| Support | Basic |

## 💰 Upgrade Options

### Pro Plan - $6.99/month
- ✅ Unlimited daily messages
- ✅ 5,000 messages/month
- ✅ Up to 5 devices
- ✅ Message templates
- ✅ Priority support

## 🔧 Technical Details

### API Endpoint
```
POST https://api.textbee.dev/api/v1/gateway/devices/{device_id}/send-sms
```

### Headers
```
x-api-key: your_api_key
Content-Type: application/json
```

### Request Body
```json
{
  "recipients": ["+1234567890"],
  "message": "Your message here"
}
```

## 🛠️ Integration with Schedulely

Your app is already configured to use TextBee! The SMS service will automatically:

1. **Check for TextBee credentials** in environment variables
2. **Send SMS via TextBee API** if configured
3. **Fallback to other methods** if TextBee fails
4. **Log all SMS activity** for debugging

## 📱 Device Requirements

### Android Device
- ✅ Android 7.0 or higher
- ✅ Internet connection (WiFi or mobile data)
- ✅ SMS capability
- ✅ Keep app running in background

### Network
- ✅ Stable internet connection
- ✅ Device must stay online
- ✅ App must remain active

## 🔍 Troubleshooting

### Common Issues

**SMS not sending?**
- Check if TextBee app is running
- Verify internet connection
- Check API key and device ID
- Review daily/monthly limits

**Device disconnected?**
- Re-scan QR code in dashboard
- Restart TextBee app
- Check device internet connection

**API errors?**
- Verify API key is correct
- Check device ID format
- Review rate limits

### Debug Mode
Enable debug logging in your app:
```javascript
console.log('SMS Provider:', smsService.getProvider());
```

## 📈 Usage Monitoring

### TextBee Dashboard
- Real-time message delivery status
- Usage statistics and limits
- Device connection status
- API call logs

### Your App Logs
```javascript
// SMS sending logs
console.log('SMS sent via TextBee:', result);
```

## 🔒 Security & Privacy

- ✅ **Your data stays on your device**
- ✅ **No third-party access to messages**
- ✅ **End-to-end encryption**
- ✅ **Open source** (transparent code)

## 🆘 Support

### TextBee Support
- 📧 Email: support@textbee.dev
- 📚 Documentation: https://api.textbee.dev
- 💬 Community: GitHub Issues

### Schedulely Support
- 📧 Check app logs for SMS errors
- 🔧 Verify environment variables
- 📱 Test with TextBee dashboard

## 🎉 Success!

Once configured, your Schedulely app will:
- ✅ Send booking confirmations via SMS
- ✅ Send appointment reminders
- ✅ Send cancellation notifications
- ✅ All completely FREE!

## 🔄 Alternative Free Options

If TextBee doesn't work for you:

### SMS Chef
- Website: https://smschef.com
- Free: 1,500 messages/month
- Uses your Android device

### FreeBulkSMS
- Website: https://freebulksmsonline.com
- Free: Limited messages
- Web-based interface

## 📝 Next Steps

1. **Test SMS functionality** in your app
2. **Monitor usage** in TextBee dashboard
3. **Set up notifications** for your business
4. **Upgrade to Pro** if you need more messages

---

**🎯 Ready to send FREE SMS notifications? Start with TextBee today!**

[Get Started with TextBee →](https://textbee.dev)