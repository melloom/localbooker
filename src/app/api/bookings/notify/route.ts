import { NextRequest, NextResponse } from 'next/server';
import { bookingNotificationService } from '@/lib/services/bookingNotificationService';

export async function POST(request: NextRequest) {
  try {
    const bookingEvent = await request.json();

    // Validate required fields
    if (!bookingEvent.type || !bookingEvent.bookingId || !bookingEvent.customerEmail) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: type, bookingId, customerEmail' },
        { status: 400 }
      );
    }

    // Send the notification
    const success = await bookingNotificationService.sendBookingNotification(bookingEvent);

    if (success) {
      return NextResponse.json({
        success: true,
        message: `${bookingEvent.type} notification sent successfully`,
        bookingId: bookingEvent.bookingId,
        customerEmail: bookingEvent.customerEmail
      });
    } else {
      return NextResponse.json(
        { success: false, error: 'Failed to send notification' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Booking notification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}