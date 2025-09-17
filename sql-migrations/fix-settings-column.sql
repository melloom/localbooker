-- Fix for missing settings column in businesses table
-- Run this script in your Supabase SQL editor to fix the "Failed to save settings" error

-- Add the settings column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'settings'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN settings JSONB DEFAULT '{}'::jsonb;
    RAISE NOTICE 'Added settings column to businesses table';
  ELSE
    RAISE NOTICE 'Settings column already exists in businesses table';
  END IF;
END $$;

-- Update existing businesses to have default settings
UPDATE public.businesses 
SET settings = '{
  "business_hours": {
    "monday": {"open": "09:00", "close": "17:00", "closed": false},
    "tuesday": {"open": "09:00", "close": "17:00", "closed": false},
    "wednesday": {"open": "09:00", "close": "17:00", "closed": false},
    "thursday": {"open": "09:00", "close": "17:00", "closed": false},
    "friday": {"open": "09:00", "close": "17:00", "closed": false},
    "saturday": {"open": "10:00", "close": "15:00", "closed": false},
    "sunday": {"open": "10:00", "close": "15:00", "closed": true}
  },
  "booking_settings": {
    "advance_booking_limit": 30,
    "same_day_booking": true,
    "buffer_time": 15,
    "max_bookings_per_day": 20,
    "require_confirmation": false,
    "allow_cancellations": true,
    "cancellation_notice": 24,
    "no_show_policy": "charge_full",
    "deposit_required": false,
    "deposit_percentage": 25
  },
  "notifications": {
    "email_notifications": true,
    "sms_notifications": false,
    "reminder_24h": true,
    "reminder_1h": true,
    "confirmation_emails": true,
    "cancellation_emails": true,
    "no_show_emails": true,
    "marketing_emails": false
  },
  "billing": {
    "currency": "USD",
    "tax_rate": 0,
    "tax_inclusive": false,
    "late_fee": 0,
    "late_fee_days": 7,
    "payment_methods": ["credit_card", "cash"],
    "auto_invoice": false,
    "invoice_terms": "Net 30"
  },
  "integrations": {
    "google_calendar": false,
    "outlook_calendar": false,
    "stripe": false,
    "paypal": false,
    "quickbooks": false,
    "mailchimp": false
  },
  "security": {
    "two_factor_auth": false,
    "session_timeout": 30,
    "password_expiry": 90,
    "login_attempts": 5,
    "ip_whitelist": [],
    "audit_logging": true
  }
}'::jsonb
WHERE settings IS NULL OR settings = '{}'::jsonb;

-- Verify the column was added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' AND column_name = 'settings';

-- Show sample data
SELECT id, name, settings FROM public.businesses LIMIT 3; 