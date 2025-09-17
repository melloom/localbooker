import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST /api/capacity/check - Check capacity for a specific time slot
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      serviceId,
      date,
      time,
      duration = 60 // Default duration in minutes
    } = body;

    if (!businessId || !serviceId || !date || !time) {
      return NextResponse.json({ error: 'Business ID, service ID, date, and time are required' }, { status: 400 });
    }

    // Get business settings and service details
    const [businessResult, serviceResult] = await Promise.all([
      supabase
        .from('businesses')
        .select('settings')
        .eq('id', businessId)
        .single(),
      supabase
        .from('services')
        .select('*')
        .eq('id', serviceId)
        .single()
    ]);

    if (businessResult.error || !businessResult.data) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    if (serviceResult.error || !serviceResult.data) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const business = businessResult.data;
    const service = serviceResult.data;
    const settings = business.settings?.booking_settings || {};

    // Calculate capacity limits
    const capacityLimits = calculateCapacityLimits(settings, service, date, time);

    // Check current bookings for the time slot
    const { data: timeSlotBookings, error: timeSlotError } = await supabase
      .from('bookings')
      .select('id, status, duration_minutes')
      .eq('business_id', businessId)
      .eq('date', date)
      .eq('appointment_time', time)
      .in('status', ['pending', 'confirmed']);

    if (timeSlotError) {
      console.error('Error checking time slot bookings:', timeSlotError);
      return NextResponse.json({ error: 'Failed to check time slot capacity' }, { status: 500 });
    }

    // Check daily bookings
    const { data: dailyBookings, error: dailyError } = await supabase
      .from('bookings')
      .select('id, status')
      .eq('business_id', businessId)
      .eq('date', date)
      .in('status', ['pending', 'confirmed']);

    if (dailyError) {
      console.error('Error checking daily bookings:', dailyError);
      return NextResponse.json({ error: 'Failed to check daily capacity' }, { status: 500 });
    }

    // Check hourly bookings (for the hour containing this time slot)
    const hourStart = time.substring(0, 2) + ':00';
    const hourEnd = (parseInt(time.substring(0, 2)) + 1).toString().padStart(2, '0') + ':00';
    
    const { data: hourlyBookings, error: hourlyError } = await supabase
      .from('bookings')
      .select('id, status')
      .eq('business_id', businessId)
      .eq('date', date)
      .gte('appointment_time', hourStart)
      .lt('appointment_time', hourEnd)
      .in('status', ['pending', 'confirmed']);

    if (hourlyError) {
      console.error('Error checking hourly bookings:', hourlyError);
      return NextResponse.json({ error: 'Failed to check hourly capacity' }, { status: 500 });
    }

    // Check weekly bookings (for the week containing this date)
    const dateObj = new Date(date);
    const weekStart = new Date(dateObj);
    weekStart.setDate(dateObj.getDate() - dateObj.getDay());
    const weekStartStr = weekStart.toISOString().split('T')[0];
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const weekEndStr = weekEnd.toISOString().split('T')[0];

    const { data: weeklyBookings, error: weeklyError } = await supabase
      .from('bookings')
      .select('id, status')
      .eq('business_id', businessId)
      .gte('date', weekStartStr)
      .lte('date', weekEndStr)
      .in('status', ['pending', 'confirmed']);

    if (weeklyError) {
      console.error('Error checking weekly bookings:', weeklyError);
      return NextResponse.json({ error: 'Failed to check weekly capacity' }, { status: 500 });
    }

    // Check monthly bookings (for the month containing this date)
    const monthStart = date.substring(0, 7) + '-01';
    const monthEnd = new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0).toISOString().split('T')[0];

    const { data: monthlyBookings, error: monthlyError } = await supabase
      .from('bookings')
      .select('id, status')
      .eq('business_id', businessId)
      .gte('date', monthStart)
      .lte('date', monthEnd)
      .in('status', ['pending', 'confirmed']);

    if (monthlyError) {
      console.error('Error checking monthly bookings:', monthlyError);
      return NextResponse.json({ error: 'Failed to check monthly capacity' }, { status: 500 });
    }

    // Calculate current usage
    const currentUsage = {
      timeSlot: timeSlotBookings.length,
      daily: dailyBookings.length,
      hourly: hourlyBookings.length,
      weekly: weeklyBookings.length,
      monthly: monthlyBookings.length
    };

    // Check if any limits are exceeded
    const capacityStatus = {
      timeSlot: {
        available: currentUsage.timeSlot < capacityLimits.concurrent,
        current: currentUsage.timeSlot,
        limit: capacityLimits.concurrent,
        remaining: Math.max(0, capacityLimits.concurrent - currentUsage.timeSlot)
      },
      daily: {
        available: currentUsage.daily < capacityLimits.daily,
        current: currentUsage.daily,
        limit: capacityLimits.daily,
        remaining: Math.max(0, capacityLimits.daily - currentUsage.daily)
      },
      hourly: {
        available: currentUsage.hourly < capacityLimits.hourly,
        current: currentUsage.hourly,
        limit: capacityLimits.hourly,
        remaining: Math.max(0, capacityLimits.hourly - currentUsage.hourly)
      },
      weekly: {
        available: currentUsage.weekly < capacityLimits.weekly,
        current: currentUsage.weekly,
        limit: capacityLimits.weekly,
        remaining: Math.max(0, capacityLimits.weekly - currentUsage.weekly)
      },
      monthly: {
        available: currentUsage.monthly < capacityLimits.monthly,
        current: currentUsage.monthly,
        limit: capacityLimits.monthly,
        remaining: Math.max(0, capacityLimits.monthly - currentUsage.monthly)
      }
    };

    // Overall availability
    const isAvailable = Object.values(capacityStatus).every(limit => limit.available);

    // Calculate capacity percentage
    const capacityPercentage = Math.round(
      (currentUsage.daily / capacityLimits.daily) * 100
    );

    // Check if alerts should be triggered
    const alertThreshold = settings.capacity_alert_threshold || 80;
    const shouldAlert = settings.enable_capacity_alerts && capacityPercentage >= alertThreshold;

    return NextResponse.json({
      available: isAvailable,
      capacityLimits,
      currentUsage,
      capacityStatus,
      capacityPercentage,
      shouldAlert,
      alertThreshold,
      peakHours: isPeakHours(time, settings),
      serviceCapacity: service.duration_minutes || 60,
      recommendations: generateCapacityRecommendations(capacityStatus, capacityPercentage)
    });
  } catch (error) {
    console.error('Error in capacity check:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Helper function to calculate capacity limits based on settings
function calculateCapacityLimits(settings: any, service: any, date: string, time: string) {
  const baseLimits = {
    concurrent: settings.concurrent_bookings || 1,
    daily: settings.max_bookings_per_day || 20,
    hourly: settings.max_bookings_per_hour || 2,
    weekly: settings.max_bookings_per_week || 100,
    monthly: settings.max_bookings_per_month || 400
  };

  // Apply peak hours reduction if enabled
  if (settings.enable_peak_capacity && isPeakHours(time, settings)) {
    const reduction = (settings.peak_capacity_reduction || 20) / 100;
    return {
      concurrent: Math.max(1, Math.floor(baseLimits.concurrent * (1 - reduction))),
      daily: Math.max(1, Math.floor(baseLimits.daily * (1 - reduction))),
      hourly: Math.max(1, Math.floor(baseLimits.hourly * (1 - reduction))),
      weekly: Math.max(1, Math.floor(baseLimits.weekly * (1 - reduction))),
      monthly: Math.max(1, Math.floor(baseLimits.monthly * (1 - reduction)))
    };
  }

  return baseLimits;
}

// Helper function to check if current time is within peak hours
function isPeakHours(time: string, settings: any) {
  if (!settings.enable_peak_capacity) return false;

  const currentTime = time;
  const peakStart = settings.peak_start_time || '09:00';
  const peakEnd = settings.peak_end_time || '17:00';

  return currentTime >= peakStart && currentTime <= peakEnd;
}

// Helper function to generate capacity recommendations
function generateCapacityRecommendations(capacityStatus: any, capacityPercentage: number) {
  const recommendations = [];

  if (capacityPercentage >= 90) {
    recommendations.push({
      type: 'warning',
      message: 'Capacity is very high. Consider increasing limits or adjusting schedule.'
    });
  } else if (capacityPercentage >= 75) {
    recommendations.push({
      type: 'info',
      message: 'Capacity is getting high. Monitor closely for the rest of the day.'
    });
  }

  if (!capacityStatus.timeSlot.available) {
    recommendations.push({
      type: 'error',
      message: 'This time slot is fully booked. Consider offering alternative times.'
    });
  }

  if (!capacityStatus.daily.available) {
    recommendations.push({
      type: 'error',
      message: 'Daily capacity limit reached. Consider increasing daily limits.'
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: 'success',
      message: 'Capacity is healthy. Current booking levels are sustainable.'
    });
  }

  return recommendations;
}