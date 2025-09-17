"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import CategorySelector from "@/components/CategorySelector";

type Company = {
  slug: string;
  name: string;
  category: string;
  city: string;
  state: string;
  services: string[];
  rating: number;
  active: boolean;
  distance?: number;
};

export default function CaseStudiesIndex() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("");
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [showCategories, setShowCategories] = useState(false);
  const [userLocation, setUserLocation] = useState<{city: string, state: string} | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  // Get user's location
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      console.log('Geolocation is not supported by this browser');
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Use a free geocoding service that doesn't require API key
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`
          );
          
          if (!response.ok) {
            throw new Error('Geocoding service unavailable');
          }
          
          const data = await response.json();
          
          if (data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.county || 'Unknown City';
            const state = data.address.state || 'Unknown State';
            
            setUserLocation({ city, state });
            setLocation(state);
          }
        } catch (error) {
          console.log('Error getting location:', error);
          // Fallback: just use coordinates as location
          const { latitude, longitude } = position.coords;
          setUserLocation({ 
            city: `Near ${latitude.toFixed(2)}, ${longitude.toFixed(2)}`, 
            state: 'GPS Location' 
          });
          setLocation('GPS Location');
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.log('Error getting location:', error);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  // Simulate API call to fetch companies
  useEffect(() => {
    // This would be replaced with actual API call
    // const fetchCompanies = async () => {
    //   const response = await fetch('/api/companies');
    //   const data = await response.json();
    //   setCompanies(data);
    //   setLoading(false);
    // };
    // fetchCompanies();
    
    // For now, show empty state
    setLoading(false);
  }, []);

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(companies.map((c) => c.category.toLowerCase())))],
    [companies]
  );

  const states = useMemo(
    () => ["All locations", ...Array.from(new Set(companies.map((c) => c.state)))],
    [companies]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter((c) => {
      const matchesQuery = !q || [c.name, c.city, c.category, ...c.services].some((f) =>
        f.toLowerCase().includes(q)
      );
      const matchesCategory = category === "all" || c.category.toLowerCase() === category;
      const matchesLocation = !location || location === "All locations" || c.state === location;
      const matchesActive = !showActiveOnly || c.active;
      return matchesQuery && matchesCategory && matchesLocation && matchesActive;
    });
  }, [companies, query, category, location, showActiveOnly]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <section className="mx-auto max-w-6xl px-4 py-16">
        <header className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm mb-4">
            <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
            Live Directory
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-4">
            Discover Local Businesses
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto mb-6">
            Find and connect with active service providers in your area using FlowBook's intelligent matching.
          </p>
          
          {userLocation && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-300 text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Showing businesses near {userLocation.city}, {userLocation.state}
              <button
                onClick={() => {
                  setUserLocation(null);
                  setLocation("");
                }}
                className="ml-2 hover:text-white transition-colors"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </header>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-8">
          <div className="flex flex-col gap-6">
            {/* Search and filters row */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search businesses, services, or locations..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/15 bg-white/5 text-white placeholder:text-white/40 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all"
                />
              </div>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all"
              >
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              {!userLocation && (
                <button
                  onClick={getUserLocation}
                  disabled={locationLoading}
                  className="px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {locationLoading ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                  {locationLoading ? "Detecting..." : "Use my location"}
                </button>
              )}
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={showActiveOnly}
                  onChange={(e) => setShowActiveOnly(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-purple-500 focus:ring-purple-500/50"
                />
                <span className="text-white/80 font-medium">Active only</span>
              </label>
            </div>
            
            {/* Category selector */}
            <div>
              <button
                onClick={() => setShowCategories(!showCategories)}
                className="flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                <svg 
                  className={`w-4 h-4 transition-transform duration-200 ${showCategories ? 'rotate-90' : ''}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                Filter by category
                {category !== "all" && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    Active
                  </span>
                )}
              </button>
              
              {showCategories && (
                <div className="mt-4 animate-in slide-in-from-top-2 duration-200">
                  <CategorySelector 
                    selectedCategory={category}
                    onCategoryChange={setCategory}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="group rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/10 p-6 animate-pulse">
                <div className="flex items-start justify-between mb-4">
                  <div className="h-5 bg-white/10 rounded w-32"></div>
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-4 bg-yellow-400/20 rounded"></div>
                    <div className="h-3 bg-white/10 rounded w-8"></div>
                  </div>
                </div>
                <div className="h-4 bg-white/5 rounded w-24 mb-3"></div>
                <div className="flex gap-2 mb-4">
                  <div className="h-6 bg-white/5 rounded-full w-20"></div>
                  <div className="h-6 bg-white/5 rounded-full w-24"></div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="h-5 bg-green-500/20 rounded-full w-16"></div>
                  <div className="h-3 bg-white/10 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((c) => (
              <Link
                key={c.slug}
                href={`/case-studies/${c.slug}`}
                className="group rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/10 p-6 hover:bg-gradient-to-br hover:from-white/10 hover:to-white/15 hover:border-purple-500/30 transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-bold text-lg text-white group-hover:text-purple-200 transition-colors">{c.name}</h3>
                  <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-full">
                    <span className="text-yellow-400 text-sm">★</span>
                    <span className="text-sm font-medium text-white">{c.rating}</span>
                  </div>
                </div>
                <p className="text-white/70 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                  {c.category} • {c.city}, {c.state}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {c.services.slice(0, 2).map((s) => (
                    <span key={s} className="text-xs rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-purple-200">
                      {s}
                    </span>
                  ))}
                  {c.services.length > 2 && (
                    <span className="text-xs text-white/50 flex items-center">
                      +{c.services.length - 2} more
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 text-xs rounded-full px-3 py-1 font-medium ${
                    c.active 
                      ? "bg-green-500/20 text-green-300 border border-green-500/30" 
                      : "bg-gray-500/20 text-gray-300 border border-gray-500/30"
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${c.active ? "bg-green-400" : "bg-gray-400"}`}></span>
                    {c.active ? "Active" : "Inactive"}
                  </span>
                  <span className="text-xs text-white/60 group-hover:text-purple-300 transition-colors">View details →</span>
                </div>
              </Link>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-16">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">No businesses found</h3>
                <p className="text-white/60 max-w-md mx-auto">
                  Try adjusting your search terms or filters to find local service providers in your area.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

