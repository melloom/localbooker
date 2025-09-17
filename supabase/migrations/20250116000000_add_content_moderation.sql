-- Content Moderation System
-- Tables for tracking and managing content filtering

-- Content moderation queue for flagged content
CREATE TABLE IF NOT EXISTS public.content_moderation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  context TEXT NOT NULL CHECK (context IN ('business_name', 'service_name', 'customer_name', 'general')),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  user_id UUID, -- Supabase auth user id
  filter_result JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'escalated')),
  moderator_id UUID, -- Admin who reviewed
  moderator_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Content moderation logs for audit trail
CREATE TABLE IF NOT EXISTS public.content_moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  context TEXT NOT NULL CHECK (context IN ('business_name', 'service_name', 'customer_name', 'general')),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  user_id UUID, -- Supabase auth user id
  action TEXT NOT NULL CHECK (action IN ('approved', 'rejected', 'flagged', 'escalated')),
  filter_result JSONB NOT NULL,
  moderator_id UUID, -- Admin who took action
  moderator_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Content filter configuration per business
CREATE TABLE IF NOT EXISTS public.content_filter_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  strict_mode BOOLEAN NOT NULL DEFAULT false,
  allow_moderation BOOLEAN NOT NULL DEFAULT true,
  custom_blocked_words TEXT[] DEFAULT '{}',
  custom_allowed_words TEXT[] DEFAULT '{}',
  auto_approve_threshold DECIMAL(3,2) DEFAULT 0.3, -- Confidence threshold for auto-approval
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_moderation_queue_status ON public.content_moderation_queue(status);
CREATE INDEX IF NOT EXISTS idx_content_moderation_queue_business_id ON public.content_moderation_queue(business_id);
CREATE INDEX IF NOT EXISTS idx_content_moderation_queue_created_at ON public.content_moderation_queue(created_at);
CREATE INDEX IF NOT EXISTS idx_content_moderation_logs_business_id ON public.content_moderation_logs(business_id);
CREATE INDEX IF NOT EXISTS idx_content_moderation_logs_created_at ON public.content_moderation_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_content_filter_config_business_id ON public.content_filter_config(business_id);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_content_moderation_queue_updated_at ON public.content_moderation_queue;
CREATE TRIGGER update_content_moderation_queue_updated_at
BEFORE UPDATE ON public.content_moderation_queue
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_content_filter_config_updated_at ON public.content_filter_config;
CREATE TRIGGER update_content_filter_config_updated_at
BEFORE UPDATE ON public.content_filter_config
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies
ALTER TABLE public.content_moderation_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_filter_config ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Business owners can view their moderation queue" ON public.content_moderation_queue;
DROP POLICY IF EXISTS "Business owners can update their moderation queue" ON public.content_moderation_queue;
DROP POLICY IF EXISTS "Business owners can view their moderation logs" ON public.content_moderation_logs;
DROP POLICY IF EXISTS "Business owners can manage their filter config" ON public.content_filter_config;

-- Business owners can view their own moderation queue items
CREATE POLICY "Business owners can view their moderation queue" ON public.content_moderation_queue
FOR SELECT USING (
  business_id IN (
    SELECT id FROM public.businesses WHERE owner_id = auth.uid()
  )
);

-- Business owners can update their own moderation queue items
CREATE POLICY "Business owners can update their moderation queue" ON public.content_moderation_queue
FOR UPDATE USING (
  business_id IN (
    SELECT id FROM public.businesses WHERE owner_id = auth.uid()
  )
);

-- Business owners can view their own moderation logs
CREATE POLICY "Business owners can view their moderation logs" ON public.content_moderation_logs
FOR SELECT USING (
  business_id IN (
    SELECT id FROM public.businesses WHERE owner_id = auth.uid()
  )
);

-- Business owners can manage their filter config
CREATE POLICY "Business owners can manage their filter config" ON public.content_filter_config
FOR ALL USING (
  business_id IN (
    SELECT id FROM public.businesses WHERE owner_id = auth.uid()
  )
);

-- Insert default filter config for existing businesses
INSERT INTO public.content_filter_config (business_id, strict_mode, allow_moderation, auto_approve_threshold)
SELECT 
  id as business_id,
  false as strict_mode,
  true as allow_moderation,
  0.3 as auto_approve_threshold
FROM public.businesses
WHERE id NOT IN (SELECT business_id FROM public.content_filter_config WHERE business_id IS NOT NULL);

-- Comments
COMMENT ON TABLE public.content_moderation_queue IS 'Queue for content that needs manual moderation review';
COMMENT ON TABLE public.content_moderation_logs IS 'Audit trail of all content moderation actions';
COMMENT ON TABLE public.content_filter_config IS 'Per-business configuration for content filtering';

COMMENT ON COLUMN public.content_moderation_queue.filter_result IS 'JSON result from content filter service';
COMMENT ON COLUMN public.content_moderation_queue.status IS 'Current status: pending, approved, rejected, escalated';
COMMENT ON COLUMN public.content_filter_config.auto_approve_threshold IS 'Confidence threshold below which content is auto-approved';