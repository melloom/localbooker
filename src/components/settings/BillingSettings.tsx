import React, { useState } from 'react';

interface PaymentCard {
  id: number;
  last4: string;
  brand: string;
  expiry: string;
  isDefault: boolean;
  name: string;
}

interface BillingSettingsProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  businessData: any;
  onBusinessUpdate: (updatedData: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services') => void;
}

export default function BillingSettings({ settings, updateSetting, businessData, onBusinessUpdate, changeActiveSection }: BillingSettingsProps) {
  // Payment cards state
  const [paymentCards, setPaymentCards] = useState<PaymentCard[]>([]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCard, setNewCard] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: '',
    brand: ''
  });

  // Subscription state
  const [subscriptionData] = useState({
    currentPlan: 'Professional Plan',
    planType: 'professional',
    monthlyPrice: 29,
    nextBillingDate: 'March 15, 2025',
    autoRenewal: true,
    features: [
      'Unlimited appointments per month',
      'Advanced scheduling features',
      'Customer management tools',
      'Email notifications'
    ],
    usage: {
      appointments: { used: 127, limit: 'Unlimited' },
      staff: { used: 3, limit: 5 },
      storage: { used: 2.1, limit: 10, unit: 'GB' }
    }
  });

  // Payment card helper functions
  const addCard = () => {
    if (newCard.number && newCard.expiry && newCard.cvc && newCard.name) {
      const card = {
        id: Date.now(),
        last4: newCard.number.slice(-4),
        brand: newCard.brand || 'visa',
        expiry: newCard.expiry,
        isDefault: paymentCards.length === 0,
        name: newCard.name
      };
      setPaymentCards([...paymentCards, card]);
      setNewCard({ number: '', expiry: '', cvc: '', name: '', brand: '' });
      setShowAddCard(false);
    }
  };

  const removeCard = (cardId: number) => {
    setPaymentCards(paymentCards.filter(card => card.id !== cardId));
  };

  const setDefaultCard = (cardId: number) => {
    setPaymentCards(paymentCards.map(card => ({
      ...card,
      isDefault: card.id === cardId
    })));
  };

  const getBrandIcon = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'visa': return '💳';
      case 'mastercard': return '💳';
      case 'amex': return '💳';
      case 'discover': return '💳';
      default: return '💳';
    }
  };

  const getBrandColor = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'visa': return 'from-blue-500 to-blue-600';
      case 'mastercard': return 'from-red-500 to-orange-500';
      case 'amex': return 'from-green-500 to-blue-600';
      case 'discover': return 'from-orange-500 to-red-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Billing & Payments</h2>
        <p className="text-gray-600">Manage your payment methods, billing preferences, and subscription</p>
      </div>

      {/* Payment Methods Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Payment Methods</h3>
              <p className="text-sm text-gray-600">Manage your credit cards and payment options</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddCard(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Card
          </button>
        </div>

        {/* Payment Cards Grid */}
        {paymentCards.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <div className="text-4xl mb-4">💳</div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Payment Cards Added</h4>
            <p className="text-gray-600 mb-4">Add your first payment card to get started with online payments</p>
            <button
              onClick={() => setShowAddCard(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Your First Card
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {paymentCards.map((card) => (
              <div key={card.id} className="relative group">
                <div className={`bg-gradient-to-r ${getBrandColor(card.brand)} rounded-xl p-4 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-2xl">{getBrandIcon(card.brand)}</div>
                    {card.isDefault && (
                      <span className="bg-white bg-opacity-20 text-xs px-2 py-1 rounded-full">Default</span>
                    )}
                  </div>
                  <div className="mb-2">
                    <p className="text-sm opacity-90">Card Number</p>
                    <p className="text-lg font-mono">•••• •••• •••• {card.last4}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs opacity-90">Cardholder</p>
                      <p className="text-sm font-medium">{card.name}</p>
                    </div>
                    <div>
                      <p className="text-xs opacity-90">Expires</p>
                      <p className="text-sm font-medium">{card.expiry}</p>
                    </div>
                  </div>
                </div>
                
                {/* Card Actions Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-xl transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex space-x-2">
                    {!card.isDefault && (
                      <button
                        onClick={() => setDefaultCard(card.id)}
                        className="p-2 bg-white bg-opacity-90 rounded-lg hover:bg-opacity-100 transition-colors"
                        title="Set as default"
                      >
                        <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                    )}
                    <button
                      onClick={() => removeCard(card.id)}
                      className="p-2 bg-red-500 bg-opacity-90 rounded-lg hover:bg-opacity-100 transition-colors"
                      title="Remove card"
                    >
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add New Card Form */}
        {showAddCard && (
          <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Add New Payment Card</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                <input
                  type="text"
                  value={newCard.number}
                  onChange={(e) => setNewCard({...newCard, number: e.target.value})}
                  placeholder="1234 5678 9012 3456"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                  maxLength={19}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                <input
                  type="text"
                  value={newCard.name}
                  onChange={(e) => setNewCard({...newCard, name: e.target.value})}
                  placeholder="John Doe"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                <input
                  type="text"
                  value={newCard.expiry}
                  onChange={(e) => setNewCard({...newCard, expiry: e.target.value})}
                  placeholder="MM/YY"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CVC</label>
                <input
                  type="text"
                  value={newCard.cvc}
                  onChange={(e) => setNewCard({...newCard, cvc: e.target.value})}
                  placeholder="123"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                  maxLength={4}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => setShowAddCard(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addCard}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Card
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Billing Preferences Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Billing Preferences</h3>
            <p className="text-sm text-gray-600">Configure your billing and payment settings</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
            <select
              value={settings.billing.currency}
              onChange={(e) => updateSetting('billing', 'currency', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            >
              <option value="USD">🇺🇸 USD ($)</option>
              <option value="EUR">🇪🇺 EUR (€)</option>
              <option value="GBP">🇬🇧 GBP (£)</option>
              <option value="CAD">🇨🇦 CAD (C$)</option>
              <option value="AUD">🇦🇺 AUD (A$)</option>
              <option value="JPY">🇯🇵 JPY (¥)</option>
              <option value="CHF">🇨🇭 CHF (Fr)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tax Rate (%)</label>
            <input
              type="number"
              min="0"
              max="50"
              step="0.01"
              value={settings.billing.tax_rate}
              onChange={(e) => updateSetting('billing', 'tax_rate', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="0.00"
            />
            <p className="mt-1 text-sm text-gray-500">Sales tax rate for your location</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Late Fee Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">{settings.billing.currency === 'USD' ? '$' : settings.billing.currency === 'EUR' ? '€' : settings.billing.currency === 'GBP' ? '£' : ''}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={settings.billing.late_fee}
                onChange={(e) => updateSetting('billing', 'late_fee', parseFloat(e.target.value))}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                placeholder="0.00"
              />
            </div>
            <p className="mt-1 text-sm text-gray-500">Fee charged for late payments</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Late Fee After (days)</label>
            <input
              type="number"
              min="1"
              max="90"
              value={settings.billing.late_fee_days}
              onChange={(e) => updateSetting('billing', 'late_fee_days', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="7"
            />
            <p className="mt-1 text-sm text-gray-500">Days after due date to apply late fee</p>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="text-md font-medium text-gray-900 mb-3">Billing Options</h4>
          <div className="space-y-3">
            <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer">
              <input
                type="checkbox"
                checked={settings.billing.tax_inclusive}
                onChange={(e) => updateSetting('billing', 'tax_inclusive', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div className="ml-3">
                <span className="text-sm font-medium text-gray-900">Prices include tax</span>
                <p className="text-xs text-gray-600">Display prices with tax already included</p>
              </div>
            </label>
            
            <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer">
              <input
                type="checkbox"
                checked={settings.billing.auto_invoice}
                onChange={(e) => updateSetting('billing', 'auto_invoice', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div className="ml-3">
                <span className="text-sm font-medium text-gray-900">Automatically send invoices</span>
                <p className="text-xs text-gray-600">Send invoices automatically after service completion</p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Payment Methods Accepted Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Accepted Payment Methods</h3>
            <p className="text-sm text-gray-600">Choose which payment methods you accept from customers</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { key: 'credit_card', label: 'Credit Cards', icon: '💳', color: 'bg-blue-100 text-blue-800' },
            { key: 'cash', label: 'Cash', icon: '💵', color: 'bg-green-100 text-green-800' },
            { key: 'check', label: 'Check', icon: '📝', color: 'bg-yellow-100 text-yellow-800' },
            { key: 'bank_transfer', label: 'Bank Transfer', icon: '🏦', color: 'bg-purple-100 text-purple-800' },
            { key: 'paypal', label: 'PayPal', icon: '🔵', color: 'bg-blue-100 text-blue-800' },
            { key: 'apple_pay', label: 'Apple Pay', icon: '🍎', color: 'bg-black text-white' },
            { key: 'google_pay', label: 'Google Pay', icon: '🤖', color: 'bg-green-100 text-green-800' },
            { key: 'venmo', label: 'Venmo', icon: '💙', color: 'bg-blue-100 text-blue-800' }
          ].map((method) => (
            <label key={method.key} className="relative">
              <input
                type="checkbox"
                checked={settings.billing.payment_methods.includes(method.key)}
                onChange={(e) => {
                  const currentMethods = [...settings.billing.payment_methods];
                  if (e.target.checked) {
                    currentMethods.push(method.key);
                  } else {
                    const index = currentMethods.indexOf(method.key);
                    if (index > -1) currentMethods.splice(index, 1);
                  }
                  updateSetting('billing', 'payment_methods', currentMethods);
                }}
                className="sr-only"
              />
              <div className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                settings.billing.payment_methods.includes(method.key)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}>
                <div className="text-center">
                  <div className="text-2xl mb-2">{method.icon}</div>
                  <div className={`text-sm font-medium ${
                    settings.billing.payment_methods.includes(method.key)
                      ? 'text-blue-900'
                      : 'text-gray-700'
                  }`}>
                    {method.label}
                  </div>
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Invoice Settings Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Invoice Settings</h3>
            <p className="text-sm text-gray-600">Configure your invoice preferences and terms</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Invoice Terms</label>
            <select
              value={settings.billing.invoice_terms}
              onChange={(e) => updateSetting('billing', 'invoice_terms', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            >
              <option value="Net 0">Due on receipt</option>
              <option value="Net 7">Net 7 days</option>
              <option value="Net 15">Net 15 days</option>
              <option value="Net 30">Net 30 days</option>
              <option value="Net 45">Net 45 days</option>
              <option value="Net 60">Net 60 days</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">Payment terms for your invoices</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Invoice Numbering</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            >
              <option value="sequential">Sequential (001, 002, 003...)</option>
              <option value="yearly">Yearly (2024-001, 2024-002...)</option>
              <option value="custom">Custom format</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">How your invoices are numbered</p>
          </div>
        </div>
      </div>

      {/* Subscription Management Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Manage My Subscription</h3>
              <p className="text-sm text-gray-600">View and manage your Schedulely subscription plan</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Upgrade Plan
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m0 0H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
              View Billing
            </button>
          </div>
        </div>

        {/* Current Plan Display */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center mb-2">
                <span className="bg-blue-600 text-white text-xs font-medium px-2.5 py-0.5 rounded-full mr-3">Current Plan</span>
                <h4 className="text-xl font-bold text-gray-900">{subscriptionData.currentPlan}</h4>
              </div>
              <p className="text-gray-600 mb-3">Perfect for growing businesses with advanced scheduling needs</p>
              <div className="flex items-center space-x-6 text-sm">
                <span className="text-gray-600">💰 <span className="font-medium text-gray-900">${subscriptionData.monthlyPrice}/month</span></span>
                <span className="text-gray-600">📅 <span className="font-medium text-gray-900">Unlimited Bookings</span></span>
                <span className="text-gray-600">👥 <span className="font-medium text-gray-900">Up to 5 Staff</span></span>
                <span className="text-gray-600">📧 <span className="font-medium text-gray-900">Email Support</span></span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Next billing date</p>
              <p className="text-lg font-semibold text-gray-900">{subscriptionData.nextBillingDate}</p>
              <p className="text-sm text-gray-500">{subscriptionData.autoRenewal ? 'Auto-renewal enabled' : 'Auto-renewal disabled'}</p>
            </div>
          </div>
        </div>

        {/* Plan Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h5 className="font-medium text-gray-900 mb-3">Plan Features</h5>
            <ul className="space-y-2 text-sm text-gray-600">
              {subscriptionData.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-900 mb-3">Usage This Month</h5>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Appointments</span>
                  <span className="font-medium text-gray-900">
                    {subscriptionData.usage.appointments.used} / {subscriptionData.usage.appointments.limit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Staff Members</span>
                  <span className="font-medium text-gray-900">
                    {subscriptionData.usage.staff.used} / {subscriptionData.usage.staff.limit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Storage Used</span>
                  <span className="font-medium text-gray-900">
                    {subscriptionData.usage.storage.used} {subscriptionData.usage.storage.unit} / {subscriptionData.usage.storage.limit} {subscriptionData.usage.storage.unit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '21%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subscription Actions */}
        <div className="border-t border-gray-200 pt-6">
          <h5 className="font-medium text-gray-900 mb-4">Subscription Actions</h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">Upgrade Plan</span>
              </div>
              <p className="text-sm text-gray-600">Get more features and higher limits</p>
            </button>
            
            <button className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all text-left">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">Change Plan</span>
              </div>
              <p className="text-sm text-gray-600">Switch to a different plan</p>
            </button>
            
            <button className="p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-all text-left">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">Cancel Plan</span>
              </div>
              <p className="text-sm text-gray-600">Cancel your subscription</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 