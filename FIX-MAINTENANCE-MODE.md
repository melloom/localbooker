# 🔧 Fix Maintenance Mode Toggle Issue

## Problem Description

The maintenance mode toggle in Page Management is not working. When you click it, nothing happens because the `page_enabled` column is missing from your database.

**Current Status**: 🔴 Page is in MAINTENANCE MODE (but toggle doesn't work)

## Root Cause

The `businesses` table in your Supabase database is missing the `page_enabled` column that controls whether the page is live or in maintenance mode.

## Solution

### Option 1: Quick Fix (Recommended)

1. **Go to your Supabase Dashboard**
   - Navigate to [https://supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your project

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Quick Fix Script**
   - Copy and paste the contents of `fix-maintenance-mode.sql`
   - Click "Run" to execute

4. **Verify the Fix**
   - The script will show you the results
   - You should see the `page_enabled` column was added

### Option 2: Complete Fix (All Page Features)

If you want to fix ALL page customization features at once:

1. **Use the Complete Script**
   - Copy and paste the contents of `fix-all-page-columns-complete.sql`
   - This adds all missing page-related columns

## What the Script Does

1. **Adds Missing Column**: `page_enabled BOOLEAN DEFAULT true`
2. **Sets Default Values**: All existing businesses get `page_enabled = true`
3. **Verifies Success**: Shows you the results of the operation

## After Running the Script

1. **Refresh your dashboard page**
2. **Go to Settings → Page Customization → Page Management**
3. **The maintenance mode toggle should now work!**
4. **You can switch between Live and Maintenance Mode**

## Expected Result

- ✅ Toggle button works properly
- ✅ Page status updates in real-time
- ✅ Maintenance mode actually disables the public page
- ✅ No more "🔴 Page is in MAINTENANCE MODE" error

## If You Still Have Issues

1. **Check the SQL execution results** for any error messages
2. **Verify the column was added** by running:
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'businesses' 
     AND column_name = 'page_enabled';
   ```
3. **Contact support** if the issue persists

## Files Created

- `fix-maintenance-mode.sql` - Quick fix for just the toggle
- `fix-all-page-columns-complete.sql` - Complete fix for all page features
- `FIX-MAINTENANCE-MODE.md` - This instruction file

---

**Note**: This is a one-time database schema fix. Once you run the script, the maintenance mode toggle will work permanently. 