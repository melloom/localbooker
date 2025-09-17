import { NextRequest, NextResponse } from 'next/server';
import { createGoogleCalendarIntegration } from '@/lib/server/integrations/google-calendar';

export async function GET(request: NextRequest) {
  try {
    const googleCal = createGoogleCalendarIntegration();
    const authUrl = googleCal.getAuthUrl();
    
    // Redirect user to Google OAuth
    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error('Error creating Google OAuth URL:', error);
    return NextResponse.redirect(
      new URL('/dashboard?integration=google-error&error=oauth_init_failed', request.url)
    );
  }
} 