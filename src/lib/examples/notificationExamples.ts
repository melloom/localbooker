/**
 * Notification Service Usage Examples
 * This file shows how to use the notification system in your application
 */

import { notificationService } from '../services/notificationService';

// Example 1: Send booking confirmation to customer
export async function sendBookingConfirmation(bookingData: any) {
  try {
    const result = await notificationService.sendNotification({
      type: 'booking_confirmation',
      recipient: {
        email: bookingData.customerEmail,
        phone: bookingData.customerPhone
      },
      businessId: bookingData.businessId,
      businessName: bookingData.businessName,
      data: {
        customerName: bookingData.customerName,
        service: bookingData.service,
        date: bookingData.date,
        time: bookingData.time,
        location: bookingData.location,
        price: bookingData.price
      },
      channels: {
        email: true,
        sms: true
      },
      priority: 'normal'
    });

    console.log('Booking confirmation sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send booking confirmation:', error);
    throw error;
  }
}

// Example 2: Send reminder to customer
export async function sendBookingReminder(bookingData: any, reminderType: string) {
  try {
    const result = await notificationService.sendNotification({
      type: 'booking_reminder',
      recipient: {
        email: bookingData.customerEmail,
        phone: bookingData.customerPhone
      },
      businessId: bookingData.businessId,
      businessName: bookingData.businessName,
      data: {
        customerName: bookingData.customerName,
        service: bookingData.service,
        date: bookingData.date,
        time: bookingData.time,
        reminderType: reminderType
      },
      channels: {
        email: true,
        sms: reminderType === '30min' || reminderType === '1h' // SMS for urgent reminders
      },
      priority: reminderType === '30min' ? 'high' : 'normal'
    });

    console.log('Booking reminder sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send booking reminder:', error);
    throw error;
  }
}

// Example 3: Notify business owner of new booking
export async function notifyBusinessOwner(bookingData: any, ownerSettings: any) {
  try {
    const result = await notificationService.sendNotification({
      type: 'new_booking',
      recipient: {
        email: ownerSettings.email,
        phone: ownerSettings.phone,
        deviceTokens: ownerSettings.deviceTokens
      },
      businessId: bookingData.businessId,
      businessName: bookingData.businessName,
      data: {
        customerName: bookingData.customerName,
        service: bookingData.service,
        date: bookingData.date,
        time: bookingData.time,
        phone: bookingData.customerPhone,
        email: bookingData.customerEmail,
        notes: bookingData.notes
      },
      channels: {
        email: ownerSettings.emailNotifications,
        sms: ownerSettings.smsNotifications,
        push: ownerSettings.pushNotifications,
        slack: ownerSettings.slackNotifications
      },
      priority: 'normal'
    });

    console.log('Business owner notified:', result);
    return result;
  } catch (error) {
    console.error('Failed to notify business owner:', error);
    throw error;
  }
}

// Example 4: Send security alert
export async function sendSecurityAlert(alertData: any, businessId: string, businessName: string) {
  try {
    const result = await notificationService.sendNotification({
      type: 'security_alert',
      recipient: {
        email: alertData.userEmail,
        deviceTokens: alertData.deviceTokens
      },
      businessId: businessId,
      businessName: businessName,
      data: {
        alertType: alertData.type,
        message: alertData.message,
        severity: alertData.severity,
        ipAddress: alertData.ipAddress,
        deviceInfo: alertData.deviceInfo,
        timestamp: new Date().toISOString()
      },
      channels: {
        email: true,
        push: true,
        slack: true // Send to security channel
      },
      priority: alertData.severity === 'high' ? 'urgent' : 'high'
    });

    console.log('Security alert sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send security alert:', error);
    throw error;
  }
}

// Example 5: Send daily schedule summary
export async function sendDailySchedule(scheduleData: any, businessId: string, businessName: string) {
  try {
    const result = await notificationService.sendNotification({
      type: 'daily_schedule',
      recipient: {
        email: scheduleData.ownerEmail,
        deviceTokens: scheduleData.deviceTokens
      },
      businessId: businessId,
      businessName: businessName,
      data: {
        date: scheduleData.date,
        totalBookings: scheduleData.totalBookings,
        totalRevenue: scheduleData.totalRevenue,
        upcomingAppointments: scheduleData.upcoming,
        completedAppointments: scheduleData.completed,
        cancellations: scheduleData.cancellations
      },
      channels: {
        email: true,
        push: true,
        slack: true
      },
      priority: 'normal',
      scheduledFor: new Date(scheduleData.date + ' 08:00:00') // Send at 8 AM
    });

    console.log('Daily schedule sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send daily schedule:', error);
    throw error;
  }
}

