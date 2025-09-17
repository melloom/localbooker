import { NextRequest, NextResponse } from 'next/server';
import { emailService } from '@/lib/services/emailService';

export async function POST(request: NextRequest) {
  try {
    const { email, notificationType, businessName } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Test data
    const testData = {
      service: 'Test Service',
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      customerName: 'Test Customer',
      reminderType: '24h'
    };

    let success = false;
    let message = '';

    switch (notificationType) {
      case 'booking_confirmation':
        success = await emailService.sendBookingConfirmation(email, testData, businessName || 'Test Business');
        message = 'Booking confirmation email sent';
        break;
      case 'booking_reminder':
        success = await emailService.sendBookingReminder(email, testData, businessName || 'Test Business', '24h');
        message = 'Booking reminder email sent';
        break;
      case 'cancellation':
        success = await emailService.sendCancellationEmail(email, testData, businessName || 'Test Business');
        message = 'Cancellation email sent';
        break;
      case 'marketing':
        success = await emailService.sendMarketingEmail(email, { message: 'This is a test marketing email!' }, businessName || 'Test Business');
        message = 'Marketing email sent';
        break;
      default:
        // Send a generic test email
        success = await emailService.sendEmail({
          to: email,
          subject: '✅ Test Email - Your Business Notification System',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                <h1 style="margin: 0; font-size: 24px;">🎉 Test Email Successful!</h1>
              </div>
              <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
                <h2>Your Email System is Working Perfectly!</h2>
                <p>Hi there,</p>
                <p>This is a test email to verify that your notification system is working correctly. If you're receiving this email, everything is set up properly!</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3>📧 Email System Status:</h3>
                  <ul>
                    <li>✅ Gmail SMTP: Connected</li>
                    <li>✅ Email Templates: Ready</li>
                    <li>✅ Notification System: Active</li>
                    <li>✅ Business Email: ${process.env.SMTP_USER || 'Configured'}</li>
                  </ul>
                </div>
                
                <p><strong>What's Next?</strong></p>
                <p>You can now send professional email notifications to your customers including:</p>
                <ul>
                  <li>📅 Booking confirmations</li>
                  <li>⏰ Appointment reminders</li>
                  <li>❌ Cancellation notices</li>
                  <li>📢 Marketing emails</li>
                  <li>⭐ Service follow-ups</li>
                </ul>
                
                <p>Best regards,<br>Your Business Team</p>
              </div>
            </div>
          `,
          text: `
Test Email - Your Business Notification System

Your Email System is Working Perfectly!

Hi there,

This is a test email to verify that your notification system is working correctly. If you're receiving this email, everything is set up properly!

Email System Status:
✅ Gmail SMTP: Connected
✅ Email Templates: Ready  
✅ Notification System: Active
✅ Business Email: ${process.env.SMTP_USER || 'Configured'}

What's Next?
You can now send professional email notifications to your customers including:
📅 Booking confirmations
⏰ Appointment reminders
❌ Cancellation notices
📢 Marketing emails
⭐ Service follow-ups

Best regards,
Your Business Team
          `
        });
        message = 'Test email sent successfully!';
    }

    if (success) {
      return NextResponse.json({
        success: true,
        message,
        notificationType: notificationType || 'generic_test'
      });
    } else {
      console.error('Email sending failed - success was false');
      return NextResponse.json(
        { success: false, error: 'Failed to send test email' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Test notification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 