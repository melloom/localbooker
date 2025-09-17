# 🪄 Magic Link Authentication Setup Guide

## Overview
Magic Link authentication provides passwordless login via secure email links. Users enter their email address and receive a secure link that automatically logs them in when clicked.

## ✨ Features
- **Passwordless Login**: No passwords to remember or manage
- **Secure Links**: Time-limited, single-use authentication tokens
- **Email Integration**: Seamless email delivery via Supabase
- **User Experience**: Simple, modern authentication flow
- **Security**: Links expire after 24 hours and can only be used once

## 🚀 Quick Start

### 1. Database Setup
Run this SQL in your Supabase SQL editor:

```sql
-- Add Magic Link columns to businesses table
ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS magic_link_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS magic_link_settings JSONB DEFAULT '{"expiry_hours": 24, "max_attempts": 5}'::jsonb;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_businesses_magic_link_enabled ON businesses(magic_link_enabled);

-- Add comments
COMMENT ON COLUMN businesses.magic_link_enabled IS 'Whether magic link login is enabled';
COMMENT ON COLUMN businesses.magic_link_settings IS 'Magic link configuration (expiry, max attempts, etc.)';
```

### 2. Environment Variables
Ensure these are set in your `.env.local`:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:8080  # or your production URL
```

### 3. Supabase Email Templates
In your Supabase dashboard, customize the Magic Link email template:

1. Go to **Authentication** → **Email Templates**
2. Select **Magic Link**
3. Customize the subject and content
4. Test the template

## 🏗️ Architecture

### API Endpoints
- **`POST /api/auth/magic-link`**: Sends magic link email
- **`GET /auth/verify-magic-link`**: Verifies and processes magic link

### Components
- **`MagicLinkLogin`**: Login form component
- **`VerifyMagicLink`**: Magic link verification page
- **Updated Login Page**: Tabbed interface with password/magic link options

### Database Schema
```sql
businesses table:
├── magic_link_enabled (BOOLEAN) - Enable/disable magic link login
└── magic_link_settings (JSONB) - Configuration options
    ├── expiry_hours (INTEGER) - Link expiration time
    ├── max_attempts (INTEGER) - Maximum attempts per day
    └── custom_settings (JSON) - Additional configuration
```

## 🔧 Configuration

### Magic Link Settings
```json
{
  "expiry_hours": 24,
  "max_attempts": 5,
  "require_business_verification": true,
  "custom_email_template": "default"
}
```

### Security Options
- **Link Expiration**: Default 24 hours
- **Rate Limiting**: Configurable attempt limits
- **Business Verification**: Ensure user owns the business
- **Audit Logging**: Track all magic link attempts

## 📱 User Flow

### 1. Request Magic Link
```
User → Enter Email → Click "Send Magic Link" → API sends email
```

### 2. Receive Email
```
User receives email with secure login link
Link contains encrypted authentication tokens
```

### 3. Click and Login
```
User clicks link → Verification page processes tokens → Automatic login → Redirect to dashboard
```

## 🛡️ Security Features

### Link Security
- **Time-limited**: Links expire after configured time
- **Single-use**: Each link can only be used once
- **Encrypted**: Tokens are cryptographically secure
- **Rate-limited**: Prevents abuse and brute force attacks

### Business Verification
- **Owner Check**: Only business owners can use magic links
- **Business Status**: Verifies business is active and verified
- **IP Tracking**: Optional IP address logging for security

## 🎨 Customization

### Email Templates
Customize the magic link email in Supabase:

```html
<!-- Subject: Your Magic Link for {{ .SiteName }} -->
<h2>Welcome back to {{ .SiteName }}!</h2>
<p>Click the button below to log in securely:</p>
<a href="{{ .ConfirmationURL }}" class="button">
  Log In to {{ .SiteName }}
</a>
<p>This link expires in {{ .TokenHash }} hours.</p>
```

### UI Components
The `MagicLinkLogin` component can be customized:

```tsx
// Custom styling
<MagicLinkLogin 
  theme="dark"
  buttonText="Send Secure Link"
  instructions="Enter your email for passwordless login"
/>
```

## 🧪 Testing

### Development Testing
1. **Start dev server**: `npm run dev`
2. **Navigate to**: `/auth/login`
3. **Switch to Magic Link tab**
4. **Enter test email**: `test@example.com`
5. **Check email**: Verify magic link is received
6. **Click link**: Should redirect to verification page
7. **Verify login**: Should automatically log in and redirect

### Production Testing
1. **Deploy to production**
2. **Test with real email addresses**
3. **Verify email delivery**
4. **Test link expiration**
5. **Monitor security logs**

## 🔍 Troubleshooting

### Common Issues

#### Magic Link Not Sent
- Check Supabase service role key
- Verify email template configuration
- Check business owner verification
- Review API logs for errors

#### Link Expired
- Links expire after 24 hours by default
- User must request new link
- Check `magic_link_settings.expiry_hours`

#### Verification Failed
- Ensure correct redirect URL
- Check token format in email
- Verify Supabase configuration
- Review browser console for errors

### Debug Steps
1. **Check API logs**: `/api/auth/magic-link` endpoint
2. **Verify Supabase logs**: Authentication events
3. **Test email delivery**: Check spam folders
4. **Validate tokens**: Ensure proper format
5. **Check redirects**: Verify URL configuration

## 📊 Monitoring

### Metrics to Track
- **Success Rate**: Successful magic link logins
- **Failure Rate**: Failed attempts and reasons
- **Email Delivery**: Email send success rate
- **User Adoption**: Magic link vs password usage
- **Security Events**: Suspicious activity detection

### Logging
```typescript
// Example logging in magic link API
console.log('Magic link requested:', {
  email: email,
  businessId: businessData.id,
  timestamp: new Date().toISOString(),
  userAgent: request.headers.get('user-agent')
});
```

## 🚀 Production Deployment

### Environment Setup
1. **Update URLs**: Set production `NEXT_PUBLIC_APP_URL`
2. **Email Templates**: Configure production email settings
3. **Rate Limiting**: Adjust limits for production traffic
4. **Monitoring**: Enable logging and alerting

### Security Checklist
- [ ] Service role key is secure
- [ ] Email templates are configured
- [ ] Rate limiting is enabled
- [ ] Audit logging is active
- [ ] Business verification is working
- [ ] Link expiration is appropriate

## 🔗 Related Features

### Integration with 2FA
Magic Link works alongside 2FA:
- **Magic Link**: Passwordless login
- **2FA**: Additional security after login
- **Combined**: Maximum security with convenience

### Business Settings
Control magic link access per business:
- **Enable/Disable**: Per-business toggle
- **Custom Settings**: Business-specific configuration
- **User Management**: Control who can use magic links

## 📚 Resources

### Documentation
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Magic Link Best Practices](https://auth0.com/blog/magic-links/)

### Code Examples
- **API Route**: `src/app/api/auth/magic-link/route.ts`
- **Component**: `src/components/auth/MagicLinkLogin.tsx`
- **Verification**: `src/app/auth/verify-magic-link/page.tsx`

---

## 🎯 Next Steps

1. **Run the database migration**
2. **Test the magic link flow**
3. **Customize email templates**
4. **Configure security settings**
5. **Monitor usage and security**

Your Magic Link authentication is now ready to provide a modern, secure, and user-friendly login experience! 🚀✨ 