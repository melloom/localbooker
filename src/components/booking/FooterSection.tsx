'use client';

import React from 'react';

interface FooterSectionProps {
  businessData: any;
  currentTemplate: string;
  setShowSpecialOffers: (show: boolean) => void;
}

export default function FooterSection({ 
  businessData, 
  currentTemplate, 
  setShowSpecialOffers 
}: FooterSectionProps) {
  if (currentTemplate === 'modern') {
    return (
      <footer className="mt-16 py-12 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {businessData?.name}
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                Professional services delivered with excellence. Book your appointment today and experience the difference.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4 text-white">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-blue-400 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Services</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4 text-white">Contact Info</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <p className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {businessData?.address || 'Address not set'}
                </p>
                <p className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {businessData?.phone || 'Phone not set'}
                </p>
                <p className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {businessData?.email || 'Email not set'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-700 text-center">
            <div className="flex items-center justify-center gap-6 mb-3 text-sm">
              {businessData?.page_show_offers && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSpecialOffers(true);
                  }}
                  className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="View current promotions"
                >
                  <span className="mr-2">🎁</span> Special Offers
                </button>
              )}
            </div>
            <p className="text-gray-400 text-sm">
              © 2024 {businessData?.name}. All rights reserved. | Made with ❤️ for modern businesses
            </p>
          </div>
        </div>
      </footer>
    );
  }
  
  if (currentTemplate === 'elegant') {
    return (
      <div className="mt-16 mb-8">
        <div className="text-center">
          <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-gray-300 to-transparent mx-auto mb-4"></div>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-gray-400 to-transparent mx-auto mb-6"></div>
          <p className="text-gray-500 text-sm font-medium">Thank you for choosing our services</p>
          <div className="mt-4">
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-gray-400 to-transparent mx-auto mb-3"></div>
            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-gray-300 to-transparent mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}