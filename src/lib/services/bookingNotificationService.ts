/**
 * Booking Notification Service
 * Automatically sends email notifications for booking events
 */

import { emailService } from './emailService';
import { EmailTemplateData } from '@/lib/templates/emailTemplates';

export interface BookingEvent {
  type: 'booking_created' | 'booking_updated' | 'booking_cancelled' | 'booking_reminder' | 'no_show';
  bookingId: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  businessId: string;
  businessName: string;
  businessPhone?: string;
  businessEmail?: string;
  businessAddress?: string;
  businessWebsite?: string;
  serviceId: string;
  serviceName: string;
  serviceDescription?: string;
  staffId?: string;
  staffName?: string;
  staffEmail?: string;
  staffPhone?: string;
  appointmentDate: string;
  appointmentTime: string;
  endTime?: string;
  duration?: string;
  location?: string;
  address?: string;
  price?: string;
  totalPrice?: string;
  deposit?: string;
  paymentMethod?: string;
  status: string;
  notes?: string;
  specialInstructions?: string;
  preparationNotes?: string;
  whatToBring?: string;
  parkingInfo?: string;
  reschedulePolicy?: string;
  cancellationPolicy?: string;
  customMessage?: string;
  reminderType?: '1week' | '24h' | '1h' | '30min';
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export class BookingNotificationService {
  private static instance: BookingNotificationService;

  private constructor() {}

  public static getInstance(): BookingNotificationService {
    if (!BookingNotificationService.instance) {
      BookingNotificationService.instance = new BookingNotificationService();
    }
    return BookingNotificationService.instance;
  }

  /**
   * Send notification for booking events
   */
  async sendBookingNotification(event: BookingEvent): Promise<boolean> {
    try {
      console.log(`Sending ${event.type} notification for booking ${event.bookingId}`);

      const templateData: EmailTemplateData = {
        businessName: event.businessName,
        customerName: event.customerName,
        customerEmail: event.customerEmail,
        customerPhone: event.customerPhone,
        serviceName: event.serviceName,
        serviceDescription: event.serviceDescription,
        date: this.formatDate(event.appointmentDate),
        time: this.formatTime(event.appointmentTime),
        endTime: event.endTime ? this.formatTime(event.endTime) : undefined,
        duration: event.duration,
        location: event.location,
        address: event.address,
        price: event.price,
        totalPrice: event.totalPrice,
        deposit: event.deposit,
        bookingId: event.bookingId,
        businessPhone: event.businessPhone,
        businessEmail: event.businessEmail,
        businessAddress: event.businessAddress,
        businessWebsite: event.businessWebsite,
        staffName: event.staffName,
        staffEmail: event.staffEmail,
        staffPhone: event.staffPhone,
        notes: event.notes,
        specialInstructions: event.specialInstructions,
        preparationNotes: event.preparationNotes,
        whatToBring: event.whatToBring,
        parkingInfo: event.parkingInfo,
        reschedulePolicy: event.reschedulePolicy,
        cancellationPolicy: event.cancellationPolicy,
        customMessage: event.customMessage,
        reminderType: event.reminderType,
        cancellationReason: event.cancellationReason,
        paymentMethod: event.paymentMethod,
        status: event.status,
        createdAt: event.createdAt,
        updatedAt: event.updatedAt
      };

      switch (event.type) {
        case 'booking_created':
          return await emailService.sendBookingConfirmation(event.customerEmail, templateData, event.businessName);
        
        case 'booking_updated':
          return await emailService.sendBookingConfirmation(event.customerEmail, templateData, event.businessName);
        
        case 'booking_cancelled':
          return await emailService.sendCancellationEmail(event.customerEmail, templateData, event.businessName);
        
        case 'booking_reminder':
          return await emailService.sendBookingReminder(event.customerEmail, templateData, event.businessName, event.reminderType || '24h');
        
        case 'no_show':
          return await emailService.sendNoShowFollowUp(event.customerEmail, templateData, event.businessName);
        
        default:
          console.error('Unknown booking event type:', event.type);
          return false;
      }
    } catch (error) {
      console.error('Error sending booking notification:', error);
      return false;
    }
  }

  /**
   * Send booking confirmation when customer books
   */
  async sendBookingConfirmation(bookingData: BookingEvent): Promise<boolean> {
    return await this.sendBookingNotification({
      ...bookingData,
      type: 'booking_created'
    });
  }

  /**
   * Send update notification when booking is modified
   */
  async sendBookingUpdate(bookingData: BookingEvent): Promise<boolean> {
    return await this.sendBookingNotification({
      ...bookingData,
      type: 'booking_updated'
    });
  }

  /**
   * Send cancellation notification
   */
  async sendBookingCancellation(bookingData: BookingEvent): Promise<boolean> {
    return await this.sendBookingNotification({
      ...bookingData,
      type: 'booking_cancelled'
    });
  }

  /**
   * Send reminder notification
   */
  async sendBookingReminder(bookingData: BookingEvent, reminderType: '1week' | '24h' | '1h' | '30min'): Promise<boolean> {
    return await this.sendBookingNotification({
      ...bookingData,
      type: 'booking_reminder',
      reminderType
    });
  }

  /**
   * Send no-show follow-up
   */
  async sendNoShowFollowUp(bookingData: BookingEvent): Promise<boolean> {
    return await this.sendBookingNotification({
      ...bookingData,
      type: 'no_show'
    });
  }

  /**
   * Schedule reminder notifications
   */
  async scheduleReminders(bookingData: BookingEvent): Promise<void> {
    const appointmentDate = new Date(bookingData.appointmentDate);
    const now = new Date();

    // Calculate reminder times
    const oneWeekBefore = new Date(appointmentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneDayBefore = new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000);
    const oneHourBefore = new Date(appointmentDate.getTime() - 60 * 60 * 1000);
    const thirtyMinutesBefore = new Date(appointmentDate.getTime() - 30 * 60 * 1000);

    // Schedule reminders (in a real app, you'd use a job queue like Bull or Agenda)
    console.log('Scheduling reminders for booking:', bookingData.bookingId);
    console.log('1 week reminder:', oneWeekBefore);
    console.log('24h reminder:', oneDayBefore);
    console.log('1h reminder:', oneHourBefore);
    console.log('30min reminder:', thirtyMinutesBefore);

    // For now, we'll just log the schedule. In production, you'd:
    // 1. Store these in a database
    // 2. Use a job scheduler to send them at the right time
    // 3. Handle timezone conversions properly
  }

  /**
   * Format date for display
   */
  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Format time for display
   */
  private formatTime(timeString: string): string {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }
}

export const bookingNotificationService = BookingNotificationService.getInstance();