// Example 6: Send marketing email
export async function sendMarketingEmail(customerData: any, campaignData: any, businessName: string) {
  try {
    const result = await notificationService.sendNotification({
      type: 'marketing',
      recipient: {
        email: customerData.email
      },
      businessId: customerData.businessId,
      businessName: businessName,
      data: {
        customerName: customerData.name,
        campaignTitle: campaignData.title,
        campaignMessage: campaignData.message,
        offerCode: campaignData.offerCode,
        expirationDate: campaignData.expirationDate,
        unsubscribeUrl: campaignData.unsubscribeUrl
      },
      channels: {
        email: true
      },
      priority: 'low'
    });

    console.log('Marketing email sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send marketing email:', error);
    throw error;
  }
}

// Example 7: Send cancellation notification
export async function sendCancellationNotification(bookingData: any, reason: string) {
  try {
    const result = await notificationService.sendNotification({
      type: 'cancellation',
      recipient: {
        email: bookingData.customerEmail,
        phone: bookingData.customerPhone
      },
      businessId: bookingData.businessId,
      businessName: bookingData.businessName,
      data: {
        customerName: bookingData.customerName,
        service: bookingData.service,
        date: bookingData.date,
        time: bookingData.time,
        reason: reason,
        rescheduleUrl: bookingData.rescheduleUrl
      },
      channels: {
        email: true,
        sms: true
      },
      priority: 'normal'
    });

    console.log('Cancellation notification sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send cancellation notification:', error);
    throw error;
  }
}

// Example 8: Send no-show follow-up
export async function sendNoShowFollowUp(bookingData: any) {
  try {
    const result = await notificationService.sendNotification({
      type: 'no_show_followup',
      recipient: {
        email: bookingData.customerEmail,
        phone: bookingData.customerPhone
      },
      businessId: bookingData.businessId,
      businessName: bookingData.businessName,
      data: {
        customerName: bookingData.customerName,
        service: bookingData.service,
        date: bookingData.date,
        time: bookingData.time,
        rescheduleUrl: bookingData.rescheduleUrl,
        contactPhone: bookingData.businessPhone
      },
      channels: {
        email: true,
        sms: true
      },
      priority: 'normal'
    });

    console.log('No-show follow-up sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send no-show follow-up:', error);
    throw error;
  }
}

// Example 9: Send service follow-up
export async function sendServiceFollowUp(bookingData: any, serviceData: any) {
  try {
    const result = await notificationService.sendNotification({
      type: 'service_followup',
      recipient: {
        email: bookingData.customerEmail
      },
      businessId: bookingData.businessId,
      businessName: bookingData.businessName,
      data: {
        customerName: bookingData.customerName,
        service: bookingData.service,
        date: bookingData.date,
        ratingUrl: serviceData.ratingUrl,
        reviewUrl: serviceData.reviewUrl,
        nextAppointmentUrl: serviceData.nextAppointmentUrl,
        feedback: serviceData.feedback
      },
      channels: {
        email: true
      },
      priority: 'low'
    });

    console.log('Service follow-up sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send service follow-up:', error);
    throw error;
  }
}

// Example 10: Send birthday/anniversary email
export async function sendBirthdayEmail(customerData: any, businessName: string) {
  try {
    const result = await notificationService.sendNotification({
      type: 'birthday',
      recipient: {
        email: customerData.email
      },
      businessId: customerData.businessId,
      businessName: businessName,
      data: {
        customerName: customerData.name,
        birthdayOffer: customerData.birthdayOffer,
        discountCode: customerData.discountCode,
        expirationDate: customerData.expirationDate,
        bookingUrl: customerData.bookingUrl
      },
      channels: {
        email: true
      },
      priority: 'low'
    });

    console.log('Birthday email sent:', result);
    return result;
  } catch (error) {
    console.error('Failed to send birthday email:', error);
    throw error;
  }
}

// Example 11: Queue notification for later
export async function queueNotification(notificationData: any) {
  try {
    await notificationService.queueNotification(notificationData);
    console.log('Notification queued successfully');
  } catch (error) {
    console.error('Failed to queue notification:', error);
    throw error;
  }
}

// Example 12: Send to multiple recipients
export async function sendBulkNotification(recipients: any[], notificationData: any) {
  try {
    const results = await Promise.allSettled(
      recipients.map(recipient => 
        notificationService.sendNotification({
          ...notificationData,
          recipient: {
            email: recipient.email,
            phone: recipient.phone,
            deviceTokens: recipient.deviceTokens
          }
        })
      )
    );

    const successful = results.filter(result => result.status === 'fulfilled').length;
    const failed = results.filter(result => result.status === 'rejected').length;

    console.log(`Bulk notification sent: ${successful} successful, ${failed} failed`);
    return { successful, failed, results };
  } catch (error) {
    console.error('Failed to send bulk notification:', error);
    throw error;
  }
}