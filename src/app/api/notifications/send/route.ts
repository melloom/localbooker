import { NextRequest, NextResponse } from 'next/server';
import { notificationService, NotificationData } from '@/lib/services/notificationService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      type,
      recipient,
      businessId,
      businessName,
      data,
      channels,
      priority = 'normal',
      scheduledFor
    } = body;

    // Validate required fields
    if (!type || !recipient || !businessId || !businessName || !data || !channels) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: type, recipient, businessId, businessName, data, channels' 
        },
        { status: 400 }
      );
    }

    // Validate channels object
    if (typeof channels !== 'object' || Object.keys(channels).length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Channels must be an object with at least one notification channel enabled' 
        },
        { status: 400 }
      );
    }

    // Validate recipient object
    if (typeof recipient !== 'object') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Recipient must be an object with contact information' 
        },
        { status: 400 }
      );
    }

    // Check if at least one contact method is provided
    const hasContactInfo = recipient.email || recipient.phone || recipient.userId || recipient.deviceTokens;
    if (!hasContactInfo) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'At least one contact method (email, phone, userId, or deviceTokens) must be provided' 
        },
        { status: 400 }
      );
    }

    // Create notification data
    const notificationData: NotificationData = {
      type,
      recipient,
      businessId,
      businessName,
      data,
      channels,
      priority,
      scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined
    };

    // Send notification
    const results = await notificationService.sendNotification(notificationData);

    // Check if any notifications were successful
    const hasSuccess = results.some(result => result.success);
    const successCount = results.filter(result => result.success).length;
    const totalCount = results.length;

    return NextResponse.json({
      success: hasSuccess,
      message: `Notifications sent: ${successCount}/${totalCount}`,
      results: results.map(result => ({
        channel: result.channel,
        success: result.success,
        messageId: result.messageId,
        error: result.error
      })),
      notificationId: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });

  } catch (error) {
    console.error('Notification API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!businessId) {
      return NextResponse.json(
        { success: false, error: 'businessId is required' },
        { status: 400 }
      );
    }

    // This would typically fetch notification history from database
    // For now, return a mock response
    const mockHistory = [
      {
        id: 'notif_1',
        type: 'booking_confirmation',
        businessId,
        recipient: { email: 'customer@example.com' },
        channels: { email: true },
        status: 'sent',
        sentAt: new Date().toISOString(),
        results: [
          { channel: 'email', success: true, messageId: 'email_123' }
        ]
      },
      {
        id: 'notif_2',
        type: 'booking_reminder',
        businessId,
        recipient: { phone: '+1234567890' },
        channels: { sms: true },
        status: 'sent',
        sentAt: new Date(Date.now() - 3600000).toISOString(),
        results: [
          { channel: 'sms', success: true, messageId: 'sms_456' }
        ]
      }
    ];

    // Filter by type if provided
    const filteredHistory = type 
      ? mockHistory.filter(notification => notification.type === type)
      : mockHistory;

    // Apply limit
    const limitedHistory = filteredHistory.slice(0, limit);

    return NextResponse.json({
      success: true,
      notifications: limitedHistory,
      total: filteredHistory.length,
      hasMore: filteredHistory.length > limit
    });

  } catch (error) {
    console.error('Notification history error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch notification history' 
      },
      { status: 500 }
    );
  }
}