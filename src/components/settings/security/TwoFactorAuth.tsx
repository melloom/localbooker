import React, { useState, useEffect } from 'react';
import { QrCodeIcon, KeyIcon, ShieldCheckIcon, ExclamationTriangleIcon, CheckCircleIcon, XCircleIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import { generateDeviceFingerprint, trustCurrentDevice, isDeviceTrusted } from '@/lib/utils/deviceFingerprint';

interface TwoFactorAuthProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
}

export default function TwoFactorAuth({ settings, updateSetting }: TwoFactorAuthProps) {
  const { user } = useAuth();
  const [isEnabled, setIsEnabled] = useState(settings.security?.two_factor_auth || false);
  const [setupStep, setSetupStep] = useState<'initial' | 'qr' | 'verification' | 'backup' | 'complete'>('initial');
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [rememberDevice, setRememberDevice] = useState<boolean>(false);
  const [deviceTrusted, setDeviceTrusted] = useState<boolean>(false);

  // Check 2FA status and device trust
  useEffect(() => {
    if (user?.id) {
      check2FAStatus();
      checkDeviceTrust();
    }
  }, [user?.id]);

  const checkDeviceTrust = async () => {
    if (!user?.id) return;
    
    try {
      const trusted = await isDeviceTrusted(user.id);
      setDeviceTrusted(trusted);
    } catch (error) {
      console.error('Error checking device trust:', error);
    }
  };

  // Check current 2FA status from database
  const check2FAStatus = async () => {
    try {
      if (!user?.id) return;
      
      // Get user's 2FA status from database
      const response = await fetch(`/api/security/2fa/status?userId=${user.id}`);
      const data = await response.json();
      
      if (data.success) {
        setIsEnabled(data.data.enabled);
        if (data.data.enabled) {
          setSetupStep('complete');
        }
      }
    } catch (error) {
      console.error('Error checking 2FA status:', error);
    }
  };

  // Generate a random secret for 2FA
  const generateSecret = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // Generate backup codes
  const generateBackupCodes = () => {
    const codes = [];
    for (let i = 0; i < 8; i++) {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      codes.push(code);
    }
    return codes;
  };

  // Handle 2FA toggle
  const handleToggle = async (enabled: boolean) => {
    if (enabled) {
      // Enable 2FA - start setup process
      try {
        setIsLoading(true);
        setError('');
        
        // Call real API to enable 2FA
        const response = await fetch('/api/security/2fa/enable', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user?.id
          })
        });

        const data = await response.json();
        
        if (data.success) {
          setSecret(data.data.secret);
          setQrCode(data.data.qrCode);
          setBackupCodes(data.data.backupCodes);
          setSetupStep('qr');
        } else {
          setError(data.error || 'Failed to enable 2FA');
        }
      } catch (err) {
        console.error('2FA enable error:', err);
        setError('Failed to enable 2FA. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // Disable 2FA
      try {
        setIsLoading(true);
        setError('');
        
        // Call real API to disable 2FA
        const response = await fetch('/api/security/2fa/disable', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user?.id
          })
        });

        const data = await response.json();
        
        if (data.success) {
          setIsEnabled(false);
          updateSetting('security', 'two_factor_auth', false);
          setSetupStep('initial');
          setSuccess('Two-factor authentication has been disabled successfully.');
          
          // Clear success message after 3 seconds
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError(data.error || 'Failed to disable 2FA');
        }
      } catch (err) {
        console.error('2FA disable error:', err);
        setError('Failed to disable 2FA. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Verify the 2FA code
  const verifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('Please enter a valid 6-digit code.');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      
      // Call real API to verify the code
      const response = await fetch('/api/security/2fa/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user?.id,
          token: verificationCode
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setSetupStep('backup');
        setIsEnabled(true);
        updateSetting('security', 'two_factor_auth', true);

        // Trust device if remember option is checked
        if (rememberDevice && user?.id) {
          try {
            const trustSuccess = await trustCurrentDevice(user.id);
            if (trustSuccess) {
              setDeviceTrusted(true);
              setSuccess('2FA verification successful! Device trusted for 30 days.');
            }
          } catch (error) {
            console.error('Error trusting device:', error);
          }
        }
      } else {
        setError(data.error || 'Invalid verification code. Please try again.');
      }
    } catch (err) {
      console.error('2FA verification error:', err);
      setError('Invalid verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Complete 2FA setup
  const completeSetup = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // 2FA is already enabled from the verification step
      // Just update the local state and show success
      setIsEnabled(true);
      updateSetting('security', 'two_factor_auth', true);
      setSetupStep('complete');
      setSuccess('Two-factor authentication has been enabled successfully!');
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      console.error('2FA setup completion error:', err);
      setError('Failed to complete 2FA setup. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Reset setup process
  const resetSetup = () => {
    setSetupStep('initial');
    setVerificationCode('');
    setError('');
    setSuccess('');
    setQrCode('');
    setSecret('');
    setBackupCodes([]);
  };

  // Copy backup codes to clipboard
  const copyBackupCodes = () => {
    const codesText = backupCodes.join('\n');
    navigator.clipboard.writeText(codesText).then(() => {
      setSuccess('Backup codes copied to clipboard!');
      setTimeout(() => setSuccess(''), 3000);
    });
  };

  // Download backup codes as text file
  const downloadBackupCodes = () => {
    const codesText = backupCodes.join('\n');
    const blob = new Blob([codesText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '2fa-backup-codes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-green-100 rounded-lg">
          <ShieldCheckIcon className="h-5 w-5 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Two-Factor Authentication</h3>
          <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircleIcon className="h-5 w-5 text-green-600" />
            <span className="text-sm text-green-800">{success}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <XCircleIcon className="h-5 w-5 text-red-600" />
            <span className="text-sm text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* 2FA Status */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isEnabled ? 'bg-green-100' : 'bg-gray-100'}`}>
              <ShieldCheckIcon className={`h-5 w-5 ${isEnabled ? 'text-green-600' : 'text-gray-600'}`} />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Status</h4>
              <p className={`text-sm ${isEnabled ? 'text-green-600' : 'text-gray-600'}`}>
                {isEnabled ? 'Two-factor authentication is enabled and protecting your account' : 'Two-factor authentication is currently disabled'}
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => handleToggle(e.target.checked)}
              disabled={isLoading}
              className="sr-only peer"
            />
            <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 ${isLoading ? 'opacity-50' : ''}`}></div>
          </label>
        </div>
      </div>

      {/* Setup Process */}
      {!isEnabled && setupStep === 'qr' && (
        <div className="space-y-6">
          <div className="text-center">
            <h4 className="text-lg font-medium text-gray-900 mb-2">Step 1: Scan QR Code</h4>
            <p className="text-sm text-gray-600 mb-4">
              Use your authenticator app (like Google Authenticator, Authy, or Microsoft Authenticator) to scan this QR code
            </p>
            
            {/* QR Code Display */}
            <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg mb-4">
              {qrCode ? (
                <img 
                  src={qrCode} 
                  alt="2FA QR Code" 
                  className="w-48 h-48"
                  title="Scan this QR code with your authenticator app"
                />
              ) : (
                <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                  <QrCodeIcon className="h-24 w-24 text-gray-400" />
                  <span className="sr-only">Loading QR Code...</span>
                </div>
              )}
            </div>
            
            <div className="text-xs text-gray-500 mb-4">
              <p>Secret Key: <code className="bg-gray-100 px-2 py-1 rounded">{secret}</code></p>
              <p className="mt-1">If you can't scan the QR code, manually enter this secret key in your authenticator app</p>
            </div>
            
            <button
              onClick={() => setSetupStep('verification')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              I've Added the Code to My App
            </button>
          </div>
        </div>
      )}

      {!isEnabled && setupStep === 'verification' && (
        <div className="space-y-6">
          <div className="text-center">
            <h4 className="text-lg font-medium text-gray-900 mb-2">Step 2: Verify Setup</h4>
            <p className="text-sm text-gray-600 mb-4">
              Enter the 6-digit code from your authenticator app to verify the setup
            </p>
            
            <div className="max-w-xs mx-auto">
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-3 text-center text-2xl font-mono border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                maxLength={6}
              />
              <p className="text-xs text-gray-500 mt-2">Enter the 6-digit code from your authenticator app</p>
            </div>

            {/* Remember Device Option */}
            <div className="max-w-xs mx-auto mt-4">
              <label className="flex items-center justify-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <DevicePhoneMobileIcon className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">Remember this device for 30 days</span>
              </label>
              <p className="text-xs text-gray-500 mt-1 text-center">
                Skip 2FA on this trusted device for 30 days
              </p>
            </div>
            
            <div className="flex justify-center space-x-3 mt-6">
              <button
                onClick={resetSetup}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Back
              </button>
              <button
                onClick={verifyCode}
                disabled={!verificationCode || verificationCode.length !== 6 || isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Verifying...' : 'Verify Code'}
              </button>
            </div>
          </div>
        </div>
      )}

      {!isEnabled && setupStep === 'backup' && (
        <div className="space-y-6">
          <div className="text-center">
            <h4 className="text-lg font-medium text-gray-900 mb-2">Step 3: Save Backup Codes</h4>
            <p className="text-sm text-gray-600 mb-4">
              Save these backup codes in a secure location. You can use them to access your account if you lose your authenticator device.
            </p>
            
            {/* Backup Codes Display */}
            <div className="max-w-md mx-auto">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, index) => (
                    <div key={index} className="text-center">
                      <code className="text-sm font-mono bg-white px-2 py-1 rounded border">{code}</code>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex justify-center space-x-3 mb-4">
                <button
                  onClick={copyBackupCodes}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Copy Codes
                </button>
                <button
                  onClick={downloadBackupCodes}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Download
                </button>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <div className="flex items-start space-x-2">
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-yellow-800">Important:</p>
                    <ul className="text-xs text-yellow-700 mt-1 space-y-1">
                      <li>• Save these codes in a secure location</li>
                      <li>• Each code can only be used once</li>
                      <li>• Keep them separate from your authenticator app</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center space-x-3">
                <button
                  onClick={resetSetup}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Back
                </button>
                <button
                  onClick={completeSetup}
                  disabled={isLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Enabling 2FA...' : 'Complete Setup'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isEnabled && setupStep === 'complete' && (
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">Setup Complete!</h4>
          <p className="text-sm text-gray-600 mb-4">
            Two-factor authentication has been successfully enabled for your account.
          </p>
          <button
            onClick={resetSetup}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Done
          </button>
        </div>
      )}

      {/* 2FA Information */}
      {isEnabled && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <CheckCircleIcon className="h-5 w-5 text-green-600" />
              <div>
                <h4 className="font-medium text-green-900">2FA is Active</h4>
                <p className="text-sm text-green-700">
                  Your account is now protected with two-factor authentication. You'll need to enter a code from your authenticator app every time you sign in.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">How It Works</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Install an authenticator app (Google Authenticator, Authy, etc.)</li>
              <li>• Scan the QR code or enter the secret key manually</li>
              <li>• Enter the 6-digit code when signing in</li>
              <li>• Use backup codes if you lose your device</li>
            </ul>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-medium text-yellow-900 mb-2">Security Tips</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Keep your authenticator app secure</li>
              <li>• Store backup codes in a safe location</li>
              <li>• Don't share your 2FA codes with anyone</li>
              <li>• Consider using a dedicated device for 2FA</li>
            </ul>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-900">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
} 