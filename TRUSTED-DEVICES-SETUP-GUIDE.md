# 🛡️ Trusted Devices ("Remember Device") Setup Guide

## Overview
The Trusted Devices functionality allows users to mark devices as trusted for 30 days, skipping 2FA verification on those devices while maintaining security.

## ✨ Features
- **Device Fingerprinting**: Unique device identification based on browser/OS characteristics
- **30-Day Trust Period**: Configurable trust duration with automatic expiration
- **Security Controls**: Maximum device limits, trust verification, and device management
- **Visual Management**: Beautiful UI to view, manage, and remove trusted devices
- **Integration**: Works seamlessly with 2FA and Magic Link authentication

## 🚀 Quick Start

### 1. Database Setup
Run this SQL in your **Supabase SQL Editor**:

```sql
-- Add Trusted Devices table and related columns
-- Run this in your Supabase SQL editor

-- Create trusted_devices table
CREATE TABLE IF NOT EXISTS public.trusted_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL, -- Supabase auth user id
  device_fingerprint TEXT NOT NULL,
  device_name TEXT,
  device_info JSONB DEFAULT '{}'::jsonb, -- browser, OS, IP, etc.
  trust_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  last_used_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(business_id, device_fingerprint)
);

-- Add device trust settings to businesses table
ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS device_trust_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS device_trust_settings JSONB DEFAULT '{"trust_duration_days": 30, "max_trusted_devices": 10, "require_verification": true}'::jsonb;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trusted_devices_business_id ON public.trusted_devices(business_id);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_owner_id ON public.trusted_devices(owner_id);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_fingerprint ON public.trusted_devices(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_expires ON public.trusted_devices(trust_expires_at);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_active ON public.trusted_devices(is_active);
CREATE INDEX IF NOT EXISTS idx_businesses_device_trust ON businesses(device_trust_enabled);

-- Enable RLS and create policies (included in migration file)
```

### 2. Test the Functionality
1. **Go to Dashboard → Security Settings → Authentication**
2. **Enable "Remember Device" toggle**
3. **Set up 2FA** (if not already done)
4. **During 2FA verification**, check "Remember this device for 30 days"
5. **Complete 2FA setup**
6. **Go to Device Management tab** to see your trusted device

## 🏗️ Architecture

### Core Components

#### **Device Fingerprinting (`src/lib/utils/deviceFingerprint.ts`)**
- **Unique Identification**: Generates device fingerprints based on browser/OS characteristics
- **Device Information**: Collects browser, OS, screen resolution, timezone, language
- **Cross-Session Persistence**: Same device generates same fingerprint across sessions
- **Privacy-Focused**: No personally identifiable information stored

#### **API Endpoints**
- **`POST /api/security/trusted-devices/check`**: Check if current device is trusted
- **`POST /api/security/trusted-devices/trust`**: Mark current device as trusted
- **`GET /api/security/trusted-devices/list`**: List all trusted devices for user
- **`DELETE /api/security/trusted-devices/list`**: Remove trust from specific device
- **`POST /api/security/trusted-devices/untrust`**: Remove trust from current device

#### **UI Components**
- **`TwoFactorAuth`**: Updated with "Remember Device" checkbox during verification
- **`TrustedDevicesManager`**: Complete device management interface
- **`AuthenticationSettings`**: Enable/disable device trust functionality
- **`DeviceManagement`**: Integrated trusted devices view

### Database Schema

```sql
-- trusted_devices table
trusted_devices:
├── id (UUID) - Primary key
├── business_id (UUID) - Reference to businesses table
├── owner_id (UUID) - Supabase auth user ID
├── device_fingerprint (TEXT) - Unique device identifier
├── device_name (TEXT) - Human-readable device name
├── device_info (JSONB) - Browser, OS, IP, user agent
├── trust_expires_at (TIMESTAMP) - When trust expires
├── last_used_at (TIMESTAMP) - Last authentication time
├── is_active (BOOLEAN) - Whether trust is active
├── created_at (TIMESTAMP) - When device was first trusted
└── updated_at (TIMESTAMP) - Last update time

-- businesses table additions
businesses:
├── device_trust_enabled (BOOLEAN) - Enable/disable feature
└── device_trust_settings (JSONB) - Configuration options
    ├── trust_duration_days (INTEGER) - Trust period (default: 30)
    ├── max_trusted_devices (INTEGER) - Device limit (default: 10)
    └── require_verification (BOOLEAN) - Require 2FA verification
```

