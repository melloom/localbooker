# Integration Usage Guide

## Overview

This application includes a comprehensive integration system for connecting with external services. The integrations are designed to be used from **API routes** (server-side) rather than client components to ensure security and proper functionality.

## Architecture

### Client-Side (Safe)
- **IntegrationSettings.tsx** - UI component for managing integrations
- **IntegrationManager** - Client-safe manager that calls API routes
- **Status display** - Shows connection status and configuration

### Server-Side (Full Functionality)
- **Individual integration classes** - Full API functionality
- **API routes** - Handle OAuth, webhooks, and data sync
- **Database operations** - Store credentials and sync data

## Available Integrations

### 1. Calendar Integrations
- **Google Calendar** - OAuth-based calendar sync
- **Outlook Calendar** - Microsoft Graph API integration

### 2. Payment Integrations
- **Stripe** - Credit card processing
- **PayPal** - PayPal payment processing

### 3. Business Tools
- **QuickBooks** - Financial data sync
- **Mailchimp** - Email marketing automation

## Setup Instructions

### Step 1: Environment Variables
Copy `env.template` to `.env.local` and configure your API keys:

```env
# Google Calendar
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Outlook Calendar
OUTLOOK_CLIENT_ID=your_client_id
OUTLOOK_CLIENT_SECRET=your_client_secret

# Stripe
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# PayPal
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
PAYPAL_ENVIRONMENT=sandbox

# QuickBooks
QUICKBOOKS_CLIENT_ID=your_client_id
QUICKBOOKS_CLIENT_SECRET=your_client_secret

# Mailchimp
MAILCHIMP_API_KEY=your_api_key
MAILCHIMP_SERVER_PREFIX=us1
```

### Step 2: Developer Account Setup
Follow the detailed setup guide in `INTEGRATION-SETUP-GUIDE.md` for each service.

### Step 3: API Routes
The following API routes are available:

- `GET /api/integrations/test?name=IntegrationName` - Test integration connection
- `POST /api/integrations/sync` - Sync integration data
- `GET /api/auth/google/callback` - Google OAuth callback
- `GET /api/auth/outlook/callback` - Outlook OAuth callback
- `POST /api/webhooks/stripe` - Stripe webhook handler
- `POST /api/webhooks/paypal` - PayPal webhook handler

## Usage Examples

### Testing an Integration
```typescript
import { integrationManager } from '@/lib/integrations';

// Test Google Calendar connection
const isConnected = await integrationManager.testIntegration('Google Calendar');
console.log('Google Calendar connected:', isConnected);
```

### Syncing Data
```typescript
// Sync QuickBooks data
const result = await integrationManager.syncIntegration('QuickBooks', 'business-123');
console.log('Sync result:', result);
```

### Getting Integration Status
```typescript
// Get all integration statuses
const statuses = await integrationManager.initializeIntegrations();
statuses.forEach(status => {
  console.log(`${status.name}: ${status.connected ? 'Connected' : 'Not Connected'}`);
});
```

## Security Considerations

### API Keys
- **Never expose API keys** in client-side code
- **Use environment variables** for all sensitive data
- **Rotate keys regularly** for production use

### OAuth Flows
- **Implement state parameters** to prevent CSRF attacks
- **Store tokens securely** in your database
- **Implement token refresh** logic

### Webhooks
- **Verify webhook signatures** for all payment integrations
- **Use HTTPS** in production
- **Implement rate limiting** for webhook endpoints

## Database Schema

You'll need to create tables for storing integration data:

```sql
-- Integration credentials
CREATE TABLE integration_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES businesses(id),
  integration_name VARCHAR(50) NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(business_id, integration_name)
);

-- Integration settings
CREATE TABLE integration_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES businesses(id),
  integration_name VARCHAR(50) NOT NULL,
  enabled BOOLEAN DEFAULT false,
  settings JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(business_id, integration_name)
);
```

## Error Handling

### Common Issues
1. **Missing environment variables** - Check your `.env.local` file
2. **OAuth redirect URI mismatch** - Ensure exact match in developer console
3. **Webhook failures** - Check endpoint accessibility and signature verification
4. **Token expiration** - Implement automatic refresh logic

### Debug Mode
Enable debug logging:
```env
DEBUG=integrations:*
```

## Production Deployment

### Environment Setup
1. **Set all required environment variables** in your production environment
2. **Use production API keys** (not sandbox/test keys)
3. **Configure webhook URLs** for your production domain
4. **Enable HTTPS** for all webhook endpoints

### Monitoring
1. **Monitor webhook delivery** for payment integrations
2. **Track OAuth token refresh** success rates
3. **Monitor API rate limits** and usage
4. **Set up alerts** for integration failures

## Support

For integration-specific issues:
- **Google Calendar**: [Google Calendar API Documentation](https://developers.google.com/calendar)
- **Outlook**: [Microsoft Graph Documentation](https://docs.microsoft.com/en-us/graph/)
- **Stripe**: [Stripe Documentation](https://stripe.com/docs)
- **PayPal**: [PayPal Developer Documentation](https://developer.paypal.com/)
- **QuickBooks**: [QuickBooks API Documentation](https://developer.intuit.com/app/developer/qbo/docs/api)
- **Mailchimp**: [Mailchimp API Documentation](https://mailchimp.com/developer/)

## Next Steps

1. **Complete the setup** for each integration you want to use
2. **Test integrations** in development environment
3. **Implement OAuth flows** for calendar integrations
4. **Set up webhooks** for payment integrations
5. **Create database tables** for storing integration data
6. **Deploy to production** with proper environment configuration 