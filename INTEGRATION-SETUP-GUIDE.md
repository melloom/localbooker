# Integration Setup Guide

This guide will walk you through setting up all the integrations for your business scheduling application.

## Prerequisites

1. **Node.js and npm** installed
2. **Supabase account** for database and authentication
3. **Domain/URL** for your application (for OAuth redirects)

## Installation

First, install all required dependencies:

```bash
npm install
```

## Environment Configuration

1. Copy `env.template` to `.env.local`
2. Fill in all the required values (see sections below)

## 1. Google Calendar Integration

### Setup Steps:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Google Calendar API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
5. Choose **Web application** as application type
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/google/callback` (development)
   - `https://yourdomain.com/api/auth/google/callback` (production)
7. Copy the **Client ID** and **Client Secret**

### Environment Variables:
```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
```

## 2. Outlook Calendar Integration (Microsoft Graph)

### Setup Steps:
1. Go to [Azure Portal](https://portal.azure.com/)
2. Create a new **App Registration**
3. Add **Microsoft Graph** permissions:
   - `Calendars.ReadWrite`
   - `User.Read`
4. Go to **Authentication** → **Add platform** → **Web**
5. Add redirect URIs:
   - `http://localhost:3000/api/auth/outlook/callback` (development)
   - `https://yourdomain.com/api/auth/outlook/callback` (production)
6. Copy the **Application (client) ID** and **Client Secret**

### Environment Variables:
```env
OUTLOOK_CLIENT_ID=your_application_id_here
OUTLOOK_CLIENT_SECRET=your_client_secret_here
OUTLOOK_TENANT_ID=common
```

## 3. Stripe Payment Integration

### Setup Steps:
1. Create a [Stripe account](https://stripe.com/)
2. Go to **Developers** → **API keys**
3. Copy the **Publishable key** and **Secret key**
4. Go to **Webhooks** → **Add endpoint**
5. Add webhook URL: `https://yourdomain.com/api/webhooks/stripe`
6. Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
7. Copy the **Webhook signing secret**

### Environment Variables:
```env
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

## 4. PayPal Integration

### Setup Steps:
1. Create a [PayPal Developer account](https://developer.paypal.com/)
2. Go to **My Apps & Credentials**
3. Create a new app
4. Copy the **Client ID** and **Secret**
5. Go to **Webhooks** → **Add webhook**
6. Add webhook URL: `https://yourdomain.com/api/webhooks/paypal`
7. Select events: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`
8. Copy the **Webhook ID**

### Environment Variables:
```env
PAYPAL_CLIENT_ID=your_client_id_here
PAYPAL_CLIENT_SECRET=your_client_secret_here
PAYPAL_ENVIRONMENT=sandbox
PAYPAL_WEBHOOK_ID=your_webhook_id_here
```

## 5. QuickBooks Integration

### Setup Steps:
1. Go to [Intuit Developer](https://developer.intuit.com/)
2. Create a new app
3. Add **QuickBooks API** scope
4. Add redirect URI: `https://yourdomain.com/api/auth/quickbooks/callback`
5. Copy the **Client ID** and **Client Secret**

### Environment Variables:
```env
QUICKBOOKS_CLIENT_ID=your_client_id_here
QUICKBOOKS_CLIENT_SECRET=your_client_secret_here
QUICKBOOKS_ENVIRONMENT=sandbox
```

## 6. Mailchimp Integration

### Setup Steps:
1. Create a [Mailchimp account](https://mailchimp.com/)
2. Go to **Account** → **Extras** → **API keys**
3. Copy the **API key**
4. Note your **Server prefix** (e.g., `us1`, `us2`)

### Environment Variables:
```env
MAILCHIMP_API_KEY=your_api_key_here
MAILCHIMP_SERVER_PREFIX=us1
```

## API Routes Setup

Create the following API routes in your Next.js application:

### `/api/auth/google/callback`
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { createGoogleCalendarIntegration } from '@/lib/integrations';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { code } = req.query;
  
  try {
    const googleCal = createGoogleCalendarIntegration();
    const tokens = await googleCal.getTokens(code as string);
    
    // Store tokens in your database
    // Redirect to success page
    res.redirect('/dashboard?integration=google-success');
  } catch (error) {
    console.error('Google OAuth error:', error);
    res.redirect('/dashboard?integration=google-error');
  }
}
```

### `/api/auth/outlook/callback`
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { createOutlookCalendarIntegration } from '@/lib/integrations';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { code } = req.query;
  
  try {
    const outlookCal = createOutlookCalendarIntegration();
    const tokens = await outlookCal.getTokens(code as string);
    
    // Store tokens in your database
    // Redirect to success page
    res.redirect('/dashboard?integration=outlook-success');
  } catch (error) {
    console.error('Outlook OAuth error:', error);
    res.redirect('/dashboard?integration=outlook-error');
  }
```

### `/api/webhooks/stripe`
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { createStripeIntegration } from '@/lib/integrations';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const stripe = createStripeIntegration();
  const signature = req.headers['stripe-signature'] as string;
  
  try {
    const event = stripe.verifyWebhookSignature(req.body, signature);
    
    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        // Handle successful payment
        break;
      case 'payment_intent.payment_failed':
        // Handle failed payment
        break;
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    res.status(400).json({ error: 'Webhook signature verification failed' });
  }
}
```

## Database Schema Updates

You'll need to add tables/columns to store integration credentials:

```sql
-- Integration credentials table
CREATE TABLE integration_credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  integration_name VARCHAR(50) NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(business_id, integration_name)
);

