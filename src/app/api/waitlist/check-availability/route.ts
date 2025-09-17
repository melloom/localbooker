import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST /api/waitlist/check-availability - Check if booking is available or if waitlist should be offered
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      serviceId,
      date,
      time
    } = body;

    if (!businessId || !serviceId || !date || !time) {
      return NextResponse.json({ error: 'Business ID, service ID, date, and time are required' }, { status: 400 });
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
    const waitlistEnabled = settings.waitlist_enabled;

    // Check existing bookings for this time slot
    const { data: existingBookings, error: bookingError } = await supabase
      .from('bookings')
      .select('id, status')
      .eq('business_id', businessId)
      .eq('date', date)
      .eq('appointment_time', time)
      .in('status', ['pending', 'confirmed']);

    if (bookingError) {
      console.error('Error checking existing bookings:', bookingError);
      return NextResponse.json({ error: 'Failed to check availability' }, { status: 500 });
    }

    // Get service details
    const { data: service, error: serviceError } = await supabase
      .from('services')
      .select('*')
      .eq('id', serviceId)
      .single();

    if (serviceError || !service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const concurrentBookings = settings.concurrent_bookings || 1;
    const isAvailable = existingBookings.length < concurrentBookings;

    // Check daily booking limits
    const { data: dailyBookings, error: dailyError } = await supabase
      .from('bookings')
      .select('id')
      .eq('business_id', businessId)
      .eq('date', date)
      .in('status', ['pending', 'confirmed']);

    if (dailyError) {
      console.error('Error checking daily bookings:', dailyError);
      return NextResponse.json({ error: 'Failed to check daily availability' }, { status: 500 });
    }

    const maxDailyBookings = settings.max_bookings_per_day || 20;
    const isDailyLimitReached = dailyBookings.length >= maxDailyBookings;

    // Check hourly booking limits
    const { data: hourlyBookings, error: hourlyError } = await supabase
      .from('bookings')
      .select('id')
      .eq('business_id', businessId)
      .eq('date', date)
      .eq('appointment_time', time)
      .in('status', ['pending', 'confirmed']);

    if (hourlyError) {
      console.error('Error checking hourly bookings:', hourlyError);
      return NextResponse.json({ error: 'Failed to check hourly availability' }, { status: 500 });
    }

    const maxHourlyBookings = settings.max_bookings_per_hour || 2;
    const isHourlyLimitReached = hourlyBookings.length >= maxHourlyBookings;

    // Determine availability
    const isFullyAvailable = isAvailable && !isDailyLimitReached && !isHourlyLimitReached;

    // Check waitlist availability if booking is not available
    let waitlistInfo = null;
    if (!isFullyAvailable && waitlistEnabled) {
      // Check current waitlist size
      const { count: waitlistCount } = await supabase
        .from('waitlist')
        .select('*', { count: 'exact', head: true })
        .eq('business_id', businessId)
        .eq('status', 'waiting');

      const maxWaitlistSize = settings.max_waitlist_size || 50;
      const waitlistAvailable = !waitlistCount || waitlistCount < maxWaitlistSize;

      if (waitlistAvailable) {
        waitlistInfo = {
          available: true,
          currentSize: waitlistCount || 0,
          maxSize: maxWaitlistSize,
          estimatedWaitTime: calculateEstimatedWaitTime(waitlistCount || 0)
        };
      } else {
        waitlistInfo = {
          available: false,
          reason: 'Waitlist is full'
        };
      }
    }

    return NextResponse.json({
      available: isFullyAvailable,
      reasons: {
        timeSlotFull: !isAvailable,
        dailyLimitReached: isDailyLimitReached,
        hourlyLimitReached: isHourlyLimitReached
      },
      waitlistEnabled,
      waitlistInfo,
      limits: {
        concurrentBookings,
        maxDailyBookings,
        maxHourlyBookings,
        currentDailyBookings: dailyBookings.length,
        currentHourlyBookings: hourlyBookings.length,
        currentTimeSlotBookings: existingBookings.length
      }
    });
  } catch (error) {
    console.error('Error in check-availability:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Helper function to calculate estimated wait time
function calculateEstimatedWaitTime(currentWaitlistSize: number): string {
  if (currentWaitlistSize === 0) {
    return 'Immediate';
  } else if (currentWaitlistSize <= 5) {
    return '1-2 days';
  } else if (currentWaitlistSize <= 15) {
    return '3-5 days';
  } else if (currentWaitlistSize <= 30) {
    return '1-2 weeks';
  } else {
    return '2+ weeks';
  }
}