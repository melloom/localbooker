-- Peak Pricing System Database Migration
-- This script creates the peak pricing tables and adds peak pricing settings

-- Create peak_pricing_rules table
CREATE TABLE IF NOT EXISTS public.peak_pricing_rules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    days INTEGER[] NOT NULL DEFAULT '{}', -- Array of day numbers (0-6 for Sunday-Saturday)
    start_time TIME NOT NULL DEFAULT '09:00:00',
    end_time TIME NOT NULL DEFAULT '17:00:00',
    pricing_type TEXT NOT NULL DEFAULT 'multiplier' CHECK (pricing_type IN ('multiplier', 'fixed', 'custom')),
    multiplier DECIMAL(3,2) DEFAULT 1.5, -- For multiplier pricing
    fixed_amount DECIMAL(10,2) DEFAULT 0.00, -- For fixed amount pricing
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1, -- Higher number = higher priority
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_peak_pricing_rules_business_id ON public.peak_pricing_rules(business_id);
CREATE INDEX IF NOT EXISTS idx_peak_pricing_rules_active ON public.peak_pricing_rules(is_active);
CREATE INDEX IF NOT EXISTS idx_peak_pricing_rules_priority ON public.peak_pricing_rules(business_id, priority);
CREATE INDEX IF NOT EXISTS idx_peak_pricing_rules_days ON public.peak_pricing_rules(business_id, days);

-- Create peak_pricing_analytics table for tracking peak pricing performance
CREATE TABLE IF NOT EXISTS public.peak_pricing_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    hour INTEGER NOT NULL, -- 0-23 for hour of day
    day_of_week INTEGER NOT NULL, -- 0-6 for Sunday-Saturday
    total_bookings INTEGER DEFAULT 0,
    peak_bookings INTEGER DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00,
    peak_revenue DECIMAL(10,2) DEFAULT 0.00,
    average_peak_multiplier DECIMAL(3,2) DEFAULT 1.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(business_id, date, hour)
);

-- Add indexes for analytics
CREATE INDEX IF NOT EXISTS idx_peak_analytics_business_date ON public.peak_pricing_analytics(business_id, date);
CREATE INDEX IF NOT EXISTS idx_peak_analytics_hour ON public.peak_pricing_analytics(business_id, hour);
CREATE INDEX IF NOT EXISTS idx_peak_analytics_day_of_week ON public.peak_pricing_analytics(business_id, day_of_week);

-- Add peak pricing settings to existing businesses
DO $$
BEGIN
    -- Add peak pricing settings to businesses table if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'businesses' AND column_name = 'peak_pricing_settings'
    ) THEN
        ALTER TABLE public.businesses ADD COLUMN peak_pricing_settings JSONB DEFAULT '{
            "enable_peak_pricing": false,
            "peak_start_time": "09:00",
            "peak_end_time": "17:00",
            "peak_days": [1, 2, 3, 4, 5],
            "peak_pricing_type": "multiplier",
            "peak_multiplier": 1.5,
            "peak_fixed_addition": 0.00,
            "peak_show_pricing_breakdown": true,
            "peak_require_confirmation": false
        }'::jsonb;
    END IF;
END $$;

-- Update existing businesses with default peak pricing settings
UPDATE public.businesses 
SET peak_pricing_settings = COALESCE(peak_pricing_settings, '{
    "enable_peak_pricing": false,
    "peak_start_time": "09:00",
    "peak_end_time": "17:00",
    "peak_days": [1, 2, 3, 4, 5],
    "peak_pricing_type": "multiplier",
    "peak_multiplier": 1.5,
    "peak_fixed_addition": 0.00,
    "peak_show_pricing_breakdown": true,
    "peak_require_confirmation": false
}'::jsonb)
WHERE peak_pricing_settings IS NULL;

-- Create function to calculate peak pricing for a booking
CREATE OR REPLACE FUNCTION calculate_peak_pricing(
    business_uuid UUID,
    booking_date DATE,
    booking_time TIME,
    base_price DECIMAL(10,2)
)
RETURNS TABLE (
    is_peak BOOLEAN,
    peak_price DECIMAL(10,2),
    peak_surcharge DECIMAL(10,2),
    peak_multiplier DECIMAL(3,2),
    pricing_type TEXT,
    rule_name TEXT
) AS $$
DECLARE
    day_of_week INTEGER;
    matching_rule RECORD;
BEGIN
    -- Get day of week (0 = Sunday, 1 = Monday, etc.)
    day_of_week := EXTRACT(DOW FROM booking_date);
    
    -- Find the highest priority active rule that matches
    SELECT * INTO matching_rule
    FROM public.peak_pricing_rules
    WHERE business_id = business_uuid
    AND is_active = true
    AND day_of_week = ANY(days)
    AND booking_time >= start_time
    AND booking_time <= end_time
    ORDER BY priority DESC
    LIMIT 1;
    
    -- If no matching rule found, return base pricing
    IF matching_rule IS NULL THEN
        RETURN QUERY SELECT false, base_price, 0.00::DECIMAL(10,2), 1.00::DECIMAL(3,2), 'none'::TEXT, ''::TEXT;
        RETURN;
    END IF;
    
    -- Calculate peak pricing based on rule type
    CASE matching_rule.pricing_type
        WHEN 'multiplier' THEN
            RETURN QUERY SELECT 
                true,
                (base_price * matching_rule.multiplier)::DECIMAL(10,2),
                ((base_price * matching_rule.multiplier) - base_price)::DECIMAL(10,2),
                matching_rule.multiplier,
                matching_rule.pricing_type,
                matching_rule.name;
        WHEN 'fixed' THEN
            RETURN QUERY SELECT 
                true,
                (base_price + matching_rule.fixed_amount)::DECIMAL(10,2),
                matching_rule.fixed_amount,
                ((base_price + matching_rule.fixed_amount) / base_price)::DECIMAL(3,2),
                matching_rule.pricing_type,
                matching_rule.name;
        ELSE
            RETURN QUERY SELECT 
                true,
                base_price,
                0.00::DECIMAL(10,2),
                1.00::DECIMAL(3,2),
                matching_rule.pricing_type,
                matching_rule.name;
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Create function to update peak pricing analytics
CREATE OR REPLACE FUNCTION update_peak_pricing_analytics(
    business_uuid UUID,
    booking_date DATE,
    booking_time TIME,
    booking_amount DECIMAL(10,2),
    is_peak BOOLEAN
)
RETURNS VOID AS $$
DECLARE
    hour_of_day INTEGER;
    day_of_week INTEGER;
