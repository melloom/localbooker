import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { endpoint, userId } = body;

    if (!endpoint) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Endpoint is required' 
        },
        { status: 400 }
      );
    }

    // In a real application, you would remove this from your database
    // For now, we'll just log it and return success
    console.log('Push unsubscription received:', {
      endpoint: endpoint,
      userId: userId || 'anonymous',
      timestamp: new Date().toISOString()
    });

    // Example database delete (you would implement this with your actual database)
    /*
    await supabase
      .from('push_subscriptions')
      .delete()
      .eq('endpoint', endpoint)
      .eq('user_id', userId);
    */

    return NextResponse.json({
      success: true,
      message: 'Push subscription removed successfully'
    });

  } catch (error) {
    console.error('Unsubscription error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to remove push subscription' 
      },
      { status: 500 }
    );
  }
}