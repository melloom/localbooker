"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PhotoGallery } from '@/components/templates';

interface Business {
  id: string;
  name: string;
  slug: string;
  page_template?: string;
  page_primary_color?: string;
  page_secondary_color?: string;
  page_accent_color?: string;
  page_show_photo_gallery?: boolean;
  gallery_photos?: any[];
}

export default function ServicesPage() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For now, load the first business; in multi-tenant scenarios this could use auth or route params
    const load = async () => {
      try {
        const { data, error } = await supabase
          .from('businesses')
          .select('*')
          .limit(1)
          .single();
        if (!error) setBusiness(data as any);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const currentTemplate = business?.page_template || 'modern';
  const customColors = {
    primary: business?.page_primary_color || '#3B82F6',
    secondary: business?.page_secondary_color || '#1E40AF',
    accent: business?.page_accent_color || '#60A5FA'
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading services…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold" style={{ color: customColors.primary }}>
            Our Services
          </h1>
          <p className="text-gray-600 mt-2">Choose from our range of professional services</p>
        </div>

        {/* Move gallery here per request */}
        {business && (
          <PhotoGallery businessData={business} currentTemplate={currentTemplate} />
        )}
      </div>
    </div>
  );
}

