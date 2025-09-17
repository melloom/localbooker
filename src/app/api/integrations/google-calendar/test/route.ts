import { NextRequest, NextResponse } from 'next/server';
import { createGoogleCalendarIntegration } from '@/lib/server/integrations/google-calendar';

export async function GET(request: NextRequest) {
  try {
    const googleCal = createGoogleCalendarIntegration();
    
    // Test if we can create the integration instance
    // This will fail if environment variables are missing
    
    return NextResponse.json({ 
      success: true, 
      message: 'Google Calendar integration is properly configured',
      config: {
        hasClientId: !!process.env.GOOGLE_CLIENT_ID,
        hasClientSecret: !!process.env.GOOGLE_CLIENT_SECRET,
        hasAppUrl: !!process.env.NEXT_PUBLIC_APP_URL,
        redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
      }
    });
  } catch (error) {
    console.error('Google Calendar test error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Google Calendar integration test failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 