# Google Calendar Integration Setup Guide

This guide will walk you through setting up Google Calendar integration to sync your appointments automatically.

## Prerequisites

1. **Google Account** with access to Google Calendar
2. **Google Cloud Project** (free tier available)
3. **Domain/URL** for your application (for OAuth redirects)

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a project"** → **"New Project"**
3. Enter a project name (e.g., "Schedulely Calendar Integration")
4. Click **"Create"**

## Step 2: Enable Google Calendar API

1. In your project, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google Calendar API"**
3. Click on it and press **"Enable"**

## Step 3: Create OAuth 2.0 Credentials

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"Create Credentials"** → **"OAuth 2.0 Client IDs"**
3. If prompted, configure the OAuth consent screen:
   - **User Type**: External
   - **App name**: Your business name
   - **User support email**: Your email
   - **Developer contact information**: Your email
   - **Scopes**: Add `https://www.googleapis.com/auth/calendar` and `https://www.googleapis.com/auth/calendar.events`
4. Click **"Save and Continue"** through the remaining steps
5. Back in Credentials, click **"Create Credentials"** → **"OAuth 2.0 Client IDs"**
6. Choose **"Web application"** as application type
7. **Name**: "Schedulely Web Client"
8. **Authorized redirect URIs**:
   - Development: `http://localhost:3000/api/auth/google/callback`
   - Production: `https://yourdomain.com/api/auth/google/callback`
9. Click **"Create"**
10. Copy the **Client ID** and **Client Secret**

## Step 4: Environment Configuration

1. Copy `env.template` to `.env.local` if you haven't already
2. Add your Google credentials:

```env
# Google Calendar Integration
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. For production, update `NEXT_PUBLIC_APP_URL` to your actual domain

## Step 5: Install Dependencies

Make sure you have the required packages:

```bash
npm install googleapis google-auth-library
```

## Step 6: Test the Integration

1. Start your development server: `npm run dev`
2. Go to your dashboard → Settings → Integrations
3. Click **"Connect"** next to Google Calendar
4. You should be redirected to Google's OAuth consent screen
5. Grant permissions to your app
6. You'll be redirected back to your dashboard

## Step 7: Database Setup (Optional but Recommended)

To store user tokens securely, create this table in your database:

```sql
-- Create integration_credentials table
CREATE TABLE IF NOT EXISTS integration_credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  integration_name VARCHAR(50) NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(business_id, integration_name)
);

-- Create index for faster lookups
CREATE INDEX idx_integration_credentials_business_integration 
ON integration_credentials(business_id, integration_name);
```

## Step 8: Update the OAuth Callback (If Using Database)

If you want to store tokens in your database, update the callback route:

```typescript
// In src/app/api/auth/google/callback/route.ts
// Replace the TODO section with:

// Get the authenticated user's business ID
const businessId = getBusinessIdFromSession(request); // Implement this based on your auth system

// Store tokens in database
await storeIntegrationCredentials({
  businessId,
  integrationName: 'google_calendar',
  accessToken: tokens.access_token,
  refreshToken: tokens.refresh_token,
  expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
  metadata: {
    scope: tokens.scope,
    token_type: tokens.token_type
  }
});
```

## Step 9: Automatic Sync Setup

To automatically sync appointments, you can:

1. **Sync on appointment creation/update**:
   ```typescript
   // In your appointment creation/update logic
   try {
     await fetch('/api/integrations/google-calendar/sync', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
         action: 'create', // or 'update'
         appointment: {
           summary: 'Appointment with ' + customerName,
           description: serviceDescription,
           start: { dateTime: startTime, timeZone: 'UTC' },
           end: { dateTime: endTime, timeZone: 'UTC' },
           attendees: [{ email: customerEmail }]
         }
       })
     });
   } catch (error) {
     console.error('Failed to sync with Google Calendar:', error);
   }
   ```

2. **Sync on appointment deletion**:
   ```typescript
   // When deleting an appointment
   await fetch('/api/integrations/google-calendar/sync', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       action: 'delete',
       appointment: { id: googleCalendarEventId }
     })
   });
   ```

## Step 10: Production Deployment

1. **Update redirect URIs** in Google Cloud Console to your production domain
2. **Set environment variables** in your production environment
3. **Ensure HTTPS** is enabled (required for OAuth)
4. **Test the complete flow** in production

## Troubleshooting

### Common Issues:

1. **"redirect_uri_mismatch" error**:
   - Double-check your redirect URIs in Google Cloud Console
   - Ensure exact match including protocol (http vs https)

2. **"invalid_client" error**:
   - Verify your Client ID and Client Secret
   - Check that you're using the correct credentials

3. **"access_denied" error**:
   - User may have denied permissions
   - Check OAuth consent screen configuration

4. **"invalid_grant" error**:
   - Authorization code may have expired
   - Try the OAuth flow again

### Debug Mode:

Enable detailed logging by adding to your `.env.local`:
```env
DEBUG=googleapis:*
```

## Security Best Practices

1. **Never expose Client Secret** in client-side code
2. **Store tokens securely** in your database
3. **Implement token refresh** logic
4. **Use HTTPS** in production
5. **Validate user permissions** before syncing
6. **Implement rate limiting** for API calls

## Next Steps

After successful setup:

1. **Test appointment creation** and verify it appears in Google Calendar
2. **Test appointment updates** and verify changes sync
3. **Test appointment deletion** and verify removal from Google Calendar
4. **Configure sync preferences** (which calendars, sync direction, etc.)
5. **Set up error notifications** for failed syncs
6. **Monitor API usage** in Google Cloud Console

## Support Resources

- [Google Calendar API Documentation](https://developers.google.com/calendar)
- [Google OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Google APIs Explorer](https://developers.google.com/apis-explorer/)

## Testing

Use these test scenarios:

1. **Create appointment** → Check Google Calendar
2. **Update appointment time** → Verify sync
3. **Cancel appointment** → Verify removal
4. **Multiple appointments** → Check all sync correctly
5. **Different time zones** → Verify proper conversion
6. **Recurring appointments** → Test series creation

Your Google Calendar integration should now be fully functional! 🎉 