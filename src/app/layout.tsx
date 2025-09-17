import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ScrollToTop from "@/components/ScrollToTop";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import "./globals.css";
import { NavigationBar } from "@/components/NavigationBar";
import { NotificationProvider } from "@/components/Notification";
import { analytics } from "@/lib/firebase";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "FlowBook – The booking engine for local businesses",
  description:
    "Design‑forward landing for FlowBook: modern scheduling, embeddable booking pages, email and SMS notifications.",
  metadataBase: new URL("https://schedulely.biz"),
  openGraph: {
    title: "FlowBook",
    description: "Modern booking for local businesses",
    url: "https://schedulely.biz",
    siteName: "FlowBook",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowBook",
    description: "Modern booking for local businesses",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased`} suppressHydrationWarning={true}>
        <AuthProvider>
          <NotificationProvider>
            <NavigationBar />
            <Suspense fallback={null}>
              <ScrollToTop />
            </Suspense>
            {children}
          </NotificationProvider>
        </AuthProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('unhandledrejection', function(event) {
                console.error('Unhandled promise rejection:', event.reason);
                console.error('Promise rejection stack:', event.reason?.stack);
                event.preventDefault();
              });
              window.addEventListener('error', function(event) {
                console.error('Global error:', event.error);
                console.error('Error stack:', event.error?.stack);
              });
              
              // Register service worker for push notifications
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('Service Worker registered successfully:', registration.scope);
                    })
                    .catch(function(error) {
                      console.error('Service Worker registration failed:', error);
                    });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
