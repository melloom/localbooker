import React, { useState } from 'react';
import { EnvelopeIcon, ArrowRightIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function MagicLinkLogin() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setMessage('Please enter your email address');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        setEmail(''); // Clear email on success
      } else {
        setMessage(data.error || 'Failed to send magic link');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Magic link error:', error);
      setMessage('Failed to send magic link. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="text-center mb-6">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 mb-4">
          <EnvelopeIcon className="h-6 w-6 text-purple-600" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">Magic Link Login</h3>
        <p className="text-sm text-gray-600 mt-1">
          Get a secure login link sent to your email
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="magic-email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <div className="relative">
            <input
              id="magic-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              disabled={isLoading}
              required
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              <EnvelopeIcon className="h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !email}
          className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Sending...</span>
            </>
          ) : (
            <>
              <span>Send Magic Link</span>
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Message Display */}
      {message && (
        <div className={`mt-4 p-3 rounded-lg border ${
          messageType === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center space-x-2">
            {messageType === 'success' ? (
              <CheckCircleIcon className="h-5 w-5 text-green-600" />
            ) : (
              <XCircleIcon className="h-5 w-5 text-red-600" />
            )}
            <span className="text-sm font-medium">{message}</span>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
        <h4 className="text-sm font-medium text-purple-900 mb-2">How it works:</h4>
        <ol className="text-xs text-purple-700 space-y-1">
          <li>1. Enter your email address above</li>
          <li>2. Check your email for a secure login link</li>
          <li>3. Click the link to automatically log in</li>
          <li>4. No password required - completely secure!</li>
        </ol>
      </div>

      {/* Security Note */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>Magic links expire after 24 hours and can only be used once.</p>
        <p className="mt-1">This method is more secure than traditional passwords.</p>
      </div>
    </div>
  );
} 