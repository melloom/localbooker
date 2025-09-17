/**
 * Email Templates for Business Notifications
 * Professional, responsive email templates for different notification types
 */

export interface EmailTemplateData {
  businessName: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  serviceName: string;
  serviceDescription?: string;
  date: string;
  time: string;
  endTime?: string;
  duration?: string;
  location?: string;
  address?: string;
  price?: string;
  totalPrice?: string;
  deposit?: string;
  bookingId?: string;
  cancellationReason?: string;
  reminderType?: string;
  businessPhone?: string;
  businessEmail?: string;
  businessWebsite?: string;
  businessAddress?: string;
  customMessage?: string;
  staffName?: string;
  staffEmail?: string;
  staffPhone?: string;
  notes?: string;
  specialInstructions?: string;
  preparationNotes?: string;
  whatToBring?: string;
  parkingInfo?: string;
  reschedulePolicy?: string;
  cancellationPolicy?: string;
  paymentMethod?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export class EmailTemplates {
  /**
   * Base HTML template with responsive design
   */
  private static getBaseTemplate(content: string, businessName: string): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${businessName} - Notification</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
        }
        .email-container {
            background-color: #ffffff;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: 600;
        }
        .content {
            padding: 30px 20px;
        }
        .booking-details {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border-radius: 12px;
            padding: 25px;
            margin: 25px 0;
            border: 1px solid #dee2e6;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
            padding: 8px 0;
            border-bottom: 1px solid #e9ecef;
        }
        .detail-row:last-child {
            border-bottom: none;
            margin-bottom: 0;
        }
        .detail-label {
            font-weight: 600;
            color: #495057;
            font-size: 14px;
        }
        .detail-value {
            color: #212529;
            font-weight: 500;
            text-align: right;
            max-width: 60%;
        }
        .section-title {
            font-size: 18px;
            font-weight: 700;
            color: #212529;
            margin: 25px 0 15px 0;
            padding-bottom: 8px;
            border-bottom: 2px solid #667eea;
        }
        .info-box {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
        }
        .info-box.warning {
            background-color: #f8d7da;
            border-color: #f5c6cb;
        }
        .info-box.success {
            background-color: #d4edda;
            border-color: #c3e6cb;
        }
        .contact-info {
            background-color: #e3f2fd;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .contact-item {
            display: flex;
            align-items: center;
            margin-bottom: 8px;
        }
        .contact-item:last-child {
            margin-bottom: 0;
        }
        .contact-icon {
            width: 20px;
            height: 20px;
            margin-right: 10px;
            color: #667eea;
        }
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
        }
        .footer {
            background-color: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #6c757d;
            font-size: 14px;
        }
        .footer a {
            color: #667eea;
            text-decoration: none;
        }
        .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
        }
        .status-confirmed {
            background-color: #d4edda;
            color: #155724;
        }
        .status-cancelled {
            background-color: #f8d7da;
            color: #721c24;
        }
        .status-reminder {
            background-color: #fff3cd;
            color: #856404;
        }
        @media (max-width: 600px) {
            body {
                padding: 10px;
            }
            .content {
                padding: 20px 15px;
            }
            .detail-row {
                flex-direction: column;
            }
            .detail-label {
                margin-bottom: 5px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>${businessName}</h1>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>Thank you for choosing ${businessName}!</p>
            <p>
                <a href="mailto:${businessName.toLowerCase().replace(/\s+/g, '')}@example.com">Contact Us</a> | 
                <a href="#">Privacy Policy</a> | 
                <a href="#">Terms of Service</a>
            </p>
        </div>
    </div>
</body>
</html>`;
  }

  /**
   * Booking Confirmation Email Template
   */
  static getBookingConfirmation(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const subject = `✅ Booking Confirmed - ${data.serviceName} on ${data.date} at ${data.time}`;
    
    const html = this.getBaseTemplate(`
      <h2>🎉 Your Booking is Confirmed!</h2>
      <p>Hi ${data.customerName},</p>
      <p>Great news! Your appointment has been successfully confirmed. We're looking forward to seeing you!</p>
      
      <div class="booking-details">
        <h3 class="section-title">📅 Appointment Details</h3>
        <div class="detail-row">
          <span class="detail-label">Service:</span>
          <span class="detail-value">${data.serviceName}</span>
        </div>
        ${data.serviceDescription ? `
        <div class="detail-row">
          <span class="detail-label">Description:</span>
          <span class="detail-value">${data.serviceDescription}</span>
        </div>
        ` : ''}
        <div class="detail-row">
          <span class="detail-label">Date:</span>
          <span class="detail-value">${data.date}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Start Time:</span>
          <span class="detail-value">${data.time}</span>
        </div>
        ${data.endTime ? `
        <div class="detail-row">
          <span class="detail-label">End Time:</span>
          <span class="detail-value">${data.endTime}</span>
        </div>
        ` : ''}
        ${data.duration ? `
        <div class="detail-row">
          <span class="detail-label">Duration:</span>
          <span class="detail-value">${data.duration}</span>
        </div>
        ` : ''}
        ${data.bookingId ? `
        <div class="detail-row">
          <span class="detail-label">Booking ID:</span>
          <span class="detail-value">${data.bookingId}</span>
        </div>
        ` : ''}
      </div>

      ${data.location || data.address ? `
      <div class="booking-details">
        <h3 class="section-title">📍 Location</h3>
        ${data.location ? `
        <div class="detail-row">
          <span class="detail-label">Location:</span>
          <span class="detail-value">${data.location}</span>
        </div>
        ` : ''}
        ${data.address ? `
        <div class="detail-row">
          <span class="detail-label">Address:</span>
          <span class="detail-value">${data.address}</span>
        </div>
        ` : ''}
        ${data.parkingInfo ? `
        <div class="detail-row">
          <span class="detail-label">Parking:</span>
          <span class="detail-value">${data.parkingInfo}</span>
        </div>
        ` : ''}
      </div>
      ` : ''}

      ${data.price || data.totalPrice ? `
      <div class="booking-details">
        <h3 class="section-title">💰 Payment Details</h3>
        ${data.price ? `
        <div class="detail-row">
          <span class="detail-label">Service Price:</span>
          <span class="detail-value">${data.price}</span>
        </div>
        ` : ''}
        ${data.totalPrice ? `
        <div class="detail-row">
          <span class="detail-label">Total Amount:</span>
          <span class="detail-value">${data.totalPrice}</span>
        </div>
        ` : ''}
        ${data.deposit ? `
        <div class="detail-row">
          <span class="detail-label">Deposit Paid:</span>
          <span class="detail-value">${data.deposit}</span>
        </div>
        ` : ''}
        ${data.paymentMethod ? `
        <div class="detail-row">
          <span class="detail-label">Payment Method:</span>
          <span class="detail-value">${data.paymentMethod}</span>
        </div>
        ` : ''}
      </div>
      ` : ''}

      ${data.staffName ? `
      <div class="booking-details">
        <h3 class="section-title">👨‍💼 Your Service Provider</h3>
        <div class="detail-row">
          <span class="detail-label">Staff Member:</span>
          <span class="detail-value">${data.staffName}</span>
        </div>
        ${data.staffEmail ? `
        <div class="detail-row">
          <span class="detail-label">Email:</span>
          <span class="detail-value">${data.staffEmail}</span>
        </div>
        ` : ''}
        ${data.staffPhone ? `
        <div class="detail-row">
          <span class="detail-label">Phone:</span>
          <span class="detail-value">${data.staffPhone}</span>
        </div>
        ` : ''}
      </div>
      ` : ''}

      ${data.preparationNotes || data.whatToBring || data.specialInstructions ? `
      <div class="info-box">
        <h4>📋 Important Information</h4>
        ${data.preparationNotes ? `<p><strong>Preparation:</strong> ${data.preparationNotes}</p>` : ''}
        ${data.whatToBring ? `<p><strong>What to Bring:</strong> ${data.whatToBring}</p>` : ''}
        ${data.specialInstructions ? `<p><strong>Special Instructions:</strong> ${data.specialInstructions}</p>` : ''}
      </div>
      ` : ''}

      <div class="info-box success">
        <h4>✅ What's Next?</h4>
        <ul>
          <li>You'll receive a reminder 24 hours before your appointment</li>
          <li>Please arrive 5-10 minutes early</li>
          <li>If you need to reschedule, please contact us at least 24 hours in advance</li>
        </ul>
      </div>

      ${data.reschedulePolicy || data.cancellationPolicy ? `
      <div class="info-box warning">
        <h4>📋 Policies</h4>
        ${data.reschedulePolicy ? `<p><strong>Reschedule Policy:</strong> ${data.reschedulePolicy}</p>` : ''}
        ${data.cancellationPolicy ? `<p><strong>Cancellation Policy:</strong> ${data.cancellationPolicy}</p>` : ''}
      </div>
      ` : ''}

      ${data.customMessage ? `
      <div class="info-box">
        <p><em>${data.customMessage}</em></p>
      </div>
      ` : ''}

      ${data.businessPhone || data.businessEmail || data.businessAddress ? `
      <div class="contact-info">
        <h4>📞 Contact Information</h4>
        ${data.businessPhone ? `
        <div class="contact-item">
          <span class="contact-icon">📞</span>
          <span>Phone: ${data.businessPhone}</span>
        </div>
        ` : ''}
        ${data.businessEmail ? `
        <div class="contact-item">
          <span class="contact-icon">📧</span>
          <span>Email: ${data.businessEmail}</span>
        </div>
        ` : ''}
        ${data.businessAddress ? `
        <div class="contact-item">
          <span class="contact-icon">📍</span>
          <span>Address: ${data.businessAddress}</span>
        </div>
        ` : ''}
        ${data.businessWebsite ? `
        <div class="contact-item">
          <span class="contact-icon">🌐</span>
          <span>Website: ${data.businessWebsite}</span>
        </div>
        ` : ''}
      </div>
      ` : ''}
      
      <p>If you have any questions, don't hesitate to reach out!</p>
      <p>Best regards,<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
Booking Confirmed - ${data.serviceName}

Hi ${data.customerName},

Your appointment has been successfully confirmed!

Service: ${data.serviceName}
Date: ${data.date}
Time: ${data.time}
${data.duration ? `Duration: ${data.duration}` : ''}
${data.location ? `Location: ${data.location}` : ''}
${data.price ? `Price: ${data.price}` : ''}
${data.bookingId ? `Booking ID: ${data.bookingId}` : ''}

What's Next?
- You'll receive a reminder 24 hours before your appointment
- Please arrive 5-10 minutes early
- If you need to reschedule, please contact us at least 24 hours in advance

${data.customMessage ? data.customMessage : ''}

If you have any questions, don't hesitate to reach out!

Best regards,
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }

  /**
   * Booking Reminder Email Template
   */
  static getBookingReminder(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const reminderText = data.reminderType === '24h' ? '24 hours' : 
                        data.reminderType === '1h' ? '1 hour' : 
                        data.reminderType === '30min' ? '30 minutes' : 'soon';
    
    const subject = `Reminder: ${data.serviceName} appointment ${reminderText}`;
    
    const html = this.getBaseTemplate(`
      <h2>⏰ Appointment Reminder</h2>
      <p>Hi ${data.customerName},</p>
      <p>This is a friendly reminder about your upcoming appointment with ${data.businessName}.</p>
      
      <div class="booking-details">
        <div class="detail-row">
          <span class="detail-label">Service:</span>
          <span class="detail-value">${data.serviceName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date:</span>
          <span class="detail-value">${data.date}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time:</span>
          <span class="detail-value">${data.time}</span>
        </div>
        ${data.duration ? `
        <div class="detail-row">
          <span class="detail-label">Duration:</span>
          <span class="detail-value">${data.duration}</span>
        </div>
        ` : ''}
        ${data.location ? `
        <div class="detail-row">
          <span class="detail-label">Location:</span>
          <span class="detail-value">${data.location}</span>
        </div>
        ` : ''}
      </div>
      
      <p><strong>Important Reminders:</strong></p>
      <ul>
        <li>Please arrive 5-10 minutes early</li>
        <li>Bring any required documents or items</li>
        <li>If you need to reschedule, please contact us as soon as possible</li>
      </ul>
      
      <p>We're excited to see you soon!</p>
      <p>Best regards,<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
Appointment Reminder - ${data.serviceName}

Hi ${data.customerName},

This is a friendly reminder about your upcoming appointment.

Service: ${data.serviceName}
Date: ${data.date}
Time: ${data.time}
${data.duration ? `Duration: ${data.duration}` : ''}
${data.location ? `Location: ${data.location}` : ''}

Important Reminders:
- Please arrive 5-10 minutes early
- Bring any required documents or items
- If you need to reschedule, please contact us as soon as possible

We're excited to see you soon!

Best regards,
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }

  /**
   * Booking Cancellation Email Template
   */
  static getBookingCancellation(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const subject = `Appointment Cancelled - ${data.serviceName}`;
    
    const html = this.getBaseTemplate(`
      <h2>❌ Appointment Cancelled</h2>
      <p>Hi ${data.customerName},</p>
      <p>We're sorry to inform you that your appointment has been cancelled.</p>
      
      <div class="booking-details">
        <div class="detail-row">
          <span class="detail-label">Service:</span>
          <span class="detail-value">${data.serviceName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date:</span>
          <span class="detail-value">${data.date}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time:</span>
          <span class="detail-value">${data.time}</span>
        </div>
        ${data.bookingId ? `
        <div class="detail-row">
          <span class="detail-label">Booking ID:</span>
          <span class="detail-value">${data.bookingId}</span>
        </div>
        ` : ''}
      </div>
      
      ${data.cancellationReason ? `
      <p><strong>Cancellation Reason:</strong></p>
      <p>${data.cancellationReason}</p>
      ` : ''}
      
      <p>We apologize for any inconvenience this may cause. If you'd like to reschedule, please contact us and we'll be happy to help you find a new appointment time.</p>
      
      <p>Thank you for your understanding.</p>
      <p>Best regards,<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
Appointment Cancelled - ${data.serviceName}

Hi ${data.customerName},

We're sorry to inform you that your appointment has been cancelled.

Service: ${data.serviceName}
Date: ${data.date}
Time: ${data.time}
${data.bookingId ? `Booking ID: ${data.bookingId}` : ''}

${data.cancellationReason ? `Cancellation Reason: ${data.cancellationReason}` : ''}

We apologize for any inconvenience this may cause. If you'd like to reschedule, please contact us and we'll be happy to help you find a new appointment time.

Thank you for your understanding.

Best regards,
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }

  /**
   * No-Show Follow-up Email Template
   */
  static getNoShowFollowUp(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const subject = `We Missed You - ${data.serviceName} Appointment`;
    
    const html = this.getBaseTemplate(`
      <h2>😔 We Missed You</h2>
      <p>Hi ${data.customerName},</p>
      <p>We noticed you weren't able to make it to your scheduled appointment. We hope everything is okay!</p>
      
      <div class="booking-details">
        <div class="detail-row">
          <span class="detail-label">Service:</span>
          <span class="detail-value">${data.serviceName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date:</span>
          <span class="detail-value">${data.date}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time:</span>
          <span class="detail-value">${data.time}</span>
        </div>
      </div>
      
      <p>We understand that sometimes things come up unexpectedly. If you'd like to reschedule your appointment, we'd be happy to help you find a new time that works better for you.</p>
      
      <p>Please don't hesitate to reach out if you have any questions or if there's anything we can do to help.</p>
      
      <p>We look forward to seeing you soon!</p>
      <p>Best regards,<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
We Missed You - ${data.serviceName} Appointment

Hi ${data.customerName},

We noticed you weren't able to make it to your scheduled appointment. We hope everything is okay!

Service: ${data.serviceName}
Date: ${data.date}
Time: ${data.time}

We understand that sometimes things come up unexpectedly. If you'd like to reschedule your appointment, we'd be happy to help you find a new time that works better for you.

Please don't hesitate to reach out if you have any questions or if there's anything we can do to help.

We look forward to seeing you soon!

Best regards,
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }

  /**
   * Marketing Email Template
   */
  static getMarketingEmail(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const subject = `Special Offer from ${data.businessName}`;
    
    const html = this.getBaseTemplate(`
      <h2>🎉 Special Offer Just for You!</h2>
      <p>Hi ${data.customerName},</p>
      <p>We have an exciting offer that we think you'll love!</p>
      
      <div class="booking-details">
        <h3>${data.customMessage || 'Limited Time Offer'}</h3>
        <p>Don't miss out on this special opportunity to experience our premium services at a great price.</p>
      </div>
      
      <p><strong>Why Choose ${data.businessName}?</strong></p>
      <ul>
        <li>Professional and experienced team</li>
        <li>High-quality services</li>
        <li>Convenient scheduling</li>
        <li>Customer satisfaction guaranteed</li>
      </ul>
      
      <p>Book your appointment today and take advantage of this special offer!</p>
      
      <p>Best regards,<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
Special Offer from ${data.businessName}

Hi ${data.customerName},

We have an exciting offer that we think you'll love!

${data.customMessage || 'Limited Time Offer'}

Don't miss out on this special opportunity to experience our premium services at a great price.

Why Choose ${data.businessName}?
- Professional and experienced team
- High-quality services
- Convenient scheduling
- Customer satisfaction guaranteed

Book your appointment today and take advantage of this special offer!

Best regards,
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }

  /**
   * Service Follow-up Email Template
   */
  static getServiceFollowUp(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const subject = `How was your ${data.serviceName} experience?`;
    
    const html = this.getBaseTemplate(`
      <h2>⭐ How Was Your Experience?</h2>
      <p>Hi ${data.customerName},</p>
      <p>We hope you enjoyed your recent ${data.serviceName} appointment with us!</p>
      
      <div class="booking-details">
        <div class="detail-row">
          <span class="detail-label">Service:</span>
          <span class="detail-value">${data.serviceName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date:</span>
          <span class="detail-value">${data.date}</span>
        </div>
      </div>
      
      <p>Your feedback is incredibly important to us and helps us continue to provide the best possible service.</p>
      
      <p><strong>We'd love to hear from you:</strong></p>
      <ul>
        <li>How was your overall experience?</li>
        <li>Was there anything we could improve?</li>
        <li>Would you recommend us to friends and family?</li>
      </ul>
      
      <p>If you had a great experience, we'd be grateful if you could leave us a review. If there's anything we can do better, please let us know!</p>
      
      <p>Thank you for choosing ${data.businessName}. We look forward to serving you again soon!</p>
      <p>Best regards,<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
How Was Your Experience? - ${data.serviceName}

Hi ${data.customerName},

We hope you enjoyed your recent ${data.serviceName} appointment with us!

Service: ${data.serviceName}
Date: ${data.date}

Your feedback is incredibly important to us and helps us continue to provide the best possible service.

We'd love to hear from you:
- How was your overall experience?
- Was there anything we could improve?
- Would you recommend us to friends and family?

If you had a great experience, we'd be grateful if you could leave us a review. If there's anything we can do better, please let us know!

Thank you for choosing ${data.businessName}. We look forward to serving you again soon!

Best regards,
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }

  /**
   * Birthday/Anniversary Email Template
   */
  static getBirthdayAnniversary(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const subject = `🎂 Happy Birthday from ${data.businessName}!`;
    
    const html = this.getBaseTemplate(`
      <h2>🎂 Happy Birthday, ${data.customerName}!</h2>
      <p>We hope you have a wonderful day filled with joy and celebration!</p>
      
      <div class="booking-details">
        <h3>🎁 Special Birthday Offer</h3>
        <p>As a thank you for being a valued customer, we'd like to offer you a special birthday discount on your next appointment!</p>
      </div>
      
      <p>Treat yourself to something special on your special day. Book your next appointment and enjoy our birthday offer!</p>
      
      <p>Thank you for being such a wonderful customer. We appreciate your continued trust in ${data.businessName}.</p>
      
      <p>Have a fantastic birthday!<br>The ${data.businessName} Team</p>
    `, data.businessName);

    const text = `
Happy Birthday from ${data.businessName}!

Happy Birthday, ${data.customerName}!

We hope you have a wonderful day filled with joy and celebration!

Special Birthday Offer
As a thank you for being a valued customer, we'd like to offer you a special birthday discount on your next appointment!

Treat yourself to something special on your special day. Book your next appointment and enjoy our birthday offer!

Thank you for being such a wonderful customer. We appreciate your continued trust in ${data.businessName}.

Have a fantastic birthday!
The ${data.businessName} Team
    `.trim();

    return { subject, html, text };
  }
}