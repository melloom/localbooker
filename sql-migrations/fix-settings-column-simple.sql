-- Simple fix for missing settings column in businesses table
-- Run this script in your Supabase SQL editor to fix the "Failed to save settings" error

-- Step 1: Add the settings column (this will work even if it already exists)
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb;

-- Step 2: Update existing businesses to have default settings
UPDATE public.businesses 
SET settings = '{"business_hours":{"monday":{"open":"09:00","close":"17:00","closed":false},"tuesday":{"open":"09:00","close":"17:00","closed":false},"wednesday":{"open":"09:00","close":"17:00","closed":false},"thursday":{"open":"09:00","close":"17:00","closed":false},"friday":{"open":"09:00","close":"17:00","closed":false},"saturday":{"open":"09:00","close":"17:00","closed":false},"sunday":{"open":"09:00","close":"17:00","closed":true}},"general":{"holidays_closures":"","business_description":"","special_instructions":""},"booking_settings":{"advance_booking_limit":30,"same_day_booking":true,"buffer_time":15,"max_bookings_per_day":20,"require_confirmation":false,"allow_cancellations":true,"cancellation_notice":24,"no_show_policy":"charge_full","deposit_required":false,"deposit_percentage":25},"notifications":{"email_notifications":true,"sms_notifications":false,"push_notifications":false,"slack_notifications":false,"reminder_24h":true,"reminder_1h":true,"reminder_30min":false,"reminder_1week":false,"confirmation_emails":true,"cancellation_emails":true,"no_show_emails":true,"marketing_emails":false,"follow_up_emails":false,"birthday_emails":false,"new_booking_notifications":true,"booking_changes":true,"cancellation_notifications":true,"no_show_notifications":true,"daily_schedule":false,"weekly_report":false,"business_hours_only":false,"quiet_hours":false,"language":"en","priority":"normal"},"billing":{"currency":"USD","tax_rate":0,"tax_inclusive":false,"late_fee":0,"late_fee_days":7,"payment_methods":["credit_card","cash"],"auto_invoice":false,"invoice_terms":"Net 30"},"integrations":{"google_calendar":false,"outlook_calendar":false,"stripe":false,"paypal":false,"quickbooks":false,"mailchimp":false},"security":{"two_factor_auth":false,"session_timeout":30,"password_expiry":90,"login_attempts":5,"ip_whitelist":[],"audit_logging":true}}'::jsonb
WHERE settings IS NULL OR settings = '{}'::jsonb;

-- Step 3: Verify the column was added
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' AND column_name = 'settings';

-- Step 4: Show sample data to confirm it worked
SELECT id, name, settings FROM public.businesses LIMIT 3; 