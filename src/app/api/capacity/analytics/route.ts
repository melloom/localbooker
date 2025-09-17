import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/capacity/analytics - Get capacity analytics and insights
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const period = searchParams.get('period') || 'week'; // week, month, quarter
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    if (!businessId) {
      return NextResponse.json({ error: 'Business ID is required' }, { status: 400 });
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
    const capacityLimits = {
      daily: settings.max_bookings_per_day || 20,
      hourly: settings.max_bookings_per_hour || 2,
      weekly: settings.max_bookings_per_week || 100,
      monthly: settings.max_bookings_per_month || 400
    };

    // Calculate date range based on period
    let dateRange;
    const now = new Date();
    
    if (startDate && endDate) {
      dateRange = { start: startDate, end: endDate };
    } else {
      switch (period) {
        case 'week':
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay());
          dateRange = {
            start: weekStart.toISOString().split('T')[0],
            end: now.toISOString().split('T')[0]
          };
          break;
        case 'month':
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          dateRange = {
            start: monthStart.toISOString().split('T')[0],
            end: now.toISOString().split('T')[0]
          };
          break;
        case 'quarter':
          const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          dateRange = {
            start: quarterStart.toISOString().split('T')[0],
            end: now.toISOString().split('T')[0]
          };
          break;
        default:
          dateRange = {
            start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            end: now.toISOString().split('T')[0]
          };
      }
    }

    // Get booking data for the period
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('*')
      .eq('business_id', businessId)
      .gte('date', dateRange.start)
      .lte('date', dateRange.end)
      .in('status', ['pending', 'confirmed', 'completed', 'cancelled']);

    if (bookingsError) {
      console.error('Error fetching bookings:', bookingsError);
      return NextResponse.json({ error: 'Failed to fetch booking data' }, { status: 500 });
    }

    // Calculate analytics
    const analytics = calculateCapacityAnalytics(bookings || [], capacityLimits, dateRange);

    return NextResponse.json({
      period,
      dateRange,
      capacityLimits,
      analytics
    });
  } catch (error) {
    console.error('Error in capacity analytics:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Helper function to calculate capacity analytics
function calculateCapacityAnalytics(bookings: any[], capacityLimits: any, dateRange: any) {
  // Group bookings by date
  const bookingsByDate = bookings.reduce((acc, booking) => {
    const date = booking.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(booking);
    return acc;
  }, {} as Record<string, any[]>);

  // Calculate daily statistics
  const dailyStats = Object.entries(bookingsByDate).map(([date, dayBookings]) => {
    const confirmedBookings = dayBookings.filter(b => b.status === 'confirmed');
    const completedBookings = dayBookings.filter(b => b.status === 'completed');
    const cancelledBookings = dayBookings.filter(b => b.status === 'cancelled');
    const pendingBookings = dayBookings.filter(b => b.status === 'pending');

    // Group by hour for hourly analysis
    const hourlyStats = dayBookings.reduce((acc, booking) => {
      const hour = booking.appointment_time?.substring(0, 2) || '00';
      if (!acc[hour]) {
        acc[hour] = 0;
      }
      acc[hour]++;
      return acc;
    }, {} as Record<string, number>);

    return {
      date,
      total: dayBookings.length,
      confirmed: confirmedBookings.length,
      completed: completedBookings.length,
      cancelled: cancelledBookings.length,
      pending: pendingBookings.length,
      utilization: Math.round((dayBookings.length / capacityLimits.daily) * 100),
      hourlyStats,
      peakHour: Object.entries(hourlyStats).reduce((a, b) => hourlyStats[a[0]] > hourlyStats[b[0]] ? a : b, ['00', 0])[0]
    };
  });

  // Calculate overall statistics
  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
  const completedBookings = bookings.filter(b => b.status === 'completed').length;
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;

  // Calculate utilization metrics
  const totalDays = Math.ceil((new Date(dateRange.end).getTime() - new Date(dateRange.start).getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const averageDailyUtilization = dailyStats.length > 0 
    ? Math.round(dailyStats.reduce((sum, day) => sum + day.utilization, 0) / dailyStats.length)
    : 0;

  const maxDailyUtilization = dailyStats.length > 0 
    ? Math.max(...dailyStats.map(day => day.utilization))
    : 0;

  // Find peak days
  const peakDays = dailyStats
    .filter(day => day.utilization >= 80)
    .sort((a, b) => b.utilization - a.utilization)
    .slice(0, 5);

  // Calculate hourly patterns
  const hourlyPatterns = bookings.reduce((acc, booking) => {
    const hour = booking.appointment_time?.substring(0, 2) || '00';
    if (!acc[hour]) {
      acc[hour] = 0;
    }
    acc[hour]++;
    return acc;
  }, {} as Record<string, number>);

  const peakHours = Object.entries(hourlyPatterns)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([hour, count]) => ({
      hour: `${hour}:00`,
      count,
      utilization: Math.round((count / capacityLimits.hourly) * 100)
    }));

  // Calculate revenue metrics (if service prices are available)
  const totalRevenue = bookings
    .filter(b => b.status === 'completed')
    .reduce((sum, booking) => sum + (booking.amount || 0), 0);

  const averageBookingValue = completedBookings > 0 ? totalRevenue / completedBookings : 0;

  // Calculate capacity efficiency
  const capacityEfficiency = {
    overall: averageDailyUtilization,
    peak: maxDailyUtilization,
    consistency: calculateConsistency(dailyStats.map(day => day.utilization)),
    underutilized: dailyStats.filter(day => day.utilization < 50).length,
    overutilized: dailyStats.filter(day => day.utilization > 90).length
  };

  // Generate insights
  const insights = generateInsights({
    dailyStats,
    capacityEfficiency,
    peakHours,
    peakDays,
    totalBookings,
    averageDailyUtilization,
    maxDailyUtilization
  });

  return {
    summary: {
      totalBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      pendingBookings,
      totalRevenue,
      averageBookingValue,
      averageDailyUtilization,
      maxDailyUtilization,
      capacityEfficiency
    },
    dailyStats,
    peakHours,
    peakDays,
    hourlyPatterns,
    insights
  };
}

// Helper function to calculate consistency (lower is more consistent)
function calculateConsistency(utilizations: number[]) {
  if (utilizations.length === 0) return 0;
  
  const mean = utilizations.reduce((sum, val) => sum + val, 0) / utilizations.length;
  const variance = utilizations.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / utilizations.length;
  return Math.round(Math.sqrt(variance));
}

// Helper function to generate insights
function generateInsights(data: any) {
  const insights = [];

  // Utilization insights
  if (data.averageDailyUtilization < 50) {
    insights.push({
      type: 'warning',
      category: 'utilization',
      title: 'Low Capacity Utilization',
      message: `Average utilization is ${data.averageDailyUtilization}%. Consider reducing capacity limits or increasing marketing efforts.`,
      priority: 'medium'
    });
  } else if (data.averageDailyUtilization > 90) {
    insights.push({
      type: 'success',
      category: 'utilization',
      title: 'High Capacity Utilization',
      message: `Average utilization is ${data.averageDailyUtilization}%. Consider increasing capacity or raising prices.`,
      priority: 'high'
    });
  }

  // Peak hours insights
  if (data.peakHours.length > 0) {
    const topPeakHour = data.peakHours[0];
    insights.push({
      type: 'info',
      category: 'peak_hours',
      title: 'Peak Hour Analysis',
      message: `Peak booking time is ${topPeakHour.hour} with ${topPeakHour.count} bookings (${topPeakHour.utilization}% utilization).`,
      priority: 'low'
    });
  }

  // Consistency insights
  if (data.capacityEfficiency.consistency > 30) {
    insights.push({
      type: 'warning',
      category: 'consistency',
      title: 'Inconsistent Booking Patterns',
      message: `Booking patterns are inconsistent (${data.capacityEfficiency.consistency}% variance). Consider implementing better scheduling strategies.`,
      priority: 'medium'
    });
  }

  // Peak days insights
  if (data.peakDays.length > 0) {
    insights.push({
      type: 'info',
      category: 'peak_days',
      title: 'Peak Days Identified',
      message: `Found ${data.peakDays.length} days with >80% utilization. Consider adjusting capacity or pricing for these days.`,
      priority: 'medium'
    });
  }

  // Overutilization insights
  if (data.capacityEfficiency.overutilized > 0) {
    insights.push({
      type: 'error',
      category: 'overutilization',
      title: 'Capacity Overload',
      message: `${data.capacityEfficiency.overutilized} days exceeded 90% capacity. Consider increasing daily limits or implementing waitlists.`,
      priority: 'high'
    });
  }

  return insights;
}