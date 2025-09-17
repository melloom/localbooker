import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/services/notificationService';
import { smsService } from '@/lib/services/smsService';
import { pushNotificationService } from '@/lib/services/pushNotificationService';
import { slackService } from '@/lib/services/slackService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      businessName = 'Test Business',
      testChannels = ['email', 'sms', 'push', 'slack'],
      testData = {}
    } = body;

    if (!businessId) {
      return NextResponse.json(
        { success: false, error: 'businessId is required' },
        { status: 400 }
      );
    }

    const results: any = {};

    // Test Email Channel
    if (testChannels.includes('email')) {
      try {
        const emailResult = await notificationService.sendNotification({
          type: 'test_email',
          recipient: { email: testData.email || 'test@example.com' },
          businessId,
          businessName,
          data: {
            message: 'This is a test email notification from Schedulely Business',
            timestamp: new Date().toISOString()
          },
          channels: { email: true }
        });
        results.email = {
          success: emailResult.some(r => r.success),
          results: emailResult
        };
      } catch (error) {
        results.email = {
          success: false,
          error: error instanceof Error ? error.message : 'Email test failed'
        };
      }
    }

    // Test SMS Channel
    if (testChannels.includes('sms')) {
      try {
        const smsResult = await smsService.sendSMS(
          testData.phone || '+1234567890',
          `Test SMS from ${businessName}: Your notification system is working!`
        );
        results.sms = {
          success: smsResult,
          message: 'SMS test completed'
        };
      } catch (error) {
        results.sms = {
          success: false,
          error: error instanceof Error ? error.message : 'SMS test failed'
        };
      }
    }

    // Test Push Notification Channel
    if (testChannels.includes('push')) {
      try {
        const pushResult = await pushNotificationService.sendPushNotification(
          testData.deviceTokens || ['test_device_token'],
          {
            title: 'Test Push Notification',
            body: `Test push from ${businessName}: Your notification system is working!`,
            data: { test: true, timestamp: Date.now() }
          }
        );
        results.push = {
          success: pushResult,
          message: 'Push notification test completed'
        };
      } catch (error) {
        results.push = {
          success: false,
          error: error instanceof Error ? error.message : 'Push notification test failed'
        };
      }
    }

    // Test Slack Channel
    if (testChannels.includes('slack')) {
      try {
        const slackResult = await slackService.testWebhook(
          testData.slackWebhook || 'https://hooks.slack.com/services/test/webhook/url'
        );
        results.slack = {
          success: slackResult,
          message: 'Slack webhook test completed'
        };
      } catch (error) {
        results.slack = {
          success: false,
          error: error instanceof Error ? error.message : 'Slack test failed'
        };
      }
    }

    // Calculate overall success
    const channelResults = Object.values(results);
    const successCount = channelResults.filter((result: any) => result.success).length;
    const totalCount = channelResults.length;
    const overallSuccess = successCount > 0;

    return NextResponse.json({
      success: overallSuccess,
      message: `Channel tests completed: ${successCount}/${totalCount} successful`,
      results,
      summary: {
        totalChannels: totalCount,
        successfulChannels: successCount,
        failedChannels: totalCount - successCount
      }
    });

  } catch (error) {
    console.error('Channel test error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Channel test failed',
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

    if (!businessId) {
      return NextResponse.json(
        { success: false, error: 'businessId is required' },
        { status: 400 }
      );
    }

    // Check configuration status for each channel
    const configuration = {
      email: {
        configured: !!(process.env.SENDGRID_API_KEY || process.env.AWS_ACCESS_KEY_ID || process.env.SMTP_HOST),
        provider: (process.env.SMTP_HOST && process.env.SMTP_HOST !== 'smtp.example.com') ? 
                 (process.env.SMTP_HOST.includes('gmail') ? 'Gmail SMTP' : 'SMTP') :
                 (process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY !== 'your_sendgrid_api_key' && process.env.SENDGRID_API_KEY !== 'your_sendgrid_api_key_here') ? 'SendGrid' : 
                 process.env.AWS_ACCESS_KEY_ID ? 'AWS SES' : 'Supabase (default)'
      },
      sms: {
        configured: !!(process.env.TWILIO_ACCOUNT_SID || process.env.AWS_ACCESS_KEY_ID || process.env.MESSAGEBIRD_API_KEY),
        provider: process.env.TWILIO_ACCOUNT_SID ? 'Twilio' : 
                 process.env.AWS_ACCESS_KEY_ID ? 'AWS SNS' : 
                 process.env.MESSAGEBIRD_API_KEY ? 'MessageBird' : 'Supabase (default)'
      },
      push: {
        configured: !!(process.env.VAPID_PUBLIC_KEY || process.env.FIREBASE_PROJECT_ID),
        provider: process.env.FIREBASE_PROJECT_ID ? 'Firebase FCM' : 
                 process.env.VAPID_PUBLIC_KEY ? 'Web Push' : 'Not configured'
      },
      slack: {
        configured: !!(process.env.SLACK_BOT_TOKEN),
        provider: process.env.SLACK_BOT_TOKEN ? 'Slack Bot' : 'Webhook only'
      }
    };

    return NextResponse.json({
      success: true,
      businessId,
      configuration,
      instructions: {
        email: {
          setup: 'Configure SendGrid, AWS SES, or SMTP credentials in environment variables',
          test: 'Send test email to verify configuration'
        },
        sms: {
          setup: 'Configure Twilio, AWS SNS, or MessageBird credentials in environment variables',
          test: 'Send test SMS to verify configuration'
        },
        push: {
          setup: 'Configure Firebase FCM or generate VAPID keys for web push',
          test: 'Subscribe to push notifications and send test message'
        },
        slack: {
          setup: 'Create Slack app and configure webhook URL or bot token',
          test: 'Send test message to Slack channel'
        }
      }
    });

  } catch (error) {
    console.error('Configuration check error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to check configuration' 
      },
      { status: 500 }
    );
  }
}