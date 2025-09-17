# Comprehensive Fix for Promotion Data Not Being Fetched

## The Problem
You have promotion data configured in your dashboard, but the popup is still showing placeholder text like "Promotion 1" instead of your real promotion data.

## Debugging Steps

### Step 1: Check Browser Console
1. Open your public booking page
2. Open browser DevTools (F12)
3. Go to Console tab
4. Look for "Special Offers Debug" logs
5. Check what data is actually being received

### Step 2: Check Database Structure
Run this in your Supabase SQL Editor to see what's actually in your database:

```sql
-- Check your business data structure
SELECT 
  id,
  name,
  slug,
  page_show_offers,
  settings IS NOT NULL as has_settings,
  settings != '{}'::jsonb as settings_not_empty,
  settings ? 'general' as has_general,
  CASE 
    WHEN settings ? 'general' THEN 
      jsonb_object_keys(settings->'general')
    ELSE '{}'::jsonb
  END as general_keys
FROM public.businesses 
WHERE slug = 'YOUR-ACTUAL-SLUG-HERE';  -- Replace with your business slug
```

### Step 3: Check Promotion Data
```sql
-- Check if promotion data exists
SELECT 
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description,
  settings->'general'->'promo1_discount' as promo1_discount,
  settings->'general'->'promo1_valid_until' as promo1_valid_until
FROM public.businesses 
WHERE slug = 'YOUR-ACTUAL-SLUG-HERE';
```

## Common Issues and Fixes

### Issue 1: Missing Settings Structure
If the `settings` field is NULL or empty:

```sql
-- Fix missing settings structure
UPDATE public.businesses 
SET settings = '{
  "general": {
    "promo1_enabled": true,
    "promo1_title": "Your Title",
    "promo1_description": "Your Description",
    "promo1_discount": "Your Discount",
    "promo1_valid_until": "Your Validity"
  }
}'::jsonb
WHERE slug = 'YOUR-ACTUAL-SLUG-HERE';
```

### Issue 2: Wrong Data Path
The code expects: `settings.general.promo1_enabled`
But your data might be in: `settings.promotions.promo1_enabled`

Check your actual data structure and update the code accordingly.

### Issue 3: JSONB Serialization Issues
Sometimes Supabase has issues with JSONB fields. Try:

```sql
-- Force refresh the settings field
UPDATE public.businesses 
SET settings = settings::text::jsonb
WHERE slug = 'YOUR-ACTUAL-SLUG-HERE';
```

## Quick Test Fix

### Option 1: Use Quick Preset Promotions
1. Go to your dashboard → Settings → General Settings
2. Scroll to "Quick Preset Promotions"
3. Click on "New Customer" preset
4. Save settings
5. Test the popup

### Option 2: Manual Database Update
```sql
-- Direct update with your promotion data
UPDATE public.businesses 
SET settings = jsonb_set(
  COALESCE(settings, '{}'::jsonb),
  '{general}',
  '{
    "promo1_enabled": true,
    "promo1_title": "Your Real Title",
    "promo1_description": "Your Real Description",
    "promo1_discount": "Your Real Discount",
    "promo1_valid_until": "Your Real Validity"
  }'::jsonb
)
WHERE slug = 'YOUR-ACTUAL-SLUG-HERE';
```

## Verify the Fix

After applying any fix, run this to verify:

```sql
-- Verify promotion data is accessible
SELECT 
  settings->'general'->'promo1_enabled' as enabled,
  settings->'general'->'promo1_title' as title,
  settings->'general'->'promo1_description' as description
FROM public.businesses 
WHERE slug = 'YOUR-ACTUAL-SLUG-HERE';
```

## If Still Not Working

1. **Check the console logs** - What does the debug output show?
2. **Verify the data path** - Is your promotion data in `settings.general` or somewhere else?
3. **Check for typos** - Make sure field names match exactly
4. **Clear browser cache** - Sometimes old data persists
5. **Check RLS policies** - Make sure the public page can read the settings

## Expected Console Output

When working correctly, you should see in the console:
```javascript
Special Offers Debug: {
  businessData: {...},
  settings: {general: {...}},
  general: {
    promo1_enabled: true,
    promo1_title: "Your Real Title",
    promo1_description: "Your Real Description"
  },
  // ... other fields
}
```

If you see `undefined` or `null` values, that indicates the data path is wrong or the data doesn't exist. 