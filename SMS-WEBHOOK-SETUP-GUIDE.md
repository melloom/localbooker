# 🔗 SMS Webhook Setup Guide

Set up webhooks to receive SMS delivery status and replies in your Schedulely app!

## 📁 Environment File Configuration

### ✅ Correct File Name: `.env.local`

Your environment file should be named **`.env.local`** (which you already have). This is the correct naming convention:

```
.env.local          ← Your main config file ✅
.env.development    ← Development overrides
.env.production     ← Production overrides  
.env                ← Default fallback
```

## 🔗 Webhook Setup for SMS Chef

### 1. **Webhook Endpoint Created**
Your app now has a webhook endpoint at:
```
POST http://localhost:8080/api/sms/webhook
```

### 2. **Environment Configuration**
Added to your `.env.local`:
```env
# SMS Chef Configuration (FREE - No Android Required)
SMSCHEF_API_KEY=2c3f536daba7a1321d6efa2cf5283674ce8ac55f

# SMS Chef Webhook URL
SMSCHEF_WEBHOOK_URL=http://localhost:8080/api/sms/webhook
```

### 3. **Configure Webhook in SMS Chef Dashboard**

1. **Login to SMS Chef**: Go to [https://smschef.com/dashboard](https://smschef.com/dashboard)
2. **Go to Webhooks**: Find the "Webhooks" or "API" section
3. **Add Webhook URL**: 
   - **Development**: `http://localhost:8080/api/sms/webhook`
   - **Production**: `https://yourdomain.com/api/sms/webhook`
4. **Select Events**:
   - ✅ `message.sent` - SMS sent successfully
   - ✅ `message.delivered` - SMS delivered to recipient
   - ✅ `message.failed` - SMS failed to send
   - ✅ `message.received` - SMS reply received

## 📱 Webhook Events Your App Handles

### ✅ **Message Sent**
```json
{
  "event": "message.sent",
  "data": {
    "message_id": "msg_123",
    "to": "+1234567890",
    "status": "sent"
  }
}
```

### ✅ **Message Delivered**
```json
{
  "event": "message.delivered", 
  "data": {
    "message_id": "msg_123",
    "to": "+1234567890",
    "status": "delivered"
  }
}
```

### ✅ **Message Failed**
```json
{
  "event": "message.failed",
  "data": {
    "message_id": "msg_123", 
    "to": "+1234567890",
    "status": "failed",
    "error": "Invalid phone number"
  }
}
```

### ✅ **Message Received (Reply)**
```json
{
  "event": "message.received",
  "data": {
    "message_id": "msg_456",
    "from": "+1234567890",
    "message": "Thanks for the reminder!",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

## 🚀 Testing Your Webhook

### 1. **Start Your Development Server**
```bash
npm run dev
```

### 2. **Test Webhook Endpoint**
```bash
curl -X POST http://localhost:8080/api/sms/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "event": "message.sent",
    "data": {
      "message_id": "test_123",
      "to": "+1234567890",
      "status": "sent"
    }
  }'
```

### 3. **Check Console Logs**
You should see:
```
SMS Webhook received: { event: 'message.sent', data: {...} }
✅ SMS sent successfully: { message_id: 'test_123', ... }
```

## 🔧 Production Setup

### For Production Deployment:

1. **Update Webhook URL** in your `.env.local`:
   ```env
   SMSCHEF_WEBHOOK_URL=https://yourdomain.com/api/sms/webhook
   ```

2. **Update SMS Chef Dashboard** with your production URL

3. **Deploy Your App** to your hosting platform

## 📊 Webhook Benefits

### ✅ **Real-time Status Updates**
- Know when SMS is sent, delivered, or failed
- Update your database with delivery status
- Provide better user experience

### ✅ **Handle SMS Replies**
- Receive customer responses
- Process booking confirmations
- Handle cancellation requests

### ✅ **Error Handling**
- Get notified of failed messages
- Retry failed SMS automatically
- Improve delivery rates

## 🛠️ Advanced Webhook Features

### Database Integration
Update your database when webhooks are received:

```javascript
// In your webhook handler
case 'message.delivered':
  await updateBookingStatus(data.message_id, 'sms_delivered');
  break;
```

### Notification Updates
Notify users of SMS status:

```javascript
case 'message.failed':
  await notifyUser(data.to, 'SMS delivery failed');
  break;
```

### Analytics
Track SMS performance:

```javascript
case 'message.sent':
  await logSMSEvent('sent', data);
  break;
```

## 🔍 Troubleshooting

### Common Issues

**Webhook not receiving events?**
- Check SMS Chef dashboard webhook configuration
- Verify webhook URL is accessible
- Check server logs for errors

**Webhook URL not accessible?**
- Use ngrok for local testing: `ngrok http 8080`
- Update webhook URL in SMS Chef dashboard
- Check firewall/network settings

**Events not processing?**
- Check webhook endpoint logs
- Verify JSON payload format
- Test with curl command

### Debug Mode
Enable detailed webhook logging:
```javascript
console.log('Webhook payload:', JSON.stringify(body, null, 2));
```

## 🎉 Success!

Your SMS webhook setup is complete! You now have:

- ✅ **Webhook endpoint** at `/api/sms/webhook`
- ✅ **Environment configuration** in `.env.local`
- ✅ **Event handling** for all SMS statuses
- ✅ **Reply processing** for customer responses
- ✅ **Error handling** for failed messages

## 🔗 Useful Links

- **SMS Chef Dashboard**: https://smschef.com/dashboard
- **Webhook Documentation**: https://smschef.com/api/webhooks
- **Your Webhook Endpoint**: http://localhost:8080/api/sms/webhook

---

**🎯 Your SMS notifications now have full webhook support for real-time status updates!**