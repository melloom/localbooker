import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST /api/pricing/peak - Calculate peak pricing for a booking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      serviceId,
      date,
      time,
      basePrice
    } = body;

    if (!businessId || !serviceId || !date || !time || basePrice === undefined) {
      return NextResponse.json({ 
        error: 'Business ID, service ID, date, time, and base price are required' 
      }, { status: 400 });
    }

    // Get business settings
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('settings')
      .eq('id', businessId)
      .single();

    if (businessError || !business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    const settings = business.settings?.booking_settings || {};
    
    // Check if peak pricing is enabled
    if (!settings.enable_peak_pricing) {
      return NextResponse.json({
        isPeakHours: false,
        basePrice: basePrice,
        peakPrice: basePrice,
        peakSurcharge: 0,
        peakMultiplier: 1,
        peakType: 'none',
        pricingBreakdown: {
          base: basePrice,
          surcharge: 0,
          total: basePrice
        },
        peakHours: null,
        peakDays: null
      });
    }

    // Check if current booking is during peak hours
    const isPeakHours = isBookingInPeakHours(date, time, settings);
    
    if (!isPeakHours) {
      return NextResponse.json({
        isPeakHours: false,
        basePrice: basePrice,
        peakPrice: basePrice,
        peakSurcharge: 0,
        peakMultiplier: 1,
        peakType: 'none',
        pricingBreakdown: {
          base: basePrice,
          surcharge: 0,
          total: basePrice
        },
        peakHours: {
          start: settings.peak_start_time || '09:00',
          end: settings.peak_end_time || '17:00'
        },
        peakDays: settings.peak_days || []
      });
    }

    // Calculate peak pricing
    const peakPricing = calculatePeakPricing(basePrice, settings);

    return NextResponse.json({
      isPeakHours: true,
      basePrice: basePrice,
      peakPrice: peakPricing.total,
      peakSurcharge: peakPricing.surcharge,
      peakMultiplier: peakPricing.multiplier,
      peakType: settings.peak_pricing_type || 'multiplier',
      pricingBreakdown: peakPricing.breakdown,
      peakHours: {
        start: settings.peak_start_time || '09:00',
        end: settings.peak_end_time || '17:00'
      },
      peakDays: settings.peak_days || [],
      showBreakdown: settings.peak_show_pricing_breakdown !== false,
      requireConfirmation: settings.peak_require_confirmation || false
    });
  } catch (error) {
    console.error('Error in peak pricing calculation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Helper function to check if booking is in peak hours
function isBookingInPeakHours(date: string, time: string, settings: any): boolean {
  // Check if it's a peak day
  const bookingDate = new Date(date);
  const dayOfWeek = bookingDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const peakDays = settings.peak_days || [];
  
  if (peakDays.length > 0 && !peakDays.includes(dayOfWeek)) {
    return false;
  }

  // Check if it's in peak time range
  const peakStart = settings.peak_start_time || '09:00';
  const peakEnd = settings.peak_end_time || '17:00';
  
  return time >= peakStart && time <= peakEnd;
}

// Helper function to calculate peak pricing
function calculatePeakPricing(basePrice: number, settings: any) {
  const pricingType = settings.peak_pricing_type || 'multiplier';
  
  let peakPrice = basePrice;
  let surcharge = 0;
  let multiplier = 1;

  switch (pricingType) {
    case 'multiplier':
      multiplier = settings.peak_multiplier || 1.5;
      peakPrice = basePrice * multiplier;
      surcharge = peakPrice - basePrice;
      break;
      
    case 'fixed':
      surcharge = settings.peak_fixed_addition || 0;
      peakPrice = basePrice + surcharge;
      multiplier = peakPrice / basePrice;
      break;
      
    case 'custom':
      // For custom pricing, you could implement more complex rules here
      // For now, default to multiplier
      multiplier = settings.peak_multiplier || 1.5;
      peakPrice = basePrice * multiplier;
      surcharge = peakPrice - basePrice;
      break;
      
    default:
      // Default to no peak pricing
      peakPrice = basePrice;
      surcharge = 0;
      multiplier = 1;
  }

  return {
    total: Math.round(peakPrice * 100) / 100, // Round to 2 decimal places
    surcharge: Math.round(surcharge * 100) / 100,
    multiplier: Math.round(multiplier * 100) / 100,
    breakdown: {
      base: Math.round(basePrice * 100) / 100,
      surcharge: Math.round(surcharge * 100) / 100,
      total: Math.round(peakPrice * 100) / 100
    }
  };
}