/**
 * Device Fingerprinting Utility
 * Generates unique device identifiers for trusted device functionality
 */

export interface DeviceInfo {
  fingerprint: string;
  name: string;
  browser: string;
  os: string;
  screen: string;
  timezone: string;
  language: string;
  userAgent: string;
  platform: string;
}

/**
 * Generate a device fingerprint based on browser and system characteristics
 */
export function generateDeviceFingerprint(): DeviceInfo {
  if (typeof window === 'undefined') {
    // Server-side fallback
    return {
      fingerprint: 'server-side',
      name: 'Server',
      browser: 'Unknown',
      os: 'Unknown',
      screen: 'Unknown',
      timezone: 'UTC',
      language: 'en',
      userAgent: 'Unknown',
      platform: 'Unknown'
    };
  }

  const navigator = window.navigator;
  const screen = window.screen;

  // Collect device characteristics
  const characteristics = {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    screen: `${screen.width}x${screen.height}x${screen.colorDepth}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    cookieEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack,
    hardwareConcurrency: navigator.hardwareConcurrency || 0,
  };

  // Parse browser and OS information
  const browserInfo = getBrowserInfo(navigator.userAgent);
  const osInfo = getOSInfo(navigator.userAgent, navigator.platform);

  // Generate fingerprint hash
  const fingerprintString = JSON.stringify(characteristics);
  const fingerprint = generateHash(fingerprintString);

  // Generate human-readable device name
  const deviceName = `${browserInfo.name} on ${osInfo.name}`;

  return {
    fingerprint,
    name: deviceName,
    browser: browserInfo.name + ' ' + browserInfo.version,
    os: osInfo.name + ' ' + osInfo.version,
    screen: characteristics.screen,
    timezone: characteristics.timezone,
    language: characteristics.language,
    userAgent: characteristics.userAgent,
    platform: characteristics.platform
  };
}

/**
 * Parse browser information from user agent
 */
function getBrowserInfo(userAgent: string): { name: string; version: string } {
  const browsers = [
    { name: 'Chrome', regex: /Chrome\/([0-9.]+)/ },
    { name: 'Firefox', regex: /Firefox\/([0-9.]+)/ },
    { name: 'Safari', regex: /Version\/([0-9.]+).*Safari/ },
    { name: 'Edge', regex: /Edg\/([0-9.]+)/ },
    { name: 'Opera', regex: /OPR\/([0-9.]+)/ },
  ];

  for (const browser of browsers) {
    const match = userAgent.match(browser.regex);
    if (match) {
      return {
        name: browser.name,
        version: match[1].split('.')[0] // Major version only
      };
    }
  }

  return { name: 'Unknown', version: '0' };
}

/**
 * Parse OS information from user agent and platform
 */
function getOSInfo(userAgent: string, platform: string): { name: string; version: string } {
  if (userAgent.includes('Windows')) {
    const match = userAgent.match(/Windows NT ([0-9.]+)/);
    const version = match ? match[1] : '10';
    return { name: 'Windows', version };
  }

  if (userAgent.includes('Mac OS X') || platform.includes('Mac')) {
    const match = userAgent.match(/Mac OS X ([0-9_]+)/);
    const version = match ? match[1].replace(/_/g, '.') : '10.15';
    return { name: 'macOS', version };
  }

  if (userAgent.includes('Linux') || platform.includes('Linux')) {
    return { name: 'Linux', version: '1.0' };
  }

  if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
    const match = userAgent.match(/OS ([0-9_]+)/);
    const version = match ? match[1].replace(/_/g, '.') : '14.0';
    return { name: 'iOS', version };
  }

  if (userAgent.includes('Android')) {
    const match = userAgent.match(/Android ([0-9.]+)/);
    const version = match ? match[1] : '10.0';
    return { name: 'Android', version };
  }

  return { name: 'Unknown', version: '1.0' };
}

/**
 * Generate a simple hash from a string
 */
function generateHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Check if the current device is trusted
 */
export async function isDeviceTrusted(userId: string): Promise<boolean> {
  try {
    const deviceInfo = generateDeviceFingerprint();
    
    const response = await fetch('/api/security/trusted-devices/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        deviceFingerprint: deviceInfo.fingerprint
      }),
    });

    const data = await response.json();
    return data.isTrusted || false;
  } catch (error) {
    console.error('Error checking device trust:', error);
    return false;
  }
}

/**
 * Mark the current device as trusted
 */
export async function trustCurrentDevice(userId: string): Promise<boolean> {
  try {
    const deviceInfo = generateDeviceFingerprint();
    
    const response = await fetch('/api/security/trusted-devices/trust', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        deviceInfo
      }),
    });

    const data = await response.json();
    return data.success || false;
  } catch (error) {
    console.error('Error trusting device:', error);
    return false;
  }
}

/**
 * Remove trust from the current device
 */
export async function untrustCurrentDevice(userId: string): Promise<boolean> {
  try {
    const deviceInfo = generateDeviceFingerprint();
    
    const response = await fetch('/api/security/trusted-devices/untrust', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        deviceFingerprint: deviceInfo.fingerprint
      }),
    });

    const data = await response.json();
    return data.success || false;
  } catch (error) {
    console.error('Error untrusting device:', error);
    return false;
  }
}