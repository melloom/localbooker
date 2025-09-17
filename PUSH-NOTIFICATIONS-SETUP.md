# 🔔 Push Notifications Setup Guide

## Quick Setup

### 1. Run the Setup Script
```bash
node scripts/setup-push-notifications.js
```

This script will:
- Install the `web-push` package
- Generate VAPID keys
- Add them to your `.env.local` file
- Create the necessary directories

### 2. Restart Your Development Server
```bash
npm run dev
```

### 3. Test Push Notifications
1. Go to **Settings → Notifications**
2. Scroll down to **Push Notification Setup**
3. Click **Subscribe to Push Notifications**
4. Allow notifications when prompted
5. Click **Test Notification** to verify it works

## Manual Setup (Alternative)

### 1. Install web-push
```bash
npm install web-push
```

### 2. Generate VAPID Keys
```bash
node scripts/generate-vapid-keys.js
```

### 3. Add to .env.local
```bash
VAPID_PUBLIC_KEY=your_public_key_here
VAPID_PRIVATE_KEY=your_private_key_here
```

## Browser Support

### ✅ Fully Supported
- **Chrome** (Desktop & Mobile)
- **Edge** (Desktop & Mobile)
- **Safari** (Desktop & Mobile) - iOS 16.4+

### ⚠️ Limited Support
- **Firefox** - Basic support, some features may not work
- **Opera** - Similar to Chrome

### ❌ Not Supported
- **Internet Explorer**
- **Older browsers** without service worker support

## Testing

### 1. Browser Console
Open browser developer tools and check for any errors in the console.

### 2. Service Worker
- Go to **Application** tab in Chrome DevTools
- Check **Service Workers** section
- Verify the service worker is active

### 3. Push Notifications
- Go to **Application** tab in Chrome DevTools
- Check **Push Messaging** section
- Verify your subscription is listed

## Troubleshooting

### Permission Denied
1. Click the notification icon in your browser's address bar
2. Select "Allow" for notifications
3. Refresh the page and try again

### Service Worker Not Working
1. Check if HTTPS is enabled (required for push notifications)
2. Clear browser cache and cookies
3. Restart your development server

### VAPID Keys Not Working
1. Verify keys are correctly added to `.env.local`
2. Restart your development server
3. Check for any typos in the environment variables

### Notifications Not Appearing
1. Check browser notification settings
2. Ensure Do Not Disturb is not enabled
3. Verify the service worker is active

## Production Deployment

### 1. Environment Variables
Make sure to set VAPID keys in your production environment:
```bash
VAPID_PUBLIC_KEY=your_production_public_key
VAPID_PRIVATE_KEY=your_production_private_key
```

### 2. HTTPS Required
Push notifications require HTTPS in production. Make sure your domain has a valid SSL certificate.

### 3. Service Worker
Ensure the service worker file (`/sw.js`) is accessible at your domain root.

## Advanced Configuration

### Custom Notification Icons
Add these files to your `public/` directory:
- `icon-192x192.png` (192x192 pixels)
- `icon-512x512.png` (512x512 pixels)
- `badge-72x72.png` (72x72 pixels)

### Notification Actions
The service worker supports custom actions for different notification types:
- **Booking Confirmations**: View Booking, Reschedule
- **Booking Reminders**: View Details, Get Directions
- **Security Alerts**: View Details

### Custom Notification Sounds
You can customize notification sounds by modifying the service worker.

## Security Considerations

### VAPID Keys
- Keep your private key secure
- Never commit private keys to version control
- Use different keys for development and production

### User Privacy
- Only send notifications when users have explicitly subscribed
- Provide easy unsubscribe options
- Respect user preferences and quiet hours

## Monitoring

### Delivery Tracking
Monitor notification delivery success rates in your application logs.

### User Engagement
Track which notification types users interact with most.

### Error Handling
Implement proper error handling for failed notifications.

## Support

If you encounter issues:

1. **Check the browser console** for error messages
2. **Verify environment variables** are set correctly
3. **Test in different browsers** to isolate issues
4. **Check the service worker** is active and working
5. **Review the setup guide** for any missed steps

## Next Steps

Once push notifications are working:

1. **Customize notification templates** for your business
2. **Set up notification scheduling** for reminders
3. **Implement user preferences** for notification types
4. **Add analytics** to track engagement
5. **Test on mobile devices** for full functionality

Your push notifications are now ready to keep your users engaged! 🎉