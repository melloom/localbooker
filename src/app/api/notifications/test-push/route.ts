import { NextRequest, NextResponse } from 'next/server';
import { pushNotificationService } from '@/lib/services/pushNotificationService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, businessName = 'Test Business' } = body;

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid subscription data' 
        },
        { status: 400 }
      );
    }

    // Send test push notification
    const success = await pushNotificationService.sendPushNotification(
      [subscription.endpoint],
      {
        title: 'Test Push Notification',
        body: `Hello! This is a test notification from ${businessName}. Your push notifications are working correctly! 🎉`,
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        data: {
          type: 'test',
          timestamp: Date.now(),
          businessName: businessName
        },
        requireInteraction: false,
        tag: 'test-notification'
      }
    );

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Test push notification sent successfully'
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to send test push notification' 
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Test push notification error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to send test push notification',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}