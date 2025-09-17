-- Waitlist System Database Migration
-- This script creates the waitlist table and adds waitlist settings to the businesses table

-- Create waitlist table
CREATE TABLE IF NOT EXISTS public.waitlist (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    service_id INTEGER REFERENCES public.services(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    preferred_date DATE,
    preferred_time TIME,
    notes TEXT,
    status TEXT DEFAULT 'waiting' CHECK (status IN ('waiting', 'notified', 'converted', 'expired', 'cancelled')),
    position INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notified_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days')
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_waitlist_business_id ON public.waitlist(business_id);
CREATE INDEX IF NOT EXISTS idx_waitlist_status ON public.waitlist(status);
CREATE INDEX IF NOT EXISTS idx_waitlist_position ON public.waitlist(business_id, position);
CREATE INDEX IF NOT EXISTS idx_waitlist_expires_at ON public.waitlist(expires_at);

-- Add waitlist settings to businesses table
DO $$
BEGIN
    -- Add waitlist_enabled column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'businesses' AND column_name = 'waitlist_enabled'
    ) THEN
        ALTER TABLE public.businesses ADD COLUMN waitlist_enabled BOOLEAN DEFAULT false;
    END IF;

    -- Add waitlist_settings column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'businesses' AND column_name = 'waitlist_settings'
    ) THEN
        ALTER TABLE public.businesses ADD COLUMN waitlist_settings JSONB DEFAULT '{
            "max_waitlist_size": 50,
            "notification_expiry_hours": 24,
            "auto_cleanup_days": 30,
            "allow_preferred_times": true,
            "notify_on_cancellation": true,
            "priority_customers": []
        }'::jsonb;
    END IF;
END $$;

-- Add waitlist settings to existing businesses
UPDATE public.businesses 
SET waitlist_settings = COALESCE(waitlist_settings, '{
    "max_waitlist_size": 50,
    "notification_expiry_hours": 24,
    "auto_cleanup_days": 30,
    "allow_preferred_times": true,
    "notify_on_cancellation": true,
    "priority_customers": []
}'::jsonb)
WHERE waitlist_settings IS NULL;

-- Create function to update waitlist positions when someone joins
CREATE OR REPLACE FUNCTION update_waitlist_positions()
RETURNS TRIGGER AS $$
BEGIN
    -- Update positions for all waitlist entries for this business
    UPDATE public.waitlist 
    SET position = sub.position
    FROM (
        SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as position
        FROM public.waitlist 
        WHERE business_id = NEW.business_id 
        AND status = 'waiting'
    ) sub
    WHERE waitlist.id = sub.id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update positions
DROP TRIGGER IF EXISTS trigger_update_waitlist_positions ON public.waitlist;
CREATE TRIGGER trigger_update_waitlist_positions
    AFTER INSERT OR UPDATE OF status ON public.waitlist
    FOR EACH ROW
    EXECUTE FUNCTION update_waitlist_positions();

-- Create function to clean up expired waitlist entries
CREATE OR REPLACE FUNCTION cleanup_expired_waitlist()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    -- Update expired entries
    UPDATE public.waitlist 
    SET status = 'expired', updated_at = NOW()
    WHERE status = 'waiting' 
    AND expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Create function to get next available waitlist position
CREATE OR REPLACE FUNCTION get_next_waitlist_position(business_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    next_position INTEGER;
BEGIN
    SELECT COALESCE(MAX(position), 0) + 1
    INTO next_position
    FROM public.waitlist 
    WHERE business_id = business_uuid 
    AND status = 'waiting';
    
    RETURN next_position;
END;
$$ LANGUAGE plpgsql;

-- Add RLS (Row Level Security) policies
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Policy for business owners to manage their waitlist
CREATE POLICY "Business owners can manage their waitlist" ON public.waitlist
    FOR ALL USING (
        business_id IN (
            SELECT id FROM public.businesses 
            WHERE user_id = auth.uid()
        )
    );

-- Policy for customers to view their own waitlist entries
CREATE POLICY "Customers can view their own waitlist entries" ON public.waitlist
    FOR SELECT USING (customer_email = auth.jwt() ->> 'email');

-- Add comments for documentation
COMMENT ON TABLE public.waitlist IS 'Customer waitlist for booking services when fully booked';
COMMENT ON COLUMN public.waitlist.position IS 'Position in the waitlist queue (1-based)';
COMMENT ON COLUMN public.waitlist.status IS 'Current status: waiting, notified, converted, expired, cancelled';
COMMENT ON COLUMN public.waitlist.expires_at IS 'When this waitlist entry expires and becomes invalid';
COMMENT ON COLUMN public.waitlist.notified_at IS 'When the customer was last notified of availability';

-- Insert sample data for testing (optional)
-- INSERT INTO public.waitlist (business_id, service_name, customer_name, customer_email, preferred_date, position) 
-- VALUES ('your-business-id', 'Haircut', 'John Doe', 'john@example.com', '2024-01-15', 1);

RAISE NOTICE 'Waitlist system database migration completed successfully!';