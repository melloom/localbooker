-- Add 2FA and Magic Link columns to businesses table
-- Run this in your Supabase SQL editor

ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS two_factor_secret TEXT,
ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS backup_codes TEXT[],
ADD COLUMN IF NOT EXISTS two_factor_setup_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS two_factor_verified_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS magic_link_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS magic_link_settings JSONB DEFAULT '{"expiry_hours": 24, "max_attempts": 5}'::jsonb;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_businesses_2fa_enabled ON businesses(two_factor_enabled);
CREATE INDEX IF NOT EXISTS idx_businesses_magic_link_enabled ON businesses(magic_link_enabled);

-- Add comments to document the new columns
COMMENT ON COLUMN businesses.two_factor_secret IS 'TOTP secret key for 2FA';
COMMENT ON COLUMN businesses.two_factor_enabled IS 'Whether 2FA is enabled for this business owner';
COMMENT ON COLUMN businesses.backup_codes IS 'Array of backup codes for 2FA recovery';
COMMENT ON COLUMN businesses.two_factor_setup_at IS 'When 2FA was initially set up';
COMMENT ON COLUMN businesses.two_factor_verified_at IS 'When 2FA was verified and enabled';
COMMENT ON COLUMN businesses.magic_link_enabled IS 'Whether magic link login is enabled';
COMMENT ON COLUMN businesses.magic_link_settings IS 'Magic link configuration (expiry, max attempts, etc.)'; 