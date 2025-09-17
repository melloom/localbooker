import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('SMS Webhook received:', body);
    
    // Handle different webhook events from SMS Chef
    const { event, data } = body;
    
    switch (event) {
      case 'message.sent':
        console.log('✅ SMS sent successfully:', data);
        // Update your database with sent status
        break;
        
      case 'message.delivered':
        console.log('📱 SMS delivered:', data);
        // Update your database with delivered status
        break;
        
      case 'message.failed':
        console.log('❌ SMS failed:', data);
        // Update your database with failed status
        break;
        
      case 'message.received':
        console.log('📨 SMS reply received:', data);
        // Handle incoming SMS replies
        break;
        
      default:
        console.log('📋 Unknown webhook event:', event, data);
    }
    
    return NextResponse.json({
      success: true,
      message: 'Webhook processed successfully'
    });
    
  } catch (error) {
    console.error('SMS webhook error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process webhook' 
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // Handle webhook verification (if required by SMS Chef)
  return NextResponse.json({
    success: true,
    message: 'SMS webhook endpoint is active'
  });
}