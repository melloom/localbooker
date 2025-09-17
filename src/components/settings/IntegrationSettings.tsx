'use client';

import React, { useState, useEffect } from 'react';
import { integrationManager, IntegrationStatus } from '@/lib/integrations';

export default function IntegrationSettings() {
  const [integrations, setIntegrations] = useState<IntegrationStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState<string | null>(null);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      setLoading(true);
      const statuses = await integrationManager.initializeIntegrations();
      setIntegrations(statuses);
    } catch (error) {
      console.error('Error loading integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const testIntegration = async (name: string) => {
    try {
      setTesting(name);
      const isWorking = await integrationManager.testIntegration(name);
      
      // Update the integration status
      setIntegrations(prev => prev.map(integration => 
        integration.name === name 
          ? { ...integration, connected: isWorking, error: isWorking ? undefined : 'Connection failed' }
          : integration
      ));
    } catch (error) {
      console.error(`Error testing ${name}:`, error);
      setIntegrations(prev => prev.map(integration => 
        integration.name === name 
          ? { ...integration, connected: false, error: 'Test failed' }
          : integration
      ));
    } finally {
      setTesting(null);
    }
  };

  const connectIntegration = (name: string) => {
    switch (name) {
      case 'Google Calendar':
        // Open Google OAuth in the same window for better UX
        window.location.href = '/api/auth/google';
        break;
      case 'Outlook Calendar':
        window.open('/api/auth/outlook', '_blank');
        break;
      case 'Stripe':
        window.open('https://dashboard.stripe.com/register', '_blank');
        break;
      case 'PayPal':
        window.open('https://developer.paypal.com/developer/applications/', '_blank');
        break;
      case 'QuickBooks':
        window.open('https://developer.intuit.com/app/developer/qbo/docs/get-started', '_blank');
        break;
      case 'Mailchimp':
        window.open('https://mailchimp.com/developers/', '_blank');
        break;
      default:
        console.log('Unknown integration:', name);
    }
  };

  const getIntegrationIcon = (name: string) => {
    switch (name) {
      case 'Google Calendar':
        return '📅';
      case 'Outlook Calendar':
        return '📧';
      case 'Stripe':
        return '💳';
      case 'PayPal':
        return '🔵';
      case 'QuickBooks':
        return '📊';
      case 'Mailchimp':
        return '📧';
      default:
        return '🔗';
    }
  };

  const getIntegrationDescription = (name: string) => {
    switch (name) {
      case 'Google Calendar':
        return 'Sync your appointments with Google Calendar';
      case 'Outlook Calendar':
        return 'Sync your appointments with Outlook';
      case 'Stripe':
        return 'Accept credit card payments online';
      case 'PayPal':
        return 'Accept PayPal payments';
      case 'QuickBooks':
        return 'Sync financial data with QuickBooks';
      case 'Mailchimp':
        return 'Send marketing emails to customers';
      default:
        return 'Connect external services';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Integrations</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-48"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Integrations</h2>
          <p className="text-gray-600 mt-1">Connect your business with external services</p>
        </div>
        <button
          onClick={loadIntegrations}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <div
            key={integration.name}
            className={`bg-white rounded-xl shadow-sm border ${
              integration.connected ? 'border-green-200' : 'border-gray-200'
            } p-6`}
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-2xl ${
                integration.connected ? 'bg-green-100' : 'bg-gray-100'
              }`}>
                {getIntegrationIcon(integration.name)}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                <p className="text-sm text-gray-600">{getIntegrationDescription(integration.name)}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  integration.connected
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {integration.connected ? 'Connected' : 'Not Connected'}
                </span>
              </div>

              {integration.lastSync && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Sync:</span>
                  <span className="text-sm text-gray-900">
                    {new Date(integration.lastSync).toLocaleDateString()}
                  </span>
                </div>
              )}

              {integration.error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                  {integration.error}
                </div>
              )}

              <div className="flex space-x-2 pt-2">
                {integration.connected ? (
                  <button
                    onClick={() => testIntegration(integration.name)}
                    disabled={testing === integration.name}
                    className="flex-1 px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors disabled:opacity-50"
                  >
                    {testing === integration.name ? 'Testing...' : 'Test Connection'}
                  </button>
                ) : (
                  <button
                    onClick={() => connectIntegration(integration.name)}
                    className="flex-1 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Connect
                  </button>
                )}

                {integration.connected && (
                  <button className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors">
                    Settings
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">💡 Integration Tips</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Calendar integrations require OAuth setup in your developer accounts</li>
          <li>• Payment integrations need webhook endpoints for real-time updates</li>
          <li>• All API keys should be stored securely in environment variables</li>
          <li>• Test integrations in sandbox mode before going live</li>
        </ul>
      </div>
    </div>
  );
} 