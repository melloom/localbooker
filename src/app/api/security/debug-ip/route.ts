import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get all possible IP sources
    const allIPs = {
      request_ip: request.ip,
      x_forwarded_for: request.headers.get('x-forwarded-for'),
      x_real_ip: request.headers.get('x-real-ip'),
      cf_connecting_ip: request.headers.get('cf-connecting-ip'),
      host: request.headers.get('host'),
      user_agent: request.headers.get('user-agent')
    };

    // Try to get a real IP
    let detectedIP = 'Unknown';
    
    if (request.headers.get('x-forwarded-for')) {
      detectedIP = request.headers.get('x-forwarded-for')!.split(',')[0].trim();
    } else if (request.headers.get('x-real-ip')) {
      detectedIP = request.headers.get('x-real-ip')!;
    } else if (request.headers.get('cf-connecting-ip')) {
      detectedIP = request.headers.get('cf-connecting-ip')!;
    } else if (request.ip && request.ip !== '::1' && request.ip !== '127.0.0.1') {
      detectedIP = request.ip;
    }

    return NextResponse.json({
      success: true,
      detected_ip: detectedIP,
      all_ips: allIPs,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to debug IP information',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 