-- Integration settings table
CREATE TABLE integration_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  integration_name VARCHAR(50) NOT NULL,
  enabled BOOLEAN DEFAULT false,
  settings JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(business_id, integration_name)
);
```

## Testing Integrations

1. **Test Connection**: Use the `testConnection()` method for each integration
2. **Test OAuth Flow**: Try connecting each calendar integration
3. **Test Payment**: Use Stripe/PayPal test cards
4. **Test Webhooks**: Use tools like ngrok for local testing

## Security Considerations

1. **Never expose API keys** in client-side code
2. **Use environment variables** for all sensitive data
3. **Implement proper OAuth flows** with state parameters
4. **Validate webhook signatures** for all payment integrations
5. **Encrypt stored tokens** in your database
6. **Implement rate limiting** for API endpoints
7. **Use HTTPS** in production

## Troubleshooting

### Common Issues:

1. **OAuth redirect URI mismatch**: Ensure exact match between app settings and callback URLs
2. **CORS errors**: Configure proper CORS headers for your API routes
3. **Webhook failures**: Check webhook endpoint accessibility and signature verification
4. **Token expiration**: Implement automatic token refresh logic
5. **API rate limits**: Implement proper error handling and retry logic

### Debug Mode:

Enable debug logging by setting:
```env
DEBUG=integrations:*
```

## Next Steps

1. **Install dependencies**: `npm install`
2. **Set up environment variables**: Copy and fill `.env.local`
3. **Create API routes**: Implement the callback and webhook endpoints
4. **Update database schema**: Add integration tables
5. **Test integrations**: Verify each integration works
6. **Implement UI**: Update your dashboard to show integration status
7. **Add error handling**: Implement proper error handling and user feedback

## Support

For integration-specific issues:
- **Google Calendar**: [Google Calendar API Documentation](https://developers.google.com/calendar)
- **Outlook**: [Microsoft Graph Documentation](https://docs.microsoft.com/en-us/graph/)
- **Stripe**: [Stripe Documentation](https://stripe.com/docs)
- **PayPal**: [PayPal Developer Documentation](https://developer.paypal.com/)
- **QuickBooks**: [QuickBooks API Documentation](https://developer.intuit.com/app/developer/qbo/docs/api)
- **Mailchimp**: [Mailchimp API Documentation](https://mailchimp.com/developer/) 