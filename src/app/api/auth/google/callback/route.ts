import { NextRequest, NextResponse } from 'next/server';
import { createGoogleCalendarIntegration } from '@/lib/server/integrations/google-calendar';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    console.error('Google OAuth error:', error);
    return NextResponse.redirect(
      new URL('/dashboard?integration=google-error&error=' + error, request.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL('/dashboard?integration=google-error&error=no_code', request.url)
    );
  }

  try {
    const googleCal = createGoogleCalendarIntegration();
    const tokens = await googleCal.getTokens(code);
    
    // TODO: Store tokens in your database for the authenticated user
    // You'll need to implement this based on your authentication system
    
    // For now, we'll redirect to success
    return NextResponse.redirect(
      new URL('/dashboard?integration=google-success', request.url)
    );
  } catch (error) {
    console.error('Google OAuth token exchange error:', error);
    return NextResponse.redirect(
      new URL('/dashboard?integration=google-error&error=token_exchange_failed', request.url)
    );
  }
} 