import React from 'react';

interface ElegantFooterProps {
  businessData: any;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export const ElegantFooter: React.FC<ElegantFooterProps> = ({
  businessData,
  customColors
}) => {
  return (
    <footer className="mt-24 bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-white relative overflow-hidden">
      {/* Editorial Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, #f59e0b 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>
      </div>
      
      {/* Magazine-Style Layout */}
      <div className="relative max-w-6xl mx-auto px-6 py-16">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-block mb-6">
            <h2 className="text-4xl font-serif font-bold text-white mb-2">
              {businessData?.name || 'Our Business'}
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 mx-auto"></div>
          </div>
          <p className="text-xl text-gray-300 font-serif italic max-w-3xl mx-auto leading-relaxed">
            "Excellence in service delivery, commitment to quality, and dedication to your success."
          </p>
        </div>

        {/* Three Column Layout */}
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Left Column - Services */}
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-serif font-bold text-amber-400 mb-6">Our Services</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <span className="text-gray-300 font-serif">Premium Quality</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
                <span className="text-gray-300 font-serif">24/7 Availability</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                <span className="text-gray-300 font-serif">Expert Support</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-gray-300 font-serif">Satisfaction Guaranteed</span>
              </div>
            </div>
          </div>

          {/* Center Column - Contact */}
          <div className="text-center">
            <h3 className="text-2xl font-serif font-bold text-rose-400 mb-6">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <span className="text-gray-300 font-serif">{businessData?.phone || 'Phone not set'}</span>
              </div>
              <div className="flex items-center justify-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-gray-300 font-serif">{businessData?.email || 'Email not set'}</span>
              </div>
              <div className="flex items-center justify-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span className="text-gray-300 font-serif">{businessData?.address || 'Address not set'}</span>
              </div>
            </div>
          </div>

          {/* Right Column - Commitment */}
          <div className="text-center md:text-right">
            <h3 className="text-2xl font-serif font-bold text-emerald-400 mb-6">Our Commitment</h3>
            <div className="space-y-4">
              <p className="text-gray-300 font-serif leading-relaxed">
                We are dedicated to providing exceptional service that exceeds your expectations.
              </p>
              <p className="text-gray-300 font-serif leading-relaxed">
                Your satisfaction is our highest priority, and we strive to deliver excellence in every interaction.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 pt-8">
          <div className="text-center">
            <p className="text-gray-400 font-serif text-sm mb-4">
              © 2024 {businessData?.name || 'Our Business'}. All rights reserved.
            </p>
            <div className="flex items-center justify-center space-x-6">
              <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-400"></div>
              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
              <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-400"></div>
            </div>
            <p className="text-gray-500 font-serif text-xs mt-4 italic">
              Crafted with precision and care for discerning clients
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}; 