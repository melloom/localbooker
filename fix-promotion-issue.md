# Fix for Promotion Popup Not Showing Real Data

## Problem
The promotion popup is showing placeholder text like "Promotion 1" and "Click to learn more about this special offer!" instead of the actual promotion data you've configured in your dashboard.

## Root Cause
The issue is that the database doesn't have the proper structure for promotion data in the `settings.general` JSONB field. The promotion fields like `promo1_enabled`, `promo1_title`, etc. are missing from the database structure.

## Solution

### Step 1: Run the SQL Fix
Go to your Supabase dashboard → SQL Editor and run this script:

```sql
-- Fix for missing promotion columns in settings.general JSONB field
UPDATE public.businesses 
SET settings = jsonb_set(
  COALESCE(settings, '{}'::jsonb),
  '{general}',
  COALESCE(settings->'general', '{}'::jsonb) || '{
    "promo1_enabled": false,
    "promo1_title": "",
    "promo1_description": "",
    "promo1_discount": "",
    "promo1_valid_until": "",
    "promo2_enabled": false,
    "promo2_title": "",
    "promo2_description": "",
    "promo2_discount": "",
    "promo2_valid_until": "",
    "promo3_enabled": false,
    "promo3_title": "",
    "promo3_description": "",
    "promo3_discount": "",
    "promo3_valid_until": ""
  }'::jsonb
)
WHERE settings IS NULL 
   OR settings = '{}'::jsonb 
   OR NOT (settings ? 'general')
   OR NOT (settings->'general' ? 'promo1_enabled');
```

### Step 2: Verify the Fix
Run this query to check if the promotion structure was created:

```sql
SELECT 
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description
FROM public.businesses 
LIMIT 5;
```

### Step 3: Configure Your Promotions
1. Go to your dashboard
2. Navigate to Settings → General Settings
3. Scroll down to the "Promotions & Special Offers" section
4. Enable Promotion 1 and fill in:
   - Title (e.g., "New Customer Discount")
   - Description (e.g., "Get 20% off your first service")
   - Discount (e.g., "20% OFF")
   - Valid Until (e.g., "Limited Time")
5. Save the settings

### Step 4: Test the Popup
1. Go to your public booking page
2. The promotion popup should now show your real promotion data instead of placeholder text

## What This Fix Does
- Creates the missing promotion structure in the `settings.general` JSONB field
- Initializes all promotion fields with empty values
- Allows the dashboard to properly save and retrieve promotion data
- Fixes the popup to display real promotion information

## If You Still See Placeholder Text
1. Check the browser console for debug information
2. Make sure you've saved the promotion settings in your dashboard
3. Verify that `page_show_offers` is set to `true` in your business settings
4. Clear your browser cache and refresh the page

## Alternative: Quick Test
You can also test by using the "Quick Preset Promotions" in your dashboard settings - these will automatically fill in sample promotion data that should appear in the popup. 