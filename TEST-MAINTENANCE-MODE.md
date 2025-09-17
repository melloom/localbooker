# 🧪 Test Maintenance Mode Functionality

## What I Fixed

1. **Fixed Preview Buttons**: The "Preview Maintenance Page" button now shows the actual maintenance mode (without `?preview=true`)
2. **Added Live Page Preview**: New "Preview Live Page" button to see the page as if it were enabled
3. **Fixed Page Logic**: Maintenance mode now works properly

## How to Test

### Step 1: Run the SQL Script
1. **Go to Supabase Dashboard** → SQL Editor
2. **Copy and paste** the contents of `run-maintenance-fix.sql`
3. **Click "Run"** to execute

### Step 2: Test the Toggle
1. **Go to your Dashboard** → Settings → Page Customization → Page Management
2. **Click "Disable Page"** to put it in maintenance mode
3. **Verify the status** shows "🔴 Page is in MAINTENANCE MODE"

### Step 3: Test Preview Buttons

#### 👀 **Preview Maintenance Page** (Yellow Button)
- **What it does**: Shows exactly what customers see when page is disabled
- **URL**: `/book/your-slug` (no preview parameter)
- **Expected result**: Should show the maintenance page with your message

#### 🔍 **Preview Live Page** (Blue Button)  
- **What it does**: Shows the page as if it were enabled (bypasses maintenance mode)
- **URL**: `/book/your-slug?preview=true`
- **Expected result**: Should show the normal booking page

### Step 4: Test Public Access
1. **Open an incognito/private browser window**
2. **Go to** `/book/your-business-slug` (without preview parameter)
3. **Expected result**: Should show maintenance page if disabled, normal page if enabled

## Expected Results

### ✅ **When Page is DISABLED** (`page_enabled = false`)
- **Preview Maintenance Page**: Shows maintenance message
- **Preview Live Page**: Shows normal booking page  
- **Public Access**: Shows maintenance message

### ✅ **When Page is ENABLED** (`page_enabled = true`)
- **Preview Maintenance Page**: Shows normal booking page
- **Preview Live Page**: Shows normal booking page
- **Public Access**: Shows normal booking page

## Troubleshooting

### If maintenance mode still doesn't work:
1. **Check database**: Verify `page_enabled = false` in your business record
2. **Clear browser cache**: Hard refresh (Ctrl+F5)
3. **Check console**: Look for JavaScript errors

### If preview buttons don't work:
1. **Verify URLs**: Check that the buttons link to the correct URLs
2. **Check slug**: Make sure your business slug is correct
3. **Test manually**: Try typing the URLs directly in your browser

## Files Modified

- `src/components/settings/PageCustomizationSettingsTabbed.tsx` - Fixed preview buttons
- `src/components/settings/PageCustomizationSettings.tsx` - Fixed preview buttons  
- `src/app/book/[slug]/page.tsx` - Fixed maintenance mode logic
- `run-maintenance-fix.sql` - SQL to add missing column
- `TEST-MAINTENANCE-MODE.md` - This testing guide

---

**Key Point**: The "Preview Maintenance Page" button now shows the REAL maintenance mode (what customers see), while "Preview Live Page" shows the page as if it were enabled. 