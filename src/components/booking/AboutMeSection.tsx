'use client';

import React from 'react';

interface AboutMeSectionProps {
  businessData: any;
  currentTemplate: string;
  customColors?: any;
  templateStyles?: any;
}

export default function AboutMeSection({ 
  businessData, 
  currentTemplate, 
  customColors,
  templateStyles 
}: AboutMeSectionProps) {
  // Don't render if toggle is disabled or no content
  if (!businessData?.page_show_about_me || !businessData?.page_about_me) {
    return null;
  }

  return (
    <div 
      data-section="about" 
      className="py-16 bg-gradient-to-br from-slate-50 to-blue-50"
    >
      <div className="max-w-4xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            👋 About Me
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100">
          <div className="flex flex-col md:flex-row items-start gap-8">
            {/* Avatar/Photo Section */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                {businessData?.page_header_photo ? (
                  <img 
                    src={businessData.page_header_photo} 
                    alt={businessData?.name || 'Business Owner'}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <svg className="w-16 h-16 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>
            </div>

            {/* Text Content */}
            <div className="flex-1 space-y-6">
              {businessData?.name && (
                <div>
                  <h3 className="text-2xl font-semibold text-gray-800 mb-2">
                    {businessData.name}
                  </h3>
                  {businessData?.description && (
                    <p className="text-lg text-blue-600 font-medium">
                      {businessData.description}
                    </p>
                  )}
                </div>
              )}

              {/* About Me Content */}
              <div className="prose prose-lg max-w-none">
                <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {businessData.page_about_me}
                </div>
              </div>

              {/* Contact Info */}
              {(businessData?.email || businessData?.phone) && (
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">
                    Get in Touch
                  </h4>
                  <div className="flex flex-wrap gap-4">
                    {businessData?.email && (
                      <a 
                        href={`mailto:${businessData.email}`}
                        className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Email Me
                      </a>
                    )}
                    {businessData?.phone && (
                      <a 
                        href={`tel:${businessData.phone}`}
                        className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        Call Me
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="flex justify-center mt-8">
          <div className="flex space-x-2">
            <div className="w-3 h-3 bg-blue-400 rounded-full opacity-60"></div>
            <div className="w-3 h-3 bg-purple-400 rounded-full opacity-80"></div>
            <div className="w-3 h-3 bg-pink-400 rounded-full opacity-60"></div>
          </div>
        </div>
      </div>
    </div>
  );
}