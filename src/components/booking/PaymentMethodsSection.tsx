'use client';

import React from 'react';

interface PaymentMethodsSectionProps {
  businessData: any;
  currentTemplate: string;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  templateStyles: any;
}

export default function PaymentMethodsSection({ 
  businessData, 
  currentTemplate, 
  customColors, 
  templateStyles 
}: PaymentMethodsSectionProps) {
  if (!businessData?.settings?.billing?.payment_methods || 
      businessData.settings.billing.payment_methods.length === 0) {
    return null;
  }

  return (
    <div className="mt-16">
      <div className={`${currentTemplate === 'modern' 
        ? `${templateStyles.modernCard} ${templateStyles.modernShadow} ${templateStyles.modernBorder}` 
        : `${templateStyles.elegantCard} ${templateStyles.elegantShadow} ${templateStyles.elegantBorder}`
      } rounded-2xl p-6`}>
        
        {/* Section Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 ${
              currentTemplate === 'modern' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                : 'bg-gradient-to-r from-amber-400 to-orange-500'
            }`}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className={`${currentTemplate === 'modern' ? 'text-xl' : 'text-lg'} font-semibold`} style={{ color: customColors.primary }}>
              Accepted Payment Methods
            </h3>
          </div>
          <p className={`${currentTemplate === 'modern' ? 'text-base' : 'text-sm'} text-gray-600`}>
            We accept the following payment methods
          </p>
        </div>

        {/* Payment Methods Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { key: 'credit_card', label: 'Credit Cards', icon: '💳', color: 'bg-blue-100 text-blue-800' },
            { key: 'cash', label: 'Cash', icon: '💵', color: 'bg-green-100 text-green-800' },
            { key: 'check', label: 'Check', icon: '📝', color: 'bg-yellow-100 text-yellow-800' },
            { key: 'bank_transfer', label: 'Bank Transfer', icon: '🏦', color: 'bg-purple-100 text-purple-800' },
            { key: 'paypal', label: 'PayPal', icon: '🔵', color: 'bg-blue-100 text-blue-800' },
            { key: 'apple_pay', label: 'Apple Pay', icon: '🍎', color: 'bg-black text-white' },
            { key: 'google_pay', label: 'Google Pay', icon: '🤖', color: 'bg-green-100 text-green-800' },
            { key: 'venmo', label: 'Venmo', icon: '💙', color: 'bg-blue-100 text-blue-800' }
                           ].map((method) => {
             if (businessData.settings?.billing?.payment_methods?.includes(method.key)) {
               return (
                 <div key={method.key} className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                   <div className="text-2xl mb-1">{method.icon}</div>
                   <div className="text-xs font-medium text-gray-700">{method.label}</div>
                 </div>
               );
             }
             return null;
           })}
        </div>
      </div>
    </div>
  );
}