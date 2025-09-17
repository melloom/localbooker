import { NextRequest, NextResponse } from 'next/server';
import { createGoogleCalendarIntegration } from '@/lib/server/integrations/google-calendar';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, appointment, calendarId = 'primary' } = body;

    // TODO: Get user's stored tokens from database
    // For now, we'll assume tokens are available
    
    const googleCal = createGoogleCalendarIntegration();
    
    let result;
    
    switch (action) {
      case 'create':
        result = await googleCal.createEvent(appointment, calendarId);
        break;
      case 'update':
        result = await googleCal.updateEvent(appointment.id, appointment, calendarId);
        break;
      case 'delete':
        await googleCal.deleteEvent(appointment.id, calendarId);
        result = { success: true };
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid action. Must be create, update, or delete' },
          { status: 400 }
        );
    }
    
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Google Calendar sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync with Google Calendar' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const googleCal = createGoogleCalendarIntegration();
    
    // TODO: Get user's stored tokens from database
    // For now, we'll assume tokens are available
    
    const calendars = await googleCal.getCalendars();
    
    return NextResponse.json({ success: true, calendars });
  } catch (error) {
    console.error('Error fetching Google calendars:', error);
    return NextResponse.json(
      { error: 'Failed to fetch calendars' },
      { status: 500 }
    );
  }
} 