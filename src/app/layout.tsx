import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import '../styles/tailwind.css';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from '@/lib/theme-context';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-fraunces',
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Peyren — Modern Property Management Made Simple',
  description: 'Peyren helps property owners manage buildings, tenants, leases, billing, and payments from one beautiful dashboard.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`} data-scroll-behavior="smooth">
      <body className={inter.className}>
        <ThemeProvider>
          <AuthProvider>
            <div id="v">
              {children}
              <Toaster position="bottom-right" richColors />
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}