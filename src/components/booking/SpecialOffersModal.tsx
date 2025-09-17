'use client';

import React, { useEffect } from 'react';

interface SpecialOffersModalProps {
  showSpecialOffers: boolean;
  setShowSpecialOffers: (show: boolean) => void;
  businessData: any;
  currentTemplate: string;
}

export default function SpecialOffersModal({
  showSpecialOffers,
  setShowSpecialOffers,
  businessData,
  currentTemplate
}: SpecialOffersModalProps) {
  // Close popup when clicking outside or pressing escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSpecialOffers(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Only close if clicking directly on the overlay background
      if (target.classList.contains('special-offers-overlay')) {
        setShowSpecialOffers(false);
      }
    };

    if (showSpecialOffers) {
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('click', handleClickOutside);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('click', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [showSpecialOffers, setShowSpecialOffers]);

  if (!businessData?.page_show_offers || !showSpecialOffers) {
    return null;
  }

  return (
    <>
      {/* Modal Overlay */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 special-offers-overlay">
        <div 
          className={`${currentTemplate === 'modern' 
          ? 'bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[85vh] overflow-y-auto' 
          : 'bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[85vh] overflow-y-auto'
          } special-offers-content`}
          onClick={(e) => e.stopPropagation()}
        >
          
          {/* Header */}
          <div className={`p-6 ${
            currentTemplate === 'modern' 
              ? 'bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500' 
              : 'bg-gradient-to-r from-amber-400 via-orange-500 to-red-500'
          } text-white relative overflow-hidden`}>
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `radial-gradient(circle at 25% 25%, white 2px, transparent 2px)`,
                backgroundSize: '30px 30px'
              }}></div>
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSpecialOffers(false);
              }}
              className="absolute top-4 right-4 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300 z-20 backdrop-blur-sm cursor-pointer"
              aria-label="Close popup"
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="text-center relative z-10">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/30">
                <span className="text-white text-3xl">🎁</span>
              </div>
              <h2 className="text-3xl font-bold mb-3 drop-shadow-lg">Special Offers</h2>
              <p className="text-white/95 text-lg">
                {(() => {
                  const enabledPromotions = [1, 2, 3].filter(index => {
                    const isEnabled = (businessData?.settings?.general as any)?.[`promo${index}_enabled`];
                    const hasTitle = (businessData?.settings?.general as any)?.[`promo${index}_title`];
                    const hasDescription = (businessData?.settings?.general as any)?.[`promo${index}_description`];
                    return isEnabled && hasTitle && hasTitle.trim() !== '' && hasDescription && hasDescription.trim() !== '';
                  });
                  return enabledPromotions.length > 0 
                    ? 'Exclusive deals and promotions just for you!' 
                    : 'Check back soon for exciting offers!';
                })()}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Current Promotions */}
            {(() => {
              // Debug: Log the promotion data
              console.log('Special Offers Debug:', {
                businessData: businessData,
                settings: businessData?.settings,
                general: businessData?.settings?.general,
                promo1_enabled: (businessData?.settings?.general as any)?.[`promo1_enabled`],
                promo2_enabled: (businessData?.settings?.general as any)?.[`promo2_enabled`],
                promo3_enabled: (businessData?.settings?.general as any)?.[`promo3_enabled`],
                promo1_title: (businessData?.settings?.general as any)?.[`promo1_title`],
                promo1_description: (businessData?.settings?.general as any)?.[`promo1_description`],
                promo1_title_trimmed: (businessData?.settings?.general as any)?.[`promo1_title`]?.trim(),
                promo1_description_trimmed: (businessData?.settings?.general as any)?.[`promo1_description`]?.trim()
              });

              const enabledPromotions = [1, 2, 3].filter(index => {
                const isEnabled = (businessData?.settings?.general as any)?.[`promo${index}_enabled`];
                const hasTitle = (businessData?.settings?.general as any)?.[`promo${index}_title`];
                const hasDescription = (businessData?.settings?.general as any)?.[`promo${index}_description`];
                
                // Only consider a promotion truly enabled if it has actual content
                return isEnabled && hasTitle && hasTitle.trim() !== '' && hasDescription && hasDescription.trim() !== '';
              });
              
              console.log('Enabled Promotions with Content:', enabledPromotions);
              console.log('Will show promotions:', enabledPromotions.length > 0);
              
              if (enabledPromotions.length > 0) {
                return (
                  <div className="space-y-4">
                    {enabledPromotions.map((promoIndex) => {
                      const promo = {
                        title: (businessData?.settings?.general as any)?.[`promo${promoIndex}_title`] || `Promotion ${promoIndex}`,
                        description: (businessData?.settings?.general as any)?.[`promo${promoIndex}_description`] || 'Click to learn more about this special offer!',
                        discount: (businessData?.settings?.general as any)?.[`promo${promoIndex}_discount`] || 'Special Offer',
                        valid_until: (businessData?.settings?.general as any)?.[`promo${promoIndex}_valid_until`] || 'Limited Time'
                      };
                      
                      return (
                        <div key={promoIndex} className={`p-6 border-2 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl transform hover:scale-105 ${
                          currentTemplate === 'modern'
                            ? 'border-orange-300 bg-gradient-to-br from-orange-50 to-pink-50'
                            : 'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50'
                        }`}>
                          <div className="flex items-start space-x-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                              currentTemplate === 'modern'
                                ? 'bg-gradient-to-r from-orange-500 to-pink-500'
                                : 'bg-gradient-to-r from-amber-500 to-orange-500'
                            } shadow-lg`}>
                              <span className="text-white font-bold text-xl">🎯</span>
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-gray-900 text-xl mb-2">
                                {promo.title}
                              </h3>
                              <p className="text-gray-700 mb-3 text-base leading-relaxed">
                                {promo.description}
                              </p>
                              {promo.discount && promo.discount !== 'Special Offer' && (
                                <div className={`inline-block px-4 py-2 rounded-full text-sm font-bold shadow-md ${
                                  currentTemplate === 'modern'
                                    ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                                }`}>
                                  {promo.discount}
                                </div>
                              )}
                              {promo.valid_until && promo.valid_until !== 'Limited Time' && (
                                <div className="mt-3 p-2 bg-gray-100 rounded-lg inline-block">
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">⏰ Valid until:</span> {promo.valid_until}
                                  </p>
                                </div>
                              )}
                              
                              {/* Show a message if this is using fallback data */}
                              {(promo.title === `Promotion ${promoIndex}` || promo.description === 'Click to learn more about this special offer!') && (
                                <div className="mt-3 p-2 bg-blue-100 border border-blue-200 rounded-lg">
                                  <p className="text-sm text-blue-700">
                                    <span className="font-medium">💡</span> This promotion needs to be configured in your dashboard settings.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              }
              
              return (
                <div className="text-center py-12">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
                    currentTemplate === 'modern'
                      ? 'bg-gradient-to-r from-orange-100 to-pink-100'
                      : 'bg-gradient-to-r from-amber-100 to-orange-100'
                  }`}>
                    <span className="text-4xl">🎁</span>
                </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">No Promotions Configured</h3>
                  <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
                    You haven't set up any promotions yet. Go to your dashboard settings to create attractive offers!
                  </p>
                  <div className="space-y-3">
                    <div className={`inline-block px-6 py-3 rounded-full text-sm font-medium ${
                      currentTemplate === 'modern'
                        ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                        : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                    }`}>
                      🚀 Set up your first promotion!
                    </div>
                    <div className="text-sm text-gray-500">
                      💡 Promotions can significantly increase your booking rates!
                    </div>
                  </div>
              </div>
            );
          })()}

            {/* Call to Action */}
            <div className="mt-8 text-center p-6 bg-gray-50 rounded-2xl">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 text-2xl">✨</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {(() => {
                  const enabledPromotions = [1, 2, 3].filter(index => {
                    const isEnabled = (businessData?.settings?.general as any)?.[`promo${index}_enabled`];
                    const hasTitle = (businessData?.settings?.general as any)?.[`promo${index}_title`];
                    const hasDescription = (businessData?.settings?.general as any)?.[`promo${index}_description`];
                    return isEnabled && hasTitle && hasTitle.trim() !== '' && hasDescription && hasDescription.trim() !== '';
                  });
                  return enabledPromotions.length > 0 ? 'Ready to Save?' : 'Ready to Book?';
                })()}
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {(() => {
                  const enabledPromotions = [1, 2, 3].filter(index => {
                    const isEnabled = (businessData?.settings?.general as any)?.[`promo${index}_enabled`];
                    const hasTitle = (businessData?.settings?.general as any)?.[`promo${index}_title`];
                    const hasDescription = (businessData?.settings?.general as any)?.[`promo${index}_description`];
                    return isEnabled && hasTitle && hasTitle.trim() !== '' && hasDescription && hasDescription.trim() !== '';
                  });
                  return enabledPromotions.length > 0 
                    ? 'Don\'t miss out on these exclusive offers! Book your appointment now and start saving.'
                    : 'Book your appointment now and experience our quality service!';
                })()}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSpecialOffers(false);
                }}
                  className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 ${
                  currentTemplate === 'modern'
                    ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white hover:from-orange-600 hover:to-pink-600 shadow-lg hover:shadow-xl'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-md hover:shadow-lg'
                }`}
              >
                  {(() => {
                    const enabledPromotions = [1, 2, 3].filter(index => {
                      const isEnabled = (businessData?.settings?.general as any)?.[`promo${index}_enabled`];
                      const hasTitle = (businessData?.settings?.general as any)?.[`promo${index}_title`];
                      const hasDescription = (businessData?.settings?.general as any)?.[`promo${index}_description`];
                      return isEnabled && hasTitle && hasTitle.trim() !== '' && hasDescription && hasDescription.trim() !== '';
                    });
                    return enabledPromotions.length > 0 ? '🚀 Start Booking' : '🚀 Book Now';
                  })()}
              </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSpecialOffers(false);
                  }}
                  className="px-8 py-4 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-all duration-300"
                >
                  💬 Contact Us
      </button>
    </div>
            </div>
          </div>
        </div>
                </div>
    </>
  );
}