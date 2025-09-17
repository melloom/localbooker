import { NextRequest, NextResponse } from 'next/server';
import { bookingNotificationService } from '@/lib/services/bookingNotificationService';

export async function POST(request: NextRequest) {
  try {
    const { email, eventType, businessName } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Sample booking data for testing
    const sampleBooking = {
      type: eventType || 'booking_created',
      bookingId: 'BK-2024-TEST-001',
      customerId: 'CUST-001',
      customerEmail: email,
      customerName: 'John Doe',
      customerPhone: '(555) 123-4567',
      businessId: 'BIZ-001',
      businessName: businessName || 'Your Business',
      businessPhone: '(555) 987-6543',
      businessEmail: 'info@yourbusiness.com',
      businessAddress: '123 Main Street, Suite 200, City, State 12345',
      businessWebsite: 'www.yourbusiness.com',
      serviceId: 'SVC-001',
      serviceName: 'Premium Haircut & Styling',
      serviceDescription: 'Full haircut with wash, cut, style, and consultation',
      staffId: 'STAFF-001',
      staffName: 'Sarah Johnson',
      staffEmail: 'sarah@yourbusiness.com',
      staffPhone: '(555) 987-6543',
      appointmentDate: '2024-01-20',
      appointmentTime: '14:00',
      endTime: '15:00',
      duration: '60 minutes',
      location: 'Downtown Salon',
      address: '123 Main Street, Suite 200, City, State 12345',
      price: '$75.00',
      totalPrice: '$75.00',
      deposit: '$25.00',
      paymentMethod: 'Credit Card ending in 1234',
      status: 'Confirmed',
      notes: 'Customer prefers shorter on the sides',
      specialInstructions: 'Please use organic products only',
      preparationNotes: 'Please arrive with clean, dry hair',
      whatToBring: 'Just yourself! We provide all tools and products',
      parkingInfo: 'Free parking available in the back lot',
      reschedulePolicy: 'Please reschedule at least 24 hours in advance',
      cancellationPolicy: 'Cancellations within 24 hours may incur a fee',
      customMessage: 'Thank you for choosing our premium service! We look forward to making you look amazing.',
      reminderType: '24h' as const,
      cancellationReason: 'Due to staff illness, we need to reschedule your appointment.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Send the notification
    const success = await bookingNotificationService.sendBookingNotification(sampleBooking);

    if (success) {
      return NextResponse.json({
        success: true,
        message: `${eventType || 'booking_created'} notification sent successfully`,
        eventType: eventType || 'booking_created',
        bookingId: sampleBooking.bookingId,
        customerEmail: email,
        sampleData: sampleBooking
      });
    } else {
      return NextResponse.json(
        { success: false, error: 'Failed to send notification' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Test booking notification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}