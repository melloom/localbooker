-- Fix Trusted Devices Functionality
-- This script adds the missing trusted_devices table and related columns to fix the "Failed to load trusted devices" error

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
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS device_trust_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS device_trust_settings JSONB DEFAULT '{"trust_duration_days": 30, "max_trusted_devices": 10, "require_verification": true}'::jsonb;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trusted_devices_business_id ON public.trusted_devices(business_id);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_owner_id ON public.trusted_devices(owner_id);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_fingerprint ON public.trusted_devices(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_expires ON public.trusted_devices(trust_expires_at);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_active ON public.trusted_devices(is_active);
CREATE INDEX IF NOT EXISTS idx_businesses_device_trust ON public.businesses(device_trust_enabled);

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_trusted_devices_updated_at ON public.trusted_devices;
CREATE TRIGGER update_trusted_devices_updated_at
BEFORE UPDATE ON public.trusted_devices
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS on trusted_devices
ALTER TABLE public.trusted_devices ENABLE ROW LEVEL SECURITY;

-- Policies for trusted_devices
DROP POLICY IF EXISTS "owners_can_view_trusted_devices" ON public.trusted_devices;
CREATE POLICY "owners_can_view_trusted_devices"
ON public.trusted_devices
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = trusted_devices.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_insert_trusted_devices" ON public.trusted_devices;
CREATE POLICY "owners_can_insert_trusted_devices"
ON public.trusted_devices
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = trusted_devices.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_update_trusted_devices" ON public.trusted_devices;
CREATE POLICY "owners_can_update_trusted_devices"
ON public.trusted_devices
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = trusted_devices.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_delete_trusted_devices" ON public.trusted_devices;
CREATE POLICY "owners_can_delete_trusted_devices"
ON public.trusted_devices
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = trusted_devices.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Add comments to document the schema
COMMENT ON TABLE public.trusted_devices IS 'Stores trusted device information for bypassing 2FA';
COMMENT ON COLUMN public.trusted_devices.device_fingerprint IS 'Unique device identifier based on browser/system characteristics';
COMMENT ON COLUMN public.trusted_devices.device_name IS 'User-friendly device name (e.g., "Chrome on MacBook")';
COMMENT ON COLUMN public.trusted_devices.device_info IS 'Additional device information (browser, OS, IP, user agent)';
COMMENT ON COLUMN public.trusted_devices.trust_expires_at IS 'When the device trust expires';
COMMENT ON COLUMN public.trusted_devices.last_used_at IS 'Last time this device was used for authentication';
COMMENT ON COLUMN public.businesses.device_trust_enabled IS 'Whether device trust functionality is enabled';
COMMENT ON COLUMN public.businesses.device_trust_settings IS 'Device trust configuration (duration, max devices, etc.)';

-- Verify the setup
SELECT 
  'trusted_devices table' as item,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'trusted_devices') 
    THEN '✅ Created' 
    ELSE '❌ Missing' 
  END as status
UNION ALL
SELECT 
  'device_trust_enabled column' as item,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'businesses' AND column_name = 'device_trust_enabled') 
    THEN '✅ Added' 
    ELSE '❌ Missing' 
  END as status
UNION ALL
SELECT 
  'device_trust_settings column' as item,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'businesses' AND column_name = 'device_trust_settings') 
    THEN '✅ Added' 
    ELSE '❌ Missing' 
  END as status
UNION ALL
SELECT 
  'RLS policies' as item,
  CASE 
    WHEN EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'trusted_devices') 
    THEN '✅ Created' 
    ELSE '❌ Missing' 
  END as status;

-- Show current business device trust status
SELECT 
  id,
  name,
  device_trust_enabled,
  device_trust_settings
FROM public.businesses 
LIMIT 3; 