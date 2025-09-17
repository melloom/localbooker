import { NextRequest, NextResponse } from 'next/server';
import { createOutlookCalendarIntegration } from '@/lib/server/integrations/outlook-calendar';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    console.error('Outlook OAuth error:', error);
    return NextResponse.redirect(
      new URL('/dashboard?integration=outlook-error&error=' + error, request.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL('/dashboard?integration=outlook-error&error=no_code', request.url)
    );
  }

  try {
    const outlookCal = createOutlookCalendarIntegration();
    const tokens = await outlookCal.getTokens(code);
    
    // TODO: Store tokens in your database for the authenticated user
    // You'll need to implement this based on your authentication system
    // Example:
    // await storeUserTokens(userId, 'outlook', tokens);
    
    // For now, we'll redirect to success
    return NextResponse.redirect(
      new URL('/dashboard?integration=outlook-success', request.url)
    );
  } catch (error) {
    console.error('Outlook OAuth token exchange error:', error);
    return NextResponse.redirect(
      new URL('/dashboard?integration=outlook-error&error=token_exchange_failed', request.url)
    );
  }
}