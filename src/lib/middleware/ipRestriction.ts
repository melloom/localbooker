/**
 * IP Restriction Middleware
 * This file demonstrates how IP restrictions could be enforced server-side
 */

import { NextRequest } from 'next/server';

export interface IPRestrictionConfig {
  ip_whitelist: string[];
  enabled: boolean;
}

/**
 * Check if an IP address matches any pattern in the whitelist
 */
export function isIPAllowed(clientIP: string, whitelist: string[]): boolean {
  if (!whitelist || whitelist.length === 0) {
    return true; // No restrictions = allow all
  }

  for (const allowedIP of whitelist) {
    if (matchesIPPattern(clientIP, allowedIP)) {
      return true;
    }
  }

  return false;
}

/**
 * Check if an IP matches a specific pattern (single IP or CIDR)
 */
function matchesIPPattern(clientIP: string, pattern: string): boolean {
  // Exact match
  if (clientIP === pattern) {
    return true;
  }

  // CIDR range check
  if (pattern.includes('/')) {
    return isIPInCIDR(clientIP, pattern);
  }

  return false;
}

/**
 * Check if an IP is within a CIDR range
 */
function isIPInCIDR(ip: string, cidr: string): boolean {
  const [network, prefixLength] = cidr.split('/');
  const prefix = parseInt(prefixLength, 10);

  if (prefix < 0 || prefix > 32) {
    return false;
  }

  const ipInt = ipToInt(ip);
  const networkInt = ipToInt(network);
  const mask = (0xffffffff << (32 - prefix)) >>> 0;

  return (ipInt & mask) === (networkInt & mask);
}

/**
 * Convert IP address to integer
 */
function ipToInt(ip: string): number {
  return ip
    .split('.')
    .reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}

/**
 * Get client IP from request headers
 */
export function getClientIP(request: NextRequest): string {
  // Check various headers that might contain the real client IP
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');

  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwarded.split(',')[0].trim();
  }

  if (realIP) {
    return realIP;
  }

  if (cfConnectingIP) {
    return cfConnectingIP;
  }

  // Fallback to request IP
  return request.ip || '127.0.0.1';
}

/**
 * Middleware function to check IP restrictions
 */
export function checkIPRestriction(
  request: NextRequest,
  config: IPRestrictionConfig
): { allowed: boolean; reason?: string } {
  if (!config.enabled || !config.ip_whitelist || config.ip_whitelist.length === 0) {
    return { allowed: true };
  }

  const clientIP = getClientIP(request);
  const allowed = isIPAllowed(clientIP, config.ip_whitelist);

  if (!allowed) {
    return {
      allowed: false,
      reason: `Access denied: IP ${clientIP} is not in the whitelist`
    };
  }

  return { allowed: true };
}

/**
 * Example usage in Next.js middleware
 * 
 * // middleware.ts (in project root)
 * import { NextResponse } from 'next/server';
 * import type { NextRequest } from 'next/server';
 * import { checkIPRestriction } from './src/lib/middleware/ipRestriction';
 * 
 * export function middleware(request: NextRequest) {
 *   // Get user's security settings (you'd fetch this from your database)
 *   const userSecurityConfig = {
 *     ip_whitelist: ['192.168.1.0/24', '10.0.0.1'],
 *     enabled: true
 *   };
 * 
 *   const ipCheck = checkIPRestriction(request, userSecurityConfig);
 * 
 *   if (!ipCheck.allowed) {
 *     return new NextResponse(
 *       JSON.stringify({ 
 *         error: 'Access Denied', 
 *         message: ipCheck.reason 
 *       }),
 *       { 
 *         status: 403,
 *         headers: {
 *           'Content-Type': 'application/json',
 *         },
 *       }
 *     );
 *   }
 * 
 *   return NextResponse.next();
 * }
 * 
 * export const config = {
 *   matcher: ['/dashboard/:path*', '/api/:path*']
 * };
 */