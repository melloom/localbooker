import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { bookingId, customerEmail, reason } = await request.json();

    if (!bookingId || !customerEmail) {
      return NextResponse.json(
        { success: false, error: 'Booking ID and customer email are required' },
        { status: 400 }
      );
    }

    // First, get the booking and business data to check cancellation policy
    const { data: bookingData, error: bookingError } = await supabase
      .from('bookings')
      .select(`
        *,
        businesses!inner(
          id,
          name,
          settings,
          slug
        )
      `)
      .eq('id', bookingId)
      .eq('customer_email', customerEmail)
      .single();

    if (bookingError || !bookingData) {
      return NextResponse.json(
        { success: false, error: 'Booking not found or email does not match' },
        { status: 404 }
      );
    }

    // Check if booking can be cancelled (not already cancelled or completed)
    if (bookingData.status === 'cancelled') {
      return NextResponse.json(
        { success: false, error: 'Booking is already cancelled' },
        { status: 400 }
      );
    }

    if (bookingData.status === 'completed') {
      return NextResponse.json(
        { success: false, error: 'Cannot cancel a completed booking' },
        { status: 400 }
      );
    }

    // Check business cancellation policy
    const businessSettings = bookingData.businesses?.settings;
    const allowCancellations = businessSettings?.booking_settings?.allow_cancellations ?? true;
    
    if (!allowCancellations) {
      return NextResponse.json(
        { success: false, error: 'Customer cancellations are not allowed for this business' },
        { status: 403 }
      );
    }

    // Check cancellation notice period
    const cancellationNotice = businessSettings?.booking_settings?.cancellation_notice || 24; // hours
    const bookingDateTime = new Date(`${bookingData.date}T${bookingData.appointment_time}`);
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilBooking < cancellationNotice) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Cancellation must be made at least ${cancellationNotice} hours before the appointment`,
          hoursRemaining: Math.round(hoursUntilBooking)
        },
        { status: 400 }
      );
    }

    // Update booking status to cancelled
    const { error: updateError } = await supabase
      .from('bookings')
      .update({
        status: 'cancelled',
        notes: `Cancelled by customer: ${reason || 'No reason provided'}`,
        updated_at: new Date().toISOString()
      })
      .eq('id', bookingId);

    if (updateError) {
      console.error('Error cancelling booking:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to cancel booking' },
        { status: 500 }
      );
    }

    // TODO: Send cancellation confirmation email to customer
    // TODO: Send notification to business owner

    return NextResponse.json({
      success: true,
      message: 'Booking cancelled successfully',
      booking: {
        id: bookingData.id,
        service: bookingData.service,
        date: bookingData.date,
        appointment_time: bookingData.appointment_time,
        status: 'cancelled'
      }
    });

  } catch (error) {
    console.error('Cancellation error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve booking details for cancellation
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId');
    const customerEmail = searchParams.get('email');

    if (!bookingId || !customerEmail) {
      return NextResponse.json(
        { success: false, error: 'Booking ID and customer email are required' },
        { status: 400 }
      );
    }

    const { data: bookingData, error: bookingError } = await supabase
      .from('bookings')
      .select(`
        *,
        businesses!inner(
          id,
          name,
          settings,
          slug
        )
      `)
      .eq('id', bookingId)
      .eq('customer_email', customerEmail)
      .single();

    if (bookingError || !bookingData) {
      return NextResponse.json(
        { success: false, error: 'Booking not found or email does not match' },
        { status: 404 }
      );
    }

    // Check if cancellation is allowed
    const businessSettings = bookingData.businesses?.settings;
    const allowCancellations = businessSettings?.booking_settings?.allow_cancellations ?? true;
    const cancellationNotice = businessSettings?.booking_settings?.cancellation_notice || 24;
    
    const bookingDateTime = new Date(`${bookingData.date}T${bookingData.appointment_time}`);
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    const canCancel = allowCancellations && 
                     bookingData.status !== 'cancelled' && 
                     bookingData.status !== 'completed' &&
                     hoursUntilBooking >= cancellationNotice;

    return NextResponse.json({
      success: true,
      booking: {
        id: bookingData.id,
        customer_name: bookingData.customer_name,
        service: bookingData.service,
        date: bookingData.date,
        appointment_time: bookingData.appointment_time,
        status: bookingData.status,
        amount: bookingData.amount,
        notes: bookingData.notes
      },
      business: {
        name: bookingData.businesses.name,
        slug: bookingData.businesses.slug
      },
      cancellationPolicy: {
        allowed: allowCancellations,
        noticeRequired: cancellationNotice,
        hoursUntilBooking: Math.round(hoursUntilBooking),
        canCancel
      }
    });

  } catch (error) {
    console.error('Get booking error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}