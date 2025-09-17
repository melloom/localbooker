# 🛠️ Fix "Failed to Load Trusted Devices" Error

## 🚨 Problem
You're seeing the error "Failed to load trusted devices" with a retry button in the Security Settings → Device Management section.

## 🔍 Root Cause
The `trusted_devices` table and related database columns don't exist in your Supabase database, but the application is trying to query them.

## ✅ Solution
Run the database setup script to create the missing tables and columns.

## 📋 Step-by-Step Fix

### Step 1: Run the Database Setup Script

1. **Go to your Supabase Dashboard**
   - Navigate to [supabase.com](https://supabase.com)
   - Sign in and select your project

2. **Open the SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Run the Fix Script**
   - Copy and paste the contents of `fix-trusted-devices.sql`
   - Click "Run" to execute the script

4. **Verify the Setup**
   - Run the contents of `test-trusted-devices-connection.sql`
   - You should see all ✅ checks passing

### Step 2: Test the Fix

1. **Refresh your application**
   - Go back to your app
   - Navigate to Dashboard → Security Settings → Device Management
   - The trusted devices should now load successfully

2. **If it still doesn't work**
   - Check the browser console for errors
   - Verify the SQL script ran successfully
   - Ensure your Supabase service role key is correct

## 🔧 What the Fix Script Does

### Creates the `trusted_devices` table:
- Stores device fingerprinting information
- Links devices to businesses and owners
- Tracks trust expiration and usage

### Adds columns to `businesses` table:
- `device_trust_enabled`: Enable/disable the feature
- `device_trust_settings`: Configuration options

### Sets up security:
- Row Level Security (RLS) policies
- Performance indexes
- Automatic triggers for timestamps

## 🧪 Testing the Setup

After running the fix script, you can test with:

```sql
-- Check if everything was created
SELECT * FROM trusted_devices LIMIT 1;

-- Verify business columns
SELECT device_trust_enabled, device_trust_settings FROM businesses LIMIT 1;
```

## 🚀 Expected Results

After the fix:
- ✅ Trusted devices load without errors
- ✅ Device management interface works
- ✅ "Remember this device" functionality works with 2FA
- ✅ Device trust settings are configurable

## 🔍 Troubleshooting

### If you still get errors:

1. **Check Supabase Logs**
   - Go to Supabase Dashboard → Logs
   - Look for any database errors

2. **Verify Environment Variables**
   - Ensure `SUPABASE_SERVICE_ROLE_KEY` is set correctly
   - Check that the key has the right permissions

3. **Database Permissions**
   - Verify your Supabase user has admin privileges
   - Check if RLS policies are too restrictive

### Common Issues:

- **"relation does not exist"**: The table wasn't created - re-run the SQL script
- **"permission denied"**: RLS policies are too restrictive - check the policies
- **"column does not exist"**: The business columns weren't added - re-run the script

## 📱 Features You'll Get

Once fixed, you'll have access to:

- **Device Trust Management**: Mark devices as trusted for 30 days
- **2FA Bypass**: Skip 2FA on trusted devices
- **Device Monitoring**: See all trusted devices and their status
- **Security Controls**: Configure trust duration and device limits
- **Automatic Cleanup**: Expired trusts are automatically removed

## 🎯 Next Steps

1. **Run the fix script** in Supabase SQL Editor
2. **Test the functionality** in your app
3. **Configure device trust settings** in Security Settings
4. **Set up 2FA** to use the device trust feature

## 💡 Pro Tips

- **Backup first**: Always backup your database before running migrations
- **Test in staging**: If possible, test the fix in a development environment first
- **Monitor logs**: Watch for any new errors after the fix
- **Update documentation**: Keep track of what was fixed for future reference

---

**Need help?** Check the browser console for detailed error messages and ensure all SQL scripts ran successfully. 