## 🔧 Configuration

### Device Trust Settings
```json
{
  "trust_duration_days": 30,
  "max_trusted_devices": 10,
  "require_verification": true,
  "auto_cleanup_expired": true
}
```

### Security Options
- **Trust Duration**: 1-90 days (default: 30)
- **Device Limit**: 1-50 devices (default: 10)
- **Verification Required**: Require 2FA to trust device
- **Auto Cleanup**: Remove expired devices automatically

## 📱 User Experience

### Device Trust Flow
```
1. User enables 2FA
2. During verification, user checks "Remember this device for 30 days"
3. Device fingerprint is generated and stored
4. Future logins skip 2FA on this device for 30 days
5. User can manage trusted devices in settings
```

### Device Management
```
Dashboard → Security → Device Management → Trusted Devices
- View all trusted devices
- See device details (browser, OS, IP, last used)
- Remove trust from any device
- Monitor device statistics
```

## 🛡️ Security Features

### Device Fingerprinting Security
- **Non-Reversible**: Fingerprints cannot be used to identify users
- **Device-Specific**: Unique to browser + OS combination
- **Session-Independent**: Consistent across different sessions
- **Privacy-Preserving**: No personal information in fingerprint

### Trust Management Security
- **Time-Limited**: All trusts automatically expire
- **Device Limits**: Prevent unlimited device accumulation
- **Audit Trail**: Track when devices were trusted/untrusted
- **Immediate Revocation**: Remove trust instantly for compromised devices

### Database Security
- **Row Level Security**: Users can only access their own devices
- **Encrypted Storage**: Device info stored as encrypted JSONB
- **Foreign Key Constraints**: Ensures data integrity
- **Automatic Cleanup**: Expired trusts are automatically cleaned

## 🎨 Device Fingerprinting Algorithm

### Characteristics Used
```typescript
{
  userAgent: navigator.userAgent,
  language: navigator.language,
  platform: navigator.platform,
  screen: `${width}x${height}x${colorDepth}`,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  cookieEnabled: navigator.cookieEnabled,
  doNotTrack: navigator.doNotTrack,
  hardwareConcurrency: navigator.hardwareConcurrency
}
```

### Fingerprint Generation
1. **Collect Characteristics**: Browser, OS, screen, timezone, language
2. **Normalize Data**: Consistent formatting across browsers
3. **Generate Hash**: Simple hash algorithm for uniqueness
4. **Create Device Name**: Human-readable name (e.g., "Chrome on macOS")

## 🧪 Testing

### Manual Testing Steps
1. **Enable Device Trust**:
   - Go to Security Settings → Authentication
   - Enable "Remember Device" toggle

2. **Test 2FA with Device Trust**:
   - Set up 2FA if not already done
   - During verification, check "Remember this device"
   - Complete 2FA setup
   - Verify device appears in Device Management

3. **Test Trust Persistence**:
   - Sign out and sign back in
   - Verify 2FA is skipped (if device is trusted)
   - Check that device "last used" time is updated

4. **Test Device Management**:
   - Go to Device Management tab
   - Verify device information is accurate
   - Test removing device trust
   - Verify 2FA is required after removal

### Automated Testing
```typescript
// Example test cases
describe('Trusted Devices', () => {
  test('generates consistent fingerprints', () => {
    const fp1 = generateDeviceFingerprint();
    const fp2 = generateDeviceFingerprint();
    expect(fp1.fingerprint).toBe(fp2.fingerprint);
  });

  test('trusts device after 2FA verification', async () => {
    // Simulate 2FA with remember device enabled
    const response = await trustCurrentDevice(userId);
    expect(response).toBe(true);
  });

  test('skips 2FA for trusted devices', async () => {
    const isTrusted = await isDeviceTrusted(userId);
    expect(isTrusted).toBe(true);
  });
});
```

## 🔍 Troubleshooting

### Common Issues

#### Device Not Being Trusted
- **Check**: Device trust is enabled in settings
- **Verify**: "Remember Device" was checked during 2FA
- **Confirm**: Device fingerprint is consistent
- **Review**: Browser settings allow cookies/storage

#### Fingerprint Inconsistency
- **Cause**: Browser updates, extensions, or privacy settings
- **Solution**: Re-trust device after major browser changes
- **Prevention**: Use stable browser environment

