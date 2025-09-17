import { NextRequest, NextResponse } from 'next/server';

// Enhanced IP detection function
function getClientIP(request: NextRequest): string | null {
  // Check various headers that might contain the real client IP
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');

  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    const firstIP = forwarded.split(',')[0].trim();
    // Only filter out obvious localhost addresses
    if (firstIP && firstIP !== '127.0.0.1' && firstIP !== '::1' && firstIP !== 'localhost') {
      return firstIP;
    }
  }

  if (realIP && realIP !== '127.0.0.1' && realIP !== '::1' && realIP !== 'localhost') {
    return realIP;
  }

  if (cfConnectingIP && cfConnectingIP !== '127.0.0.1' && cfConnectingIP !== '::1' && cfConnectingIP !== 'localhost') {
    return cfConnectingIP;
  }

  // Fallback to request IP, but filter out obvious localhost
  const requestIP = request.ip;
  if (requestIP && requestIP !== '127.0.0.1' && requestIP !== '::1' && requestIP !== 'localhost') {
    return requestIP;
  }

  // If we can't get a real IP, return null so frontend can use external services
  return null;
}



// Simple IP validation function
function isIPAllowed(clientIP: string, whitelist: string[]): boolean {
  if (!whitelist || whitelist.length === 0) {
    return true; // No restrictions = allow all
  }

  for (const allowedIP of whitelist) {
    if (clientIP === allowedIP) {
      return true;
    }
  }

  return false;
}

/**
 * API endpoint to check current IP and test against whitelist
 * GET /api/security/check-ip
 * POST /api/security/check-ip (with whitelist in body)
 */

export async function GET(request: NextRequest) {
  try {
    const clientIP = getClientIP(request);
    
    return NextResponse.json({
      success: true,
      current_ip: clientIP,
      timestamp: new Date().toISOString(),
      headers: {
        'x-forwarded-for': request.headers.get('x-forwarded-for'),
        'x-real-ip': request.headers.get('x-real-ip'),
        'cf-connecting-ip': request.headers.get('cf-connecting-ip')
      }
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get IP information' 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ip_whitelist } = body;

    const clientIP = getClientIP(request);
    const isAllowed = isIPAllowed(clientIP, ip_whitelist);
    
    return NextResponse.json({
      success: true,
      current_ip: clientIP,
      whitelist: ip_whitelist,
      access_allowed: isAllowed,
      message: isAllowed 
        ? 'Your current IP would be allowed with these restrictions'
        : 'Your current IP would be BLOCKED with these restrictions',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to check IP restrictions' 
      },
      { status: 500 }
    );
  }
}