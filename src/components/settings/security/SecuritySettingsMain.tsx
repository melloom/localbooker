import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import SecurityOverview from './SecurityOverview';
import AuthenticationSettings from './AuthenticationSettings';
import PasswordManagement from './PasswordManagement';
import AccessControl from './AccessControl';
import DeviceManagement from './DeviceManagement';
import SecurityActions from './SecurityActions';

interface SecuritySettingsMainProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  changeActiveSection: (section: string) => void;
}

export default function SecuritySettingsMain({
  settings,
  updateSetting,
  changeActiveSection
}: SecuritySettingsMainProps) {
  const { user, session, signOut } = useAuth();
  const [currentIP, setCurrentIP] = useState<string | null>(null);
  const [ipTestResult, setIpTestResult] = useState<string | null>(null);
  const [isLoadingIP, setIsLoadingIP] = useState(true);

  // Security score calculation
  function calculateSecurityScore(security: any): number {
    let score = 0;
    
    // Authentication & Verification (30 points)
    if (user?.email_confirmed_at) score += 15;
    if (security.two_factor_auth) score += 15;
    
    // Access Control (25 points)
    if (security.ip_whitelist && security.ip_whitelist.length > 0) score += 15;
    if (security.session_timeout && security.session_timeout <= 30) score += 10;
    
    // Password Security (20 points)
    if (security.password_expiry && security.password_expiry <= 90) score += 10;
    if (security.login_attempts && security.login_attempts <= 5) score += 10;
    
    // Monitoring & Logging (15 points)
    if (security.audit_logging) score += 10;
    if (security.real_time_monitoring) score += 5;
    
    // Security Alerts (10 points)
    if (security.alerts && Object.values(security.alerts).some(Boolean)) score += 10;
    
    return Math.min(score, 100);
  }

  const getSecurityLevel = (score: number) => {
    if (score >= 80) return { level: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (score >= 60) return { level: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (score >= 40) return { level: 'Fair', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { level: 'Poor', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  const securityScore = calculateSecurityScore(settings.security);
  const securityLevel = getSecurityLevel(securityScore);

  // Test current IP against whitelist
  const testCurrentIP = async () => {
    try {
      const response = await fetch('/api/security/check-ip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ip_whitelist: settings.security.ip_whitelist || []
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCurrentIP(data.current_ip);
        setIpTestResult(data.access_allowed ? 'allowed' : 'blocked');
      }
    } catch (error) {
      console.error('Failed to test IP:', error);
      setIpTestResult('error');
    }
  };

  // Get current IP address with multiple fallback methods
  const fetchCurrentIP = async () => {
    setIsLoadingIP(true);
    console.log('Starting IP detection...');
    
    try {
      // Try our API endpoint first
      console.log('Trying local API endpoint...');
      const response = await fetch('/api/security/check-ip');
      const data = await response.json();
      console.log('Local API response:', data);
      
      // Check if API returned a valid IP (not null, not localhost)
      if (data.success && data.current_ip && data.current_ip !== null && !isLocalhostIP(data.current_ip)) {
        console.log('Using IP from local API:', data.current_ip);
        setCurrentIP(data.current_ip);
        setIsLoadingIP(false);
        return;
      } else {
        console.log('Local API returned invalid IP:', data.current_ip);
      }
    } catch (error) {
      console.error('Failed to fetch current IP from API:', error);
    }

    // Fallback: Try external IP service
    try {
      console.log('Trying ipify.org...');
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      console.log('ipify.org response:', data);
      if (data.ip && !isLocalhostIP(data.ip)) {
        console.log('Using IP from ipify.org:', data.ip);
        setCurrentIP(data.ip);
        setIsLoadingIP(false);
        return;
      }
    } catch (error) {
      console.error('Failed to fetch IP from ipify:', error);
    }

    // Final fallback: Try another IP service
    try {
      console.log('Trying ipify64.org...');
      const response = await fetch('https://api64.ipify.org?format=json');
      const data = await response.json();
      console.log('ipify64.org response:', data);
      if (data.ip && !isLocalhostIP(data.ip)) {
        console.log('Using IP from ipify64.org:', data.ip);
        setCurrentIP(data.ip);
        setIsLoadingIP(false);
        return;
      }
    } catch (error) {
      console.error('Failed to fetch IP from ipify64:', error);
    }

    // If all else fails, show error state
    console.log('All IP detection methods failed');
    setCurrentIP('Unable to detect');
    setIsLoadingIP(false);
  };

  // Helper function to check if an IP is localhost/loopback
  const isLocalhostIP = (ip: string): boolean => {
    const localhostPatterns = [
      '127.0.0.1',
      '::1',
      'localhost',
      'Detecting...',
      'Unable to detect'
    ];
    
    return localhostPatterns.includes(ip) || 
           ip.startsWith('192.168.') || 
           ip.startsWith('10.') || 
           ip.startsWith('172.');
  };

  // Handle sign out from all devices
  const handleSignOutAllDevices = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Fetch current IP on component mount
  React.useEffect(() => {
    fetchCurrentIP();
  }, []);

  return (
    <div className="space-y-8">
      {/* Security Overview */}
      <SecurityOverview
        settings={settings}
        user={user}
        session={session}
        currentIP={currentIP}
        securityScore={securityScore}
        securityLevel={securityLevel}
        fetchCurrentIP={fetchCurrentIP}
      />

      {/* Authentication Settings */}
      <AuthenticationSettings
        settings={settings}
        user={user}
        updateSetting={updateSetting}
      />

      {/* Security Actions */}
      <SecurityActions
        settings={settings}
        user={user}
        handleSignOutAllDevices={handleSignOutAllDevices}
      />

      {/* Change Password Section */}
      <PasswordManagement
        settings={settings}
      />

      {/* Access Control */}
      <AccessControl
        settings={settings}
        currentIP={currentIP}
        ipTestResult={ipTestResult}
        isLoadingIP={isLoadingIP}
        updateSetting={updateSetting}
        testCurrentIP={testCurrentIP}
      />

      {/* Device Management */}
      <DeviceManagement
        settings={settings}
      />
    </div>
  );
} 