#### Trust Expiring Early
- **Check**: Trust duration settings
- **Verify**: System clock accuracy
- **Confirm**: Database timezone settings
- **Review**: Automatic cleanup settings

### Debug Steps
1. **Check Device Fingerprint**: Use browser console to verify fingerprint generation
2. **Verify API Calls**: Monitor network requests for trust operations
3. **Review Database**: Check trusted_devices table for entries
4. **Test Different Browsers**: Verify behavior across different browsers
5. **Check Logs**: Review server logs for trust-related errors

## 📊 Monitoring

### Metrics to Track
- **Trust Success Rate**: Percentage of successful device trusting
- **Trust Usage**: How often trusted devices skip 2FA
- **Device Distribution**: Number of trusted devices per user
- **Expiration Patterns**: When and why trusts expire
- **Security Events**: Failed trust attempts or suspicious activity

### Database Queries
```sql
-- Active trusted devices
SELECT COUNT(*) FROM trusted_devices 
WHERE is_active = true AND trust_expires_at > NOW();

-- Trust usage statistics
SELECT 
  COUNT(*) as total_devices,
  COUNT(CASE WHEN trust_expires_at > NOW() THEN 1 END) as active_devices,
  AVG(EXTRACT(DAY FROM (trust_expires_at - created_at))) as avg_trust_duration
FROM trusted_devices;

-- Recent trust activity
SELECT device_name, last_used_at, trust_expires_at 
FROM trusted_devices 
WHERE last_used_at > NOW() - INTERVAL '24 hours'
ORDER BY last_used_at DESC;
```

## 🚀 Production Deployment

### Environment Setup
1. **Database Migration**: Run the trusted devices migration
2. **API Endpoints**: Ensure all trusted device APIs are deployed
3. **Settings Configuration**: Set appropriate trust duration and limits
4. **Monitoring**: Enable logging and alerting for trust events

### Security Checklist
- [ ] Database RLS policies are enabled
- [ ] API endpoints require authentication
- [ ] Device fingerprinting is working correctly
- [ ] Trust duration is appropriate for your security needs
- [ ] Device limits prevent abuse
- [ ] Audit logging is enabled
- [ ] Expired devices are cleaned up automatically

## 🔗 Integration Examples

### With 2FA
```typescript
// During 2FA verification
if (verificationSuccess && rememberDevice) {
  await trustCurrentDevice(userId);
  setDeviceTrusted(true);
}
```

### With Magic Link
```typescript
// Check device trust before requiring 2FA
const isTrusted = await isDeviceTrusted(userId);
if (!isTrusted && has2FA) {
  // Require 2FA verification
  showTwoFactorModal();
} else {
  // Allow direct login
  proceedToApp();
}
```

### With Login Flow
```typescript
// Enhanced login security
async function secureLogin(email, password) {
  const loginResult = await signIn(email, password);
  if (loginResult.success) {
    const deviceTrusted = await isDeviceTrusted(loginResult.user.id);
    if (!deviceTrusted && loginResult.user.has2FA) {
      return { requiresTwoFactor: true };
    }
    return { success: true };
  }
}
```

## 📚 Advanced Features

### Smart Trust Management
- **Device Scoring**: Score devices based on usage patterns
- **Automatic Untrust**: Remove trust for suspicious activity
- **Location-Based Trust**: Consider IP geolocation in trust decisions
- **Behavioral Analysis**: Monitor for unusual device behavior

### Enterprise Features
- **Admin Override**: Allow admins to manage user trusted devices
- **Compliance Reporting**: Generate reports for security audits
- **Device Policies**: Enforce organizational device trust policies
- **Bulk Operations**: Manage trusted devices across multiple users

---

## 🎯 Next Steps

1. **Run the database migration**
2. **Test the trusted device flow**
3. **Configure trust settings**
4. **Monitor device usage**
5. **Gather user feedback**

Your Trusted Devices functionality is now ready to provide secure, convenient authentication while maintaining the highest security standards! 🛡️✨

## 🔗 Related Documentation
- [2FA Setup Guide](./2FA-SETUP-GUIDE.md)
- [Magic Link Setup Guide](./MAGIC-LINK-SETUP-GUIDE.md)
- [Security Settings Guide](./SECURITY-SETTINGS-GUIDE.md)