import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    
    if (!publicKey) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'VAPID public key not configured. Please set VAPID_PUBLIC_KEY in your environment variables.' 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      publicKey: publicKey
    });

  } catch (error) {
    console.error('VAPID key error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get VAPID public key' 
      },
      { status: 500 }
    );
  }
}