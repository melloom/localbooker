"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect, useRef } from "react";

export function NavigationBar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Close mobile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    }

    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu when pathname changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);
  
  // Don't show navigation on dashboard pages
  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  const handleSignOut = async () => {
    await signOut();
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/40 backdrop-blur-lg">
        <div className="w-full px-6 h-14 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="FlowBook logo" className="size-6" />
            <Link href="/" className="font-semibold tracking-tight">FlowBook</Link>
          </div>
          <div className="hidden md:flex items-center gap-3 text-white/80">
            <Link href="/pricing" className="hover:text-white px-2 py-1.5">Pricing</Link>
            <Link href="/case-studies" className="hover:text-white px-2 py-1.5">Directory</Link>
            
            {user ? (
              // User is logged in - show Dashboard and Logout buttons
              <>
                <Link href="/dashboard" className="rounded-md border border-white/20 px-3 py-1.5 hover:bg-white/10">
                  Dashboard
                </Link>
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center rounded-md bg-white text-black px-3 py-1.5 hover:bg-white/90 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              // User is not logged in - show Login and Register buttons
              <>
                <Link href="/auth/login" className="rounded-md border border-white/20 px-3 py-1.5 hover:bg-white/10">Login</Link>
                <Link href="/auth/register" className="inline-flex items-center rounded-md bg-white text-black px-3 py-1.5 hover:bg-white/90">Register</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white/80 hover:text-white p-2"
              aria-label="Toggle mobile menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div ref={mobileMenuRef} className="md:hidden border-t border-white/10 bg-black/80 backdrop-blur-lg">
            <div className="px-6 py-4 space-y-3">
              <Link 
                href="/pricing" 
                className="block text-white/80 hover:text-white px-2 py-1.5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Pricing
              </Link>
              <Link 
                href="/case-studies" 
                className="block text-white/80 hover:text-white px-2 py-1.5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Directory
              </Link>
              
              {user ? (
                // User is logged in - show Dashboard and Logout buttons
                <>
                  <Link 
                    href="/dashboard" 
                    className="block rounded-md border border-white/20 px-3 py-1.5 hover:bg-white/10 text-white/80 hover:text-white"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left rounded-md bg-white text-black px-3 py-1.5 hover:bg-white/90 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                // User is not logged in - show Login and Register buttons
                <>
                  <Link 
                    href="/auth/login" 
                    className="block rounded-md border border-white/20 px-3 py-1.5 hover:bg-white/10 text-white/80 hover:text-white"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    href="/auth/register" 
                    className="block rounded-md bg-white text-black px-3 py-1.5 hover:bg-white/90"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
      <div aria-hidden className="h-14" />
    </>
  );
} 