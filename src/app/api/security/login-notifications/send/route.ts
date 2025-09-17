import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const notification = await request.json();

    if (!notification.businessId || !notification.ownerId || !notification.notificationType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get the business and user information
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, name, login_notifications_enabled, login_notification_settings')
      .eq('owner_id', notification.ownerId)
      .eq('id', notification.businessId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      );
    }

    // Check if login notifications are enabled
    if (!businessData.login_notifications_enabled) {
      return NextResponse.json({
        success: true,
        message: 'Login notifications are disabled for this business'
      });
    }

    // Get user email from Supabase auth
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(notification.ownerId);

    if (userError || !userData.user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const userEmail = userData.user.email;
    if (!userEmail) {
      return NextResponse.json(
        { success: false, error: 'User email not found' },
        { status: 400 }
      );
    }

    // Check notification settings for this type
    const notificationSettings = businessData.login_notification_settings || {};
    const shouldSend = shouldSendNotification(notification.notificationType, notificationSettings);

    if (!shouldSend) {
      return NextResponse.json({
        success: true,
        message: 'Notification type is disabled for this business'
      });
    }

    // Create notification record
    const { data: notificationRecord, error: insertError } = await supabase
      .from('login_notifications')
      .insert({
        business_id: notification.businessId,
        owner_id: notification.ownerId,
        notification_type: notification.notificationType,
        email_content: notification.emailContent
      })
      .select()
      .single();

    if (insertError) {
      console.error('Notification insert error:', insertError);
      return NextResponse.json(
        { success: false, error: 'Failed to create notification record' },
        { status: 500 }
      );
    }

    // Send email notification
    const emailSent = await sendEmailNotification(
      userEmail,
      notification.notificationType,
      notification.emailContent,
      businessData.name
    );

    // Update notification record with email status
    if (emailSent) {
      await supabase
        .from('login_notifications')
        .update({
          email_sent: true,
          email_sent_at: new Date().toISOString()
        })
        .eq('id', notificationRecord.id);
    }

    return NextResponse.json({
      success: true,
      message: 'Login notification sent successfully',
      notificationId: notificationRecord.id,
      emailSent
    });

  } catch (error) {
    console.error('Login notification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Check if notification should be sent based on business settings
 */
function shouldSendNotification(notificationType: string, settings: any): boolean {
  switch (notificationType) {
    case 'new_device':
      return settings.newDeviceAlerts !== false;
    case 'failed_login':
      return settings.failedLoginAlerts !== false;
    case 'suspicious_activity':
      return settings.suspiciousActivityAlerts !== false;
    case 'trusted_device_login':
      return settings.trustedDeviceAlerts === true;
    case 'untrusted_device_login':
      return settings.untrustedDeviceAlerts !== false;
    default:
      return false;
  }
}

/**
 * Send email notification using Supabase Edge Functions or external service
 */
async function sendEmailNotification(
  userEmail: string,
  notificationType: string,
  emailContent: any,
  businessName: string
): Promise<boolean> {
  try {
    // For now, we'll use a simple email service
    // In production, you might want to use Supabase Edge Functions, SendGrid, or similar
    
    const emailData = {
      to: userEmail,
      subject: getEmailSubject(notificationType, businessName),
      html: generateEmailHTML(notificationType, emailContent, businessName),
      text: generateEmailText(notificationType, emailContent, businessName)
    };

    // Send email using your preferred service
    // This is a placeholder - implement your email service here
    console.log('Sending email notification:', emailData);
    
    // For development, just return true
    // In production, implement actual email sending
    return true;

  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
}

/**
 * Generate email subject based on notification type
 */
function getEmailSubject(notificationType: string, businessName: string): string {
  switch (notificationType) {
    case 'new_device':
      return `🔐 New Device Login Alert - ${businessName}`;
    case 'failed_login':
      return `⚠️ Failed Login Attempt - ${businessName}`;
    case 'suspicious_activity':
      return `🚨 Suspicious Activity Detected - ${businessName}`;
    case 'trusted_device_login':
      return `✅ Trusted Device Login - ${businessName}`;
    case 'untrusted_device_login':
      return `🔒 Untrusted Device Login - ${businessName}`;
    default:
      return `Security Alert - ${businessName}`;
  }
}

/**
 * Generate HTML email content
 */
function generateEmailHTML(notificationType: string, emailContent: any, businessName: string): string {
  const deviceInfo = emailContent.deviceInfo || {};
  const locationInfo = emailContent.locationInfo || {};
  const timestamp = new Date(emailContent.timestamp).toLocaleString();
  
  let alertIcon = '🔐';
  let alertTitle = 'Security Alert';
  let alertDescription = '';

  switch (notificationType) {
    case 'new_device':
      alertIcon = '🔐';
      alertTitle = 'New Device Login Detected';
      alertDescription = `A new device has logged into your ${businessName} account.`;
      break;
    case 'failed_login':
      alertIcon = '⚠️';
      alertTitle = 'Failed Login Attempt';
      alertDescription = `A failed login attempt was detected for your ${businessName} account.`;
      break;
    case 'suspicious_activity':
      alertIcon = '🚨';
      alertTitle = 'Suspicious Activity Detected';
      alertDescription = `Suspicious activity has been detected on your ${businessName} account.`;
      break;
    case 'trusted_device_login':
      alertIcon = '✅';
      alertTitle = 'Trusted Device Login';
      alertDescription = `Your trusted device has logged into your ${businessName} account.`;
      break;
    case 'untrusted_device_login':
      alertIcon = '🔒';
      alertTitle = 'Untrusted Device Login';
      alertDescription = `An untrusted device has logged into your ${businessName} account.`;
      break;
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${alertTitle}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .alert-icon { font-size: 48px; text-align: center; margin-bottom: 10px; }
        .alert-title { font-size: 24px; font-weight: bold; text-align: center; margin-bottom: 10px; }
        .alert-description { text-align: center; color: #666; margin-bottom: 20px; }
        .details { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .detail-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
        .detail-label { font-weight: bold; color: #555; }
        .detail-value { color: #333; }
        .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        .security-tip { background: #e8f5e8; border: 1px solid #4caf50; border-radius: 8px; padding: 15px; margin-top: 20px; }
        .security-tip h4 { color: #2e7d32; margin-top: 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="alert-icon">${alertIcon}</div>
          <div class="alert-title">${alertTitle}</div>
          <div class="alert-description">${alertDescription}</div>
        </div>
        
        <div class="details">
          <h3>Login Details</h3>
          <div class="detail-row">
            <span class="detail-label">Time:</span>
            <span class="detail-value">${timestamp}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Device:</span>
            <span class="detail-value">${deviceInfo.name || 'Unknown Device'}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Browser:</span>
            <span class="detail-value">${deviceInfo.browser || 'Unknown'}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Operating System:</span>
            <span class="detail-value">${deviceInfo.os || 'Unknown'}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">IP Address:</span>
            <span class="detail-value">${emailContent.ipAddress || 'Unknown'}</span>
          </div>
          ${locationInfo.city ? `
          <div class="detail-row">
            <span class="detail-label">Location:</span>
            <span class="detail-value">${locationInfo.city}, ${locationInfo.country || 'Unknown'}</span>
          </div>
          ` : ''}
        </div>
        
        <div class="security-tip">
          <h4>🔒 Security Tips</h4>
          <ul>
            <li>If this wasn't you, change your password immediately</li>
            <li>Enable two-factor authentication for extra security</li>
            <li>Review your trusted devices in your account settings</li>
            <li>Contact support if you notice suspicious activity</li>
          </ul>
        </div>
        
        <div class="footer">
          <p>This is an automated security notification from ${businessName}</p>
          <p>If you have any questions, please contact our support team</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate plain text email content
 */
function generateEmailText(notificationType: string, emailContent: any, businessName: string): string {
  const deviceInfo = emailContent.deviceInfo || {};
  const locationInfo = emailContent.locationInfo || {};
  const timestamp = new Date(emailContent.timestamp).toLocaleString();
  
  let alertTitle = 'Security Alert';
  let alertDescription = '';

  switch (notificationType) {
    case 'new_device':
      alertTitle = 'New Device Login Detected';
      alertDescription = `A new device has logged into your ${businessName} account.`;
      break;
    case 'failed_login':
      alertTitle = 'Failed Login Attempt';
      alertDescription = `A failed login attempt was detected for your ${businessName} account.`;
      break;
    case 'suspicious_activity':
      alertTitle = 'Suspicious Activity Detected';
      alertDescription = `Suspicious activity has been detected on your ${businessName} account.`;
      break;
    case 'trusted_device_login':
      alertTitle = 'Trusted Device Login';
      alertDescription = `Your trusted device has logged into your ${businessName} account.`;
      break;
    case 'untrusted_device_login':
      alertTitle = 'Untrusted Device Login';
      alertDescription = `An untrusted device has logged into your ${businessName} account.`;
      break;
  }

  return `
${alertTitle}
${'='.repeat(alertTitle.length)}

${alertDescription}

LOGIN DETAILS:
- Time: ${timestamp}
- Device: ${deviceInfo.name || 'Unknown Device'}
- Browser: ${deviceInfo.browser || 'Unknown'}
- Operating System: ${deviceInfo.os || 'Unknown'}
- IP Address: ${emailContent.ipAddress || 'Unknown'}
${locationInfo.city ? `- Location: ${locationInfo.city}, ${locationInfo.country || 'Unknown'}` : ''}

SECURITY TIPS:
- If this wasn't you, change your password immediately
- Enable two-factor authentication for extra security
- Review your trusted devices in your account settings
- Contact support if you notice suspicious activity

This is an automated security notification from ${businessName}
If you have any questions, please contact our support team
  `.trim();
} 