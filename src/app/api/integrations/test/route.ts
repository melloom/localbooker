import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name');

  if (!name) {
    return NextResponse.json({ error: 'Integration name is required' }, { status: 400 });
  }

  try {
    let success = false;
    let message = '';

    switch (name) {
      case 'Google Calendar':
        // Check if Google credentials are configured
        if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
          success = true;
          message = 'Google Calendar credentials configured';
        } else {
          message = 'Google Calendar credentials not configured';
        }
        break;

      case 'Outlook Calendar':
        // Check if Outlook credentials are configured
        if (process.env.OUTLOOK_CLIENT_ID && process.env.OUTLOOK_CLIENT_SECRET) {
          success = true;
          message = 'Outlook Calendar credentials configured';
        } else {
          message = 'Outlook Calendar credentials not configured';
        }
        break;

      case 'Stripe':
        // Check if Stripe credentials are configured
        if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PUBLISHABLE_KEY) {
          success = true;
          message = 'Stripe credentials configured';
        } else {
          message = 'Stripe credentials not configured';
        }
        break;

      case 'PayPal':
        // Check if PayPal credentials are configured
        if (process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET) {
          success = true;
          message = 'PayPal credentials configured';
        } else {
          message = 'PayPal credentials not configured';
        }
        break;

      case 'QuickBooks':
        // Check if QuickBooks credentials are configured
        if (process.env.QUICKBOOKS_CLIENT_ID && process.env.QUICKBOOKS_CLIENT_SECRET) {
          success = true;
          message = 'QuickBooks credentials configured';
        } else {
          message = 'QuickBooks credentials not configured';
        }
        break;

      case 'Mailchimp':
        // Check if Mailchimp credentials are configured
        if (process.env.MAILCHIMP_API_KEY && process.env.MAILCHIMP_SERVER_PREFIX) {
          success = true;
          message = 'Mailchimp credentials configured';
        } else {
          message = 'Mailchimp credentials not configured';
        }
        break;

      default:
        return NextResponse.json({ error: 'Unknown integration' }, { status: 400 });
    }

    return NextResponse.json({
      success,
      message,
      integration: name,
      configured: success,
    });

  } catch (error) {
    console.error(`Error testing ${name} integration:`, error);
    return NextResponse.json(
      { error: `Failed to test ${name} integration` },
      { status: 500 }
    );
  }
} 