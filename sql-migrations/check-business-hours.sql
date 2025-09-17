-- Check and fix business hours display issues
-- Run this in your Supabase SQL editor

-- Step 1: Check if page_show_hours column exists
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name = 'page_show_hours';

-- Step 2: Add page_show_hours column if it doesn't exist
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_hours BOOLEAN DEFAULT true;

-- Step 3: Check current business data
SELECT 
  id,
  name,
  slug,
  page_show_hours,
  settings,
  CASE 
    WHEN settings IS NULL OR settings = '{}'::jsonb THEN 'No settings'
    WHEN settings ? 'business_hours' THEN 'Has business_hours'
    ELSE 'Missing business_hours'
  END as settings_status
FROM public.businesses 
WHERE slug = 'melvinapcruz'  -- Replace with your business slug
LIMIT 1;

-- Step 4: Update business to have proper settings if missing
UPDATE public.businesses 
SET 
  page_show_hours = true,
  settings = COALESCE(settings, '{}'::jsonb) || 
    '{"business_hours":{"monday":{"open":"09:00","close":"17:00","closed":false},"tuesday":{"open":"09:00","close":"17:00","closed":false},"wednesday":{"open":"09:00","close":"17:00","closed":false},"thursday":{"open":"09:00","close":"17:00","closed":false},"friday":{"open":"09:00","close":"17:00","closed":false},"saturday":{"open":"09:00","close":"17:00","closed":false},"sunday":{"open":"09:00","close":"17:00","closed":true}},"general":{"holidays_closures":"","business_description":"","special_instructions":""},"booking_settings":{"advance_booking_limit":30,"same_day_booking":true,"buffer_time":15,"max_bookings_per_day":20,"require_confirmation":false,"allow_cancellations":true,"cancellation_notice":24,"no_show_policy":"charge_full","deposit_required":false,"deposit_percentage":25},"notifications":{"email_notifications":true,"sms_notifications":false,"push_notifications":false,"slack_notifications":false,"reminder_24h":true,"reminder_1h":true,"reminder_30min":false,"reminder_1week":false,"confirmation_emails":true,"cancellation_emails":true,"no_show_emails":true,"marketing_emails":false,"follow_up_emails":false,"birthday_emails":false,"new_booking_notifications":true,"booking_changes":true,"cancellation_notifications":true,"no_show_notifications":true,"daily_schedule":false,"weekly_report":false,"business_hours_only":false,"quiet_hours":false,"language":"en","priority":"normal"},"billing":{"currency":"USD","tax_rate":0,"tax_inclusive":false,"late_fee":0,"late_fee_days":7,"payment_methods":["credit_card","cash"],"auto_invoice":false,"invoice_terms":"Net 30"},"integrations":{"google_calendar":false,"outlook_calendar":false,"stripe":false,"paypal":false,"quickbooks":false,"mailchimp":false},"security":{"two_factor_auth":false,"session_timeout":30,"password_expiry":90,"login_attempts":5,"ip_whitelist":[],"audit_logging":true}}'::jsonb
WHERE slug = 'melvinapcruz'  -- Replace with your business slug
  AND (settings IS NULL OR settings = '{}'::jsonb OR NOT (settings ? 'business_hours'));

-- Step 5: Verify the fix
SELECT 
  id,
  name,
  slug,
  page_show_hours,
  settings ? 'business_hours' as has_business_hours,
  (settings->'business_hours') as business_hours_data
FROM public.businesses 
WHERE slug = 'melvinapcruz'  -- Replace with your business slug
LIMIT 1; 