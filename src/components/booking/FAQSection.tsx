'use client';

import React, { useState } from 'react';

interface FAQSectionProps {
  businessData: any;
  currentTemplate: string;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  templateStyles: any;
}

export default function FAQSection({ 
  businessData, 
  currentTemplate, 
  customColors, 
  templateStyles 
}: FAQSectionProps) {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Check if FAQ is enabled in settings (defaults to true for backward compatibility)
  const faqEnabled = businessData?.settings?.general?.faq_enabled ?? businessData?.page_show_faq ?? true;
  
  if (!faqEnabled) {
    return null;
  }

  // Get FAQ items from database (support up to 10 FAQs)
  const faqItems = [];
  for (let i = 1; i <= 10; i++) {
    const question = businessData?.settings?.general?.[`faq_question${i}`];
    const answer = businessData?.settings?.general?.[`faq_answer${i}`];
    
    if (question && answer) {
      faqItems.push({
        id: i,
        question: question.trim(),
        answer: answer.trim()
      });
    }
  }

  // Don't render if no FAQ items exist
  if (faqItems.length === 0) {
    return null;
  }

  const toggleFaq = (id: number) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <div className="mt-16 mb-16">
      <div className={`${currentTemplate === 'modern' 
        ? `${templateStyles.modernCard} ${templateStyles.modernShadow} ${templateStyles.modernBorder}` 
        : `${templateStyles.elegantCard} ${templateStyles.elegantShadow} ${templateStyles.elegantBorder}`
      } rounded-2xl p-8`}>
        
        {/* Section Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-3 ${
              currentTemplate === 'modern' 
                ? 'bg-gradient-to-r from-purple-500 to-pink-600' 
                : 'bg-gradient-to-r from-amber-400 to-orange-500'
            }`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className={`${currentTemplate === 'modern' ? 'text-3xl' : 'text-2xl'} font-bold`} style={{ color: customColors.primary }}>
              Frequently Asked Questions
            </h2>
          </div>
          <p className={`${currentTemplate === 'modern' ? 'text-lg' : 'text-base'} text-gray-600`}>
            Common questions and helpful answers
          </p>
        </div>

        {/* FAQ Content - Only from Database */}
        <div className="space-y-4">
          {faqItems.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <button 
                className="w-full px-6 py-4 text-left bg-gray-50 hover:bg-gray-100 transition-colors duration-200 flex items-center justify-between"
                onClick={() => toggleFaq(item.id)}
              >
                <span className="font-medium text-gray-900">{item.question}</span>
                <svg 
                  className={`w-5 h-5 text-gray-500 transform transition-transform duration-200 ${
                    expandedFaq === item.id ? 'rotate-180' : ''
                  }`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedFaq === item.id && (
                <div className="px-6 py-4 bg-white border-t border-gray-200">
                  <p className="text-gray-700">{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}