BEGIN
    -- Extract hour and day of week
    hour_of_day := EXTRACT(HOUR FROM booking_time);
    day_of_week := EXTRACT(DOW FROM booking_date);
    
    -- Insert or update analytics record
    INSERT INTO public.peak_pricing_analytics (
        business_id, date, hour, day_of_week,
        total_bookings, peak_bookings,
        total_revenue, peak_revenue
    ) VALUES (
        business_uuid, booking_date, hour_of_day, day_of_week,
        1, CASE WHEN is_peak THEN 1 ELSE 0 END,
        booking_amount, CASE WHEN is_peak THEN booking_amount ELSE 0.00 END
    )
    ON CONFLICT (business_id, date, hour)
    DO UPDATE SET
        total_bookings = peak_pricing_analytics.total_bookings + 1,
        peak_bookings = peak_pricing_analytics.peak_bookings + CASE WHEN is_peak THEN 1 ELSE 0 END,
        total_revenue = peak_pricing_analytics.total_revenue + booking_amount,
        peak_revenue = peak_pricing_analytics.peak_revenue + CASE WHEN is_peak THEN booking_amount ELSE 0.00 END,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update analytics when bookings are created
CREATE OR REPLACE FUNCTION trigger_update_peak_analytics()
RETURNS TRIGGER AS $$
DECLARE
    peak_info RECORD;
BEGIN
    -- Calculate peak pricing for the new booking
    SELECT * INTO peak_info
    FROM calculate_peak_pricing(
        NEW.business_id,
        NEW.date::DATE,
        NEW.appointment_time::TIME,
        NEW.amount
    );
    
    -- Update analytics
    PERFORM update_peak_pricing_analytics(
        NEW.business_id,
        NEW.date::DATE,
        NEW.appointment_time::TIME,
        NEW.amount,
        peak_info.is_peak
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for bookings table
DROP TRIGGER IF EXISTS trigger_peak_analytics_bookings ON public.bookings;
CREATE TRIGGER trigger_peak_analytics_bookings
    AFTER INSERT ON public.bookings
    FOR EACH ROW
    EXECUTE FUNCTION trigger_update_peak_analytics();

-- Add RLS (Row Level Security) policies
ALTER TABLE public.peak_pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peak_pricing_analytics ENABLE ROW LEVEL SECURITY;

-- Policy for business owners to manage their peak pricing rules
CREATE POLICY "Business owners can manage their peak pricing rules" ON public.peak_pricing_rules
    FOR ALL USING (
        business_id IN (
            SELECT id FROM public.businesses 
            WHERE user_id = auth.uid()
        )
    );

-- Policy for business owners to view their analytics
CREATE POLICY "Business owners can view their peak pricing analytics" ON public.peak_pricing_analytics
    FOR SELECT USING (
        business_id IN (
            SELECT id FROM public.businesses 
            WHERE user_id = auth.uid()
        )
    );

-- Add comments for documentation
COMMENT ON TABLE public.peak_pricing_rules IS 'Dynamic peak pricing rules for businesses';
COMMENT ON COLUMN public.peak_pricing_rules.days IS 'Array of day numbers (0=Sunday, 1=Monday, ..., 6=Saturday)';
COMMENT ON COLUMN public.peak_pricing_rules.priority IS 'Rule priority - higher numbers take precedence';
COMMENT ON COLUMN public.peak_pricing_rules.multiplier IS 'Price multiplier for multiplier pricing type';
COMMENT ON COLUMN public.peak_pricing_rules.fixed_amount IS 'Fixed amount to add for fixed pricing type';

COMMENT ON TABLE public.peak_pricing_analytics IS 'Analytics data for peak pricing performance';
COMMENT ON COLUMN public.peak_pricing_analytics.hour IS 'Hour of day (0-23)';
COMMENT ON COLUMN public.peak_pricing_analytics.day_of_week IS 'Day of week (0=Sunday, 1=Monday, ..., 6=Saturday)';

-- Insert sample peak pricing rules for testing (optional)
-- INSERT INTO public.peak_pricing_rules (business_id, name, description, days, start_time, end_time, pricing_type, multiplier, priority) 
-- VALUES ('your-business-id', 'Weekday Peak', 'Higher pricing during weekday business hours', '{1,2,3,4,5}', '09:00:00', '17:00:00', 'multiplier', 1.5, 1);

-- INSERT INTO public.peak_pricing_rules (business_id, name, description, days, start_time, end_time, pricing_type, fixed_amount, priority) 
-- VALUES ('your-business-id', 'Weekend Premium', 'Fixed premium for weekend bookings', '{0,6}', '08:00:00', '20:00:00', 'fixed', 25.00, 2);

RAISE NOTICE 'Peak pricing system database migration completed successfully!';