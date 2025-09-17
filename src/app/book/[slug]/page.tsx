'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { contentValidation } from '@/lib/services/contentValidation';
import {
  ModernTemplate,
  ElegantTemplate,
  ModernHeader,
  ElegantHeader,
  ModernFooter,
  ElegantFooter,
  PhotoGallery,
  BusinessHours
} from '@/components/templates';
import {
  BookingFlow,
  HeaderSection,
  BusinessHoursSection,
  ContactSection,
  SpecialOffersModal,
  FAQSection,
  PaymentMethodsSection,
  FooterSection
} from '@/components/booking';

interface Service {
  id: number;
  name: string;
  description?: string;
  price: number;
  duration_minutes: number;
  is_active: boolean;
  category_id?: string | null;
}

interface BusinessData {
  id: string;
  name: string;
  description: string;
  slug: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  page_enabled?: boolean;
  page_title?: string;
  page_description?: string;
  page_welcome_message?: string;
  page_template?: string;
  page_header_photo?: string;
  page_categories?: Array<{ name: string }>;
  page_primary_color?: string;
  page_secondary_color?: string;
  page_accent_color?: string;
  page_show_hours?: boolean;
  page_show_map?: boolean;
  page_show_reviews?: boolean;
  page_show_contact?: boolean;
  page_show_offers?: boolean;

  page_show_why_choose_us?: boolean;
  page_show_faq?: boolean;
  page_show_photo_gallery?: boolean;
  maintenance_message?: string;
  average_rating?: number;
  total_ratings?: number;
  settings: {
    business_hours?: Record<string, { open: string; close: string; closed?: boolean }>;
    booking_settings?: {
      advance_booking_limit?: number;
      same_day_booking?: boolean;
      buffer_time?: number;
      max_bookings_per_day?: number;
      require_confirmation?: boolean;
      allow_cancellations?: boolean;
      cancellation_notice?: number;
      no_show_policy?: string;
      deposit_required?: boolean;
      deposit_percentage?: number;
    };
    general?: {
      holidays_closures?: string;
      business_description?: string;
      special_instructions?: string;
      promo1_enabled?: boolean;
      promo1_title?: string;
      promo1_description?: string;
      promo1_discount?: string;
      promo1_valid_until?: string;
      promo2_enabled?: boolean;
      promo2_title?: string;
      promo2_description?: string;
      promo2_discount?: string;
      promo2_valid_until?: string;
      promo3_enabled?: boolean;
      promo3_title?: string;
      promo3_description?: string;
      promo3_discount?: string;
      promo3_valid_until?: string;
      faq_items?: Array<{
        question: string;
        answer: string;
      }>;
      faq_question1?: string;
      faq_answer1?: string;
      faq_question2?: string;
      faq_answer2?: string;
      faq_question3?: string;
      faq_answer3?: string;
    };
    special_offers?: {
      current_promotions?: Array<{
        title?: string;
        description?: string;
        discount?: string;
        valid_until?: string;
      }>;
    };
    billing?: {
      currency?: string;
      tax_rate?: number;
      tax_inclusive?: boolean;
      late_fee?: number;
      late_fee_days?: number;
      payment_methods?: string[];
      auto_invoice?: boolean;
      invoice_terms?: string;
    };
    [key: string]: unknown;
  };
}

export default function BookingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const previewTemplate = searchParams.get('template');
  const isPreviewMode = searchParams.get('preview') === 'true';
  
  const [businessData, setBusinessData] = useState<BusinessData | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceCategories, setServiceCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingStep, setBookingStep] = useState<'service' | 'datetime' | 'details' | 'confirmation' | 'waitlist'>('service');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showSpecialOffers, setShowSpecialOffers] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [ratingSubmitted, setRatingSubmitted] = useState<boolean>(false);
  const [bookingStatus, setBookingStatus] = useState<'pending' | 'confirmed' | null>(null);

  // Function to format time from 24-hour to 12-hour format
  const formatTime = (time: string) => {
    if (!time) return '';
    
    try {
      // Parse the time string (e.g., "09:00" or "17:00")
      const [hours, minutes] = time.split(':').map(Number);
      const date = new Date();
      date.setHours(hours, minutes);
      
      // Format to 12-hour time with AM/PM
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      // Fallback to original time if parsing fails
      return time;
    }
  };

  const fetchBusinessData = useCallback(async () => {
    try {
      console.log('Fetching business data for slug:', slug);
      
      const { data: business, error: businessError } = await supabase
        .from('businesses')
        .select('*')
        .eq('slug', slug)
        .single();

      if (businessError) {
        console.error('Error fetching business:', businessError);
        setError('Business not found');
        setLoading(false);
        return;
      }

      console.log('Business data:', business);
      console.log('Business page_enabled field:', business.page_enabled);
      console.log('Business page_enabled type:', typeof business.page_enabled);
      console.log('Business settings:', business.settings);
      console.log('Business page_show_hours:', business.page_show_hours);
      console.log('Business hours:', business.settings?.business_hours);
      setBusinessData(business);

      // Fetch services
      const { data: servicesData, error: servicesError } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', business.id)
        .eq('is_active', true);

      if (servicesError) {
        console.error('Error fetching services:', servicesError);
        setServices([]);
      } else {
        console.log('Services data:', servicesData);
        setServices(servicesData || []);
      }

      // Fetch service categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('service_categories')
        .select('id, name')
        .eq('business_id', business.id);

      if (categoriesError) {
        console.error('Error fetching service categories:', categoriesError);
        setServiceCategories([]);
      } else {
        console.log('Service categories data:', categoriesData);
        setServiceCategories(categoriesData || []);
      }

      setLoading(false);
    } catch (err) {
      console.error('Error in fetchBusinessData:', err);
      setError('Failed to load business data');
      setLoading(false);
    }
  }, [slug]);

  // Reset selected category when services change
  useEffect(() => {
    setSelectedCategory('all');
  }, [services]);

  useEffect(() => {
    if (slug) {
      fetchBusinessData();
    }
  }, [slug, fetchBusinessData]);

  // Auto-show special offers popup when page loads and toggle is enabled
  useEffect(() => {
    console.log('Special Offers Auto-show Debug:', {
      page_show_offers: businessData?.page_show_offers,
      settings: businessData?.settings,
      general: businessData?.settings?.general,
      promo1_enabled: (businessData?.settings?.general as any)?.[`promo1_enabled`],
      promo2_enabled: (businessData?.settings?.general as any)?.[`promo${2}_enabled`],
      promo3_enabled: (businessData?.settings?.general as any)?.[`promo${3}_enabled`]
    });

    if (businessData?.page_show_offers) {
      // Always show popup when page_show_offers is enabled, regardless of promotion status
      // This allows us to show a "no promotions" message when none are configured
      const timer = setTimeout(() => {
        console.log('Showing Special Offers popup');
        setShowSpecialOffers(true);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [businessData]);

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
  }, [showSpecialOffers]);

  const handleRatingSubmit = async () => {
    if (rating === 0) return;
    
    try {
      // Submit rating to database
      const { error } = await supabase
        .from('business_ratings')
        .insert({
          business_id: businessData?.id,
          rating: rating,
          comment: reviewComment,
          customer_name: customerName,
          customer_email: customerEmail,
          created_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error submitting rating:', error);
        console.log('Failed to submit rating. Please try again.');
        return;
      }

      setRatingSubmitted(true);
      
      // Update business average rating
      // This would typically be done with a database trigger or function
      // For now, we'll just show success message
      
      setTimeout(() => {
        setRating(0);
        setReviewComment('');
        setRatingSubmitted(false);
      }, 3000);
      
    } catch (err) {
      console.error('Error submitting rating:', err);
      console.log('Failed to submit rating. Please try again.');
    }
  };

  const handleServiceSelection = (serviceId: number) => {
    setSelectedService(serviceId);
    setBookingStep('datetime');
  };

  const handleDateTimeSelection = async () => {
    if (!selectedDate || !selectedTime) {
      console.log('Please select both date and time');
      return;
    }

    // Validate same-day booking policy
    const selectedDateObj = new Date(selectedDate);
    const today = new Date();
    const isSameDay = selectedDateObj.toDateString() === today.toDateString();
    
    if (isSameDay && !businessData?.settings?.booking_settings?.same_day_booking) {
      console.log('Same-day bookings are not allowed');
      alert('Same-day bookings are not available. Please select a future date.');
      return;
    }

    // Validate time is not in the past for same-day bookings
    if (isSameDay && businessData?.settings?.booking_settings?.same_day_booking) {
      const selectedTimeObj = new Date(`${selectedDate}T${selectedTime}`);
      const now = new Date();
      
      if (selectedTimeObj <= now) {
        console.log('Selected time is in the past');
        alert('Please select a future time slot.');
        return;
      }
    }

    // Check capacity and availability
    try {
      const response = await fetch('/api/capacity/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessId: businessData?.id,
          serviceId: selectedService,
          date: selectedDate,
          time: selectedTime
        })
      });

      const capacityData = await response.json();

      if (capacityData.available) {
        // Time slot is available, proceed to details
        setBookingStep('details');
      } else {
        // Check if waitlist is available
        const waitlistResponse = await fetch('/api/waitlist/check-availability', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            businessId: businessData?.id,
            serviceId: selectedService,
            date: selectedDate,
            time: selectedTime
          })
        });

        const waitlistData = await waitlistResponse.json();

        if (waitlistData.waitlistEnabled && waitlistData.waitlistInfo?.available) {
          // Time slot is full but waitlist is available
          setBookingStep('waitlist');
        } else {
          // Time slot is full and waitlist is not available or full
          const reasons = [];
          if (capacityData.capacityStatus?.timeSlot?.available === false) {
            reasons.push('This time slot is fully booked');
          }
          if (capacityData.capacityStatus?.daily?.available === false) {
            reasons.push('Daily capacity limit reached');
          }
          if (capacityData.capacityStatus?.hourly?.available === false) {
            reasons.push('Hourly capacity limit reached');
          }
          
          console.log('Booking not available:', reasons);
          alert(`This time slot is not available: ${reasons.join(', ')}. Please try a different time.`);
        }
      }
    } catch (error) {
      console.error('Error checking capacity:', error);
      // Fallback to details step if API fails
      setBookingStep('details');
    }
  };

  const handleWaitlistJoin = async (waitlistData: any) => {
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessId: businessData?.id,
          ...waitlistData
        })
      });

      const result = await response.json();

      if (response.ok) {
        // Show waitlist confirmation
        setBookingStatus('pending'); // Use pending to show waitlist confirmation
        setBookingStep('confirmation');
      } else {
        console.error('Error joining waitlist:', result.error);
        alert(result.error || 'Failed to join waitlist. Please try again.');
      }
    } catch (error) {
      console.error('Error joining waitlist:', error);
      alert('Failed to join waitlist. Please try again.');
    }
  };

  const handleDetailsSubmission = async () => {
    if (!customerName || !customerEmail || !selectedService || !selectedDate || !selectedTime) {
      console.log('Please fill in all required fields');
      return;
    }

    // Validate customer name
    try {
      const validationResult = await contentValidation.validateCustomerName(
        customerName.trim(), 
        businessData?.id || ''
      );

      if (!validationResult.isValid) {
        const errorMessage = validationResult.filterResult.reasons.join(", ");
        alert(`Customer name contains inappropriate content: ${errorMessage}`);
        return;
      }

      if (validationResult.requiresModeration) {
        alert('Customer name is under review and may be moderated');
      }
    } catch (error) {
      console.error('Error validating customer name:', error);
      alert('Error validating customer name. Please try again.');
      return;
    }

    // Validate notes if provided
    if (notes && notes.trim()) {
      try {
        const validationResult = await contentValidation.validateCustomerName(
          notes.trim(), 
          businessData?.id || ''
        );

        if (!validationResult.isValid) {
          const errorMessage = validationResult.filterResult.reasons.join(", ");
          alert(`Notes contain inappropriate content: ${errorMessage}`);
          return;
        }

        if (validationResult.requiresModeration) {
          alert('Notes are under review and may be moderated');
        }
      } catch (error) {
        console.error('Error validating notes:', error);
        alert('Error validating notes. Please try again.');
        return;
      }
    }

    try {
      const service = services.find(s => s.id === selectedService);
      if (!service) {
        console.log('Service not found');
        return;
      }

      // Determine initial booking status based on manual confirmation setting
      const initialStatus = businessData?.settings?.booking_settings?.require_confirmation 
        ? 'pending' 
        : 'confirmed';

      const { error } = await supabase
        .from('bookings')
        .insert({
          business_id: businessData?.id,
          service: service.name,
          date: selectedDate,
          time: selectedTime,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          notes: notes,
          amount: service.price,
          status: initialStatus
        });

      if (error) {
        console.error('Error creating booking:', error);
        console.log('Failed to create booking. Please try again.');
        return;
      }

      // Set booking status for confirmation page
      setBookingStatus(initialStatus);
      setBookingStep('confirmation');
    } catch (err) {
      console.error('Error creating booking:', err);
      alert('Failed to create booking. Please try again.');
    }
  };

  // Template styles and colors
  const currentTemplate = previewTemplate || businessData?.page_template || 'modern';
  
  // Debug logging for template selection
  console.log('Template Debug:', {
    previewTemplate,
    pageTemplate: businessData?.page_template,
    currentTemplate,
    businessDataSlug: businessData?.slug
  });
  
  const customColors = {
    primary: businessData?.page_primary_color || '#3B82F6',
    secondary: businessData?.page_secondary_color || '#1E40AF',
    accent: businessData?.page_accent_color || '#60A5FA'
  };

  const customStyles = {
    '--primary-color': customColors.primary,
    '--secondary-color': customColors.secondary,
    '--accent-color': customColors.accent
  } as React.CSSProperties;

  const templateStyles = {
    cardStyle: currentTemplate === 'modern' 
      ? 'bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border-0 ring-1 ring-white/20' 
      : currentTemplate === 'elegant'
      ? 'bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border-0 ring-1 ring-gray-100/50'
      : 'bg-white rounded-lg shadow-md border border-gray-200',
    buttonStyle: currentTemplate === 'modern'
      ? 'px-8 py-4 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all duration-300'
      : currentTemplate === 'elegant'
      ? 'px-6 py-3 rounded-full font-medium shadow-lg border-0'
      : 'px-5 py-2.5 rounded-lg font-medium shadow-md',
    accentBg: currentTemplate === 'modern'
      ? `linear-gradient(135deg, ${customColors.primary}20 0%, ${customColors.secondary}20 50%, ${customColors.accent}20 100%)`
      : currentTemplate === 'elegant'
      ? `linear-gradient(135deg, ${customColors.primary}08 0%, ${customColors.secondary}08 50%, ${customColors.accent}08 100%)`
      : `${customColors.primary}0D`,
    borderStyle: currentTemplate === 'modern'
      ? `1px solid ${customColors.primary}40`
      : currentTemplate === 'elegant'
      ? `1px solid ${customColors.primary}20`
      : `1px solid ${customColors.primary}26`,
    // Modern-specific styles
    modernHeader: currentTemplate === 'modern' ? 'py-24' : 'py-16',
    modernCard: currentTemplate === 'modern' ? 'bg-gradient-to-br from-white/95 to-white/80 backdrop-blur-lg' : '',
    modernShadow: currentTemplate === 'modern' ? 'shadow-2xl hover:shadow-3xl' : 'shadow-lg',
    modernBorder: currentTemplate === 'modern' ? 'ring-2 ring-white/30' : '',
    modernText: currentTemplate === 'modern' ? 'font-bold' : 'font-sans',
    modernGradient: currentTemplate === 'modern' ? `linear-gradient(135deg, ${customColors.primary} 0%, ${customColors.secondary} 50%, ${customColors.accent} 100%)` : '',
    // Elegant-specific styles
    elegantHeader: currentTemplate === 'elegant' ? 'py-20' : 'py-16',
    elegantCard: currentTemplate === 'elegant' ? 'bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-md' : '',
    elegantShadow: currentTemplate === 'elegant' ? 'shadow-2xl' : 'shadow-lg',
    elegantBorder: currentTemplate === 'elegant' ? 'ring-2 ring-white/20' : '',
    elegantText: currentTemplate === 'elegant' ? 'font-serif' : 'font-sans'
  };

  // Function to render booking steps - now using BookingFlow component
  function renderBookingSteps() {
        return (
      <BookingFlow
        bookingStep={bookingStep}
        services={services}
        serviceCategories={serviceCategories}
        selectedCategory={selectedCategory}
        selectedService={selectedService}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        customerName={customerName}
        customerEmail={customerEmail}
        customerPhone={customerPhone}
        notes={notes}
        currentTemplate={currentTemplate}
        customColors={customColors}
        templateStyles={templateStyles}
        businessData={businessData}
        bookingStatus={bookingStatus}
        setSelectedCategory={setSelectedCategory}
        setBookingStep={setBookingStep}
        setSelectedDate={setSelectedDate}
        setSelectedTime={setSelectedTime}
        setCustomerName={setCustomerName}
        setCustomerEmail={setCustomerEmail}
        setCustomerPhone={setCustomerPhone}
        setNotes={setNotes}
        onServiceSelection={handleServiceSelection}
        onDateTimeSelection={handleDateTimeSelection}
        onDetailsSubmission={handleDetailsSubmission}
        onWaitlistJoin={handleWaitlistJoin}
      />
    );
  }

  // Main component return
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  // Debug logging
  console.log('Business data page_enabled:', businessData?.page_enabled);
  console.log('Is preview mode:', isPreviewMode);
  console.log('Page enabled check:', !businessData?.page_enabled && !isPreviewMode);

  // Check if page is enabled - now properly handles the boolean value
  const isPageEnabled = businessData?.page_enabled === true; // Must be explicitly true
  
  if (!isPageEnabled && !isPreviewMode) {
    // Show maintenance mode page
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">🛠️ Under Maintenance</h2>
          <p className="text-lg text-gray-600 mb-6">
            {businessData?.maintenance_message || 'This booking page is currently under maintenance. Please check back later or contact us directly.'}
          </p>
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            <p className="text-sm text-gray-500">
              <strong>Business:</strong> {businessData?.name}
            </p>
            <p className="text-sm text-gray-500">
              <strong>Contact:</strong> {businessData?.email || businessData?.phone || 'Not available'}
            </p>
          </div>
          <div className="text-xs text-gray-400">
            <p>Page Status: Maintenance Mode</p>
            <p>Page Enabled: {String(businessData?.page_enabled)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{
        ...customStyles,
        background: currentTemplate === 'modern' 
          ? `linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)`
          : currentTemplate === 'elegant'
          ? `linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)`
          : `linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)`
      }}>
        {/* Header */}
        <HeaderSection 
          businessData={businessData}
          currentTemplate={currentTemplate}
          customColors={customColors}
        />



        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Template enhancements */}
          {currentTemplate === 'modern' && (
            <ModernTemplate
              businessData={businessData}
              services={services}
              customColors={customColors}
              templateStyles={templateStyles}
            />
          )}
          
          {currentTemplate === 'elegant' && (
            <ElegantTemplate
              businessData={businessData}
              services={services}
              customColors={customColors}
              templateStyles={templateStyles}
            />
          )}

          {/* Spacing between template sections and services */}
          {currentTemplate === 'modern' && businessData?.page_show_why_choose_us && (
            <div className="mb-12">
              <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            </div>
          )}

              {/* Why Choose Us section is handled by the template */}
              
              {/* Template Debug Info removed */}


          




          {/* Services Section Header */}
          <div className="text-center mb-8 mt-16">
            <div className="flex items-center justify-center mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-3 ${
                currentTemplate === 'modern' 
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600' 
                  : 'bg-gradient-to-r from-amber-400 to-orange-500'
              }`}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h2 className={`${currentTemplate === 'modern' ? 'text-3xl' : 'text-2xl'} font-bold`} style={{ color: customColors.primary }}>
                Book Your Service
              </h2>
            </div>
            <p className={`${currentTemplate === 'modern' ? 'text-lg' : 'text-base'} text-gray-600`}>
              Choose from our available services and book your appointment
            </p>
          </div>

          <div className={`text-gray-900 ${
            currentTemplate === 'modern' 
              ? `${templateStyles.modernCard} ${templateStyles.modernShadow} ${templateStyles.modernBorder}` 
              : `${templateStyles.elegantCard} ${templateStyles.elegantShadow} ${templateStyles.elegantBorder}`
          } rounded-2xl p-8`}>
            {renderBookingSteps()}
          </div>
        </div>
        
        {/* Business Hours Section - Only show if toggle is enabled */}
        <BusinessHoursSection 
          businessData={businessData}
          currentTemplate={currentTemplate}
          customColors={customColors}
          templateStyles={templateStyles}
        />



        {/* Special Offers trigger moved to footer */}

        {/* Special Offers Popup Modal */}
        <SpecialOffersModal 
          showSpecialOffers={showSpecialOffers}
          setShowSpecialOffers={setShowSpecialOffers}
          businessData={businessData}
          currentTemplate={currentTemplate}
        />
        


        {/* Payment Methods Section */}
        <PaymentMethodsSection 
          businessData={businessData}
          currentTemplate={currentTemplate}
          customColors={customColors}
          templateStyles={templateStyles}
        />

        {/* Contact Section - Only show if toggle is enabled */}
        <ContactSection 
          businessData={businessData}
          currentTemplate={currentTemplate}
          customColors={customColors}
        />

        {/* FAQ Section - Only show if toggle is enabled - Moved to bottom */}
        <FAQSection 
          businessData={businessData}
          currentTemplate={currentTemplate}
          customColors={customColors}
          templateStyles={templateStyles}
        />

        {/* Modern Footer */}
        <FooterSection 
          businessData={businessData}
          currentTemplate={currentTemplate}
          setShowSpecialOffers={setShowSpecialOffers}
        />
      </div>
  );
} 
