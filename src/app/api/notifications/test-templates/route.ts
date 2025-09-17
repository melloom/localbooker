import { NextRequest, NextResponse } from 'next/server';
import { emailService } from '@/lib/services/emailService';

export async function POST(request: NextRequest) {
  try {
    const { email, templateType, businessName } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Sample data for testing with realistic booking details
    const sampleData = {
      customerName: 'John Doe',
      customerEmail: email, // Use the actual test email provided
      customerPhone: '(555) 123-4567',
      service: 'Premium Haircut & Styling',
      serviceDescription: 'Full haircut with wash, cut, style, and consultation',
      date: 'January 20, 2024',
      time: '2:00 PM',
      endTime: '3:00 PM',
      duration: '60 minutes',
      location: 'Downtown Salon',
      address: '123 Main Street, Suite 200, City, State 12345',
      price: '$75.00',
      totalPrice: '$75.00',
      deposit: '$25.00',
      bookingId: 'BK-2024-001',
      customMessage: 'Thank you for choosing our premium service! We look forward to making you look amazing.',
      cancellationReason: 'Due to staff illness, we need to reschedule your appointment.',
      reminderType: '24h',
      businessPhone: '(555) 987-6543',
      businessEmail: 'info@yourbusiness.com',
      businessWebsite: 'www.yourbusiness.com',
      businessAddress: '123 Main Street, Suite 200, City, State 12345',
      staffName: 'Sarah Johnson',
      staffEmail: 'sarah@yourbusiness.com',
      staffPhone: '(555) 987-6543',
      notes: 'Customer prefers shorter on the sides',
      specialInstructions: 'Please use organic products only',
      preparationNotes: 'Please arrive with clean, dry hair',
      whatToBring: 'Just yourself! We provide all tools and products',
      parkingInfo: 'Free parking available in the back lot',
      reschedulePolicy: 'Please reschedule at least 24 hours in advance',
      cancellationPolicy: 'Cancellations within 24 hours may incur a fee',
      paymentMethod: 'Credit Card ending in 1234',
      status: 'Confirmed',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z'
    };

    let success = false;
    let message = '';

    switch (templateType) {
      case 'booking_confirmation':
        success = await emailService.sendBookingConfirmation(email, sampleData, businessName || 'Test Business');
        message = 'Booking confirmation email sent';
        break;
      case 'booking_reminder':
        success = await emailService.sendBookingReminder(email, sampleData, businessName || 'Test Business', '24h');
        message = 'Booking reminder email sent';
        break;
      case 'cancellation':
        success = await emailService.sendCancellationEmail(email, sampleData, businessName || 'Test Business');
        message = 'Cancellation email sent';
        break;
      case 'no_show_followup':
        success = await emailService.sendNoShowFollowUp(email, sampleData, businessName || 'Test Business');
        message = 'No-show follow-up email sent';
        break;
      case 'marketing':
        success = await emailService.sendMarketingEmail(email, { message: 'Get 20% off your next appointment!' }, businessName || 'Test Business');
        message = 'Marketing email sent';
        break;
      case 'service_followup':
        success = await emailService.sendServiceFollowUp(email, sampleData, businessName || 'Test Business');
        message = 'Service follow-up email sent';
        break;
      case 'birthday':
        success = await emailService.sendBirthdayEmail(email, sampleData, businessName || 'Test Business');
        message = 'Birthday email sent';
        break;
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid template type' },
          { status: 400 }
        );
    }

    if (success) {
      return NextResponse.json({
        success: true,
        message,
        templateType,
        sampleData
      });
    } else {
      return NextResponse.json(
        { success: false, error: 'Failed to send email' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Template test error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}