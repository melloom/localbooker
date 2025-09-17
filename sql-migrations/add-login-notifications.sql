-- Add Login Notifications and Email Alerts
-- Run this in your Supabase SQL editor

-- Create login_events table to track all login attempts
CREATE TABLE IF NOT EXISTS public.login_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL, -- Supabase auth user id
  event_type TEXT NOT NULL CHECK (event_type IN ('login_success', 'login_failed', 'login_new_device', 'login_trusted_device', 'logout', 'password_change', '2fa_enabled', '2fa_disabled')),
  device_fingerprint TEXT,
  device_info JSONB DEFAULT '{}'::jsonb, -- browser, OS, IP, user agent, location
  ip_address INET,
  user_agent TEXT,
  location_info JSONB DEFAULT '{}'::jsonb, -- country, city, timezone
  success BOOLEAN NOT NULL DEFAULT true,
  failure_reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb, -- additional event data
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create login_notifications table for email alerts
CREATE TABLE IF NOT EXISTS public.login_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL, -- Supabase auth user id
  notification_type TEXT NOT NULL CHECK (notification_type IN ('new_device', 'failed_login', 'suspicious_activity', 'trusted_device_login', 'untrusted_device_login')),
  email_sent BOOLEAN NOT NULL DEFAULT false,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  email_content JSONB DEFAULT '{}'::jsonb, -- email template data
  read_by_user BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add notification settings to businesses table
ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS login_notifications_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS login_notification_settings JSONB DEFAULT '{
  "new_device_alerts": true,
  "failed_login_alerts": true,
  "suspicious_activity_alerts": true,
  "trusted_device_alerts": false,
  "email_templates": {
    "new_device": "default",
    "failed_login": "default",
    "suspicious_activity": "default"
  },
  "alert_thresholds": {
    "failed_login_attempts": 3,
    "suspicious_ip_changes": 2
  }
}'::jsonb;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_login_events_business_id ON public.login_events(business_id);
CREATE INDEX IF NOT EXISTS idx_login_events_owner_id ON public.login_events(owner_id);
CREATE INDEX IF NOT EXISTS idx_login_events_event_type ON public.login_events(event_type);
CREATE INDEX IF NOT EXISTS idx_login_events_created_at ON public.login_events(created_at);
CREATE INDEX IF NOT EXISTS idx_login_events_device_fingerprint ON public.login_events(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_login_events_ip_address ON public.login_events(ip_address);

CREATE INDEX IF NOT EXISTS idx_login_notifications_business_id ON public.login_notifications(business_id);
CREATE INDEX IF NOT EXISTS idx_login_notifications_owner_id ON public.login_notifications(owner_id);
CREATE INDEX IF NOT EXISTS idx_login_notifications_type ON public.login_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_login_notifications_created_at ON public.login_notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_businesses_login_notifications ON businesses(login_notifications_enabled);

-- Create trigger for updated_at columns
DROP TRIGGER IF EXISTS update_login_events_updated_at ON public.login_events;
CREATE TRIGGER update_login_events_updated_at
BEFORE UPDATE ON public.login_events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS on new tables
ALTER TABLE public.login_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_notifications ENABLE ROW LEVEL SECURITY;

-- Policies for login_events
DROP POLICY IF EXISTS "owners_can_view_login_events" ON public.login_events;
CREATE POLICY "owners_can_view_login_events"
ON public.login_events
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = login_events.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_insert_login_events" ON public.login_events;
CREATE POLICY "owners_can_insert_login_events"
ON public.login_events
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = login_events.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Policies for login_notifications
DROP POLICY IF EXISTS "owners_can_view_login_notifications" ON public.login_notifications;
CREATE POLICY "owners_can_view_login_notifications"
ON public.login_notifications
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = login_notifications.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Policies for login_notifications
DROP POLICY IF EXISTS "owners_can_view_login_notifications" ON public.login_notifications;
CREATE POLICY "owners_can_view_login_notifications"
ON public.login_notifications
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = login_notifications.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_insert_login_notifications" ON public.login_notifications;
CREATE POLICY "owners_can_insert_login_notifications"
ON public.login_notifications
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = login_notifications.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_update_login_notifications" ON public.login_notifications;
CREATE POLICY "owners_can_update_login_notifications"
ON public.login_notifications
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = login_notifications.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Add comments to document the schema
COMMENT ON TABLE public.login_events IS 'Tracks all login-related events for security monitoring';
COMMENT ON COLUMN public.login_events.event_type IS 'Type of login event (success, failed, new device, etc.)';
COMMENT ON COLUMN public.login_events.device_info IS 'Device information (browser, OS, screen, etc.)';
COMMENT ON COLUMN public.login_events.location_info IS 'Geographic location information from IP';
COMMENT ON COLUMN public.login_notifications.notification_type IS 'Type of notification to send';
COMMENT ON COLUMN public.login_notifications.email_content IS 'Email template data and content';

COMMENT ON COLUMN businesses.login_notifications_enabled IS 'Whether login notifications are enabled';
COMMENT ON COLUMN businesses.login_notification_settings IS 'Configuration for login notifications and alerts'; 