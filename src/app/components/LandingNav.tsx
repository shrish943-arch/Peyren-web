'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import AppLogo from '@/app/components/ui/AppLogo';
import ThemeToggle from '@/app/components/ui/ThemeToggle';

export default function LandingNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <AppLogo size={28} />
            <span className="font-bold text-xl text-foreground tracking-tight">Peyren</span>
          </div>

          <div className="hidden lg:flex items-center gap-8 text-sm font-medium">
            <Link href="/" className="text-foreground hover:text-primary transition-colors">Home</Link>
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">How It Works</Link>
            <Link href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            <Link href="#faq" className="text-muted-foreground hover:text-foreground transition-colors">FAQ</Link>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/sign-up-login" className="btn">
              Get Started
            </Link>
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-card lg:hidden transform transition-transform duration-300 translate-x-full" style={{ transform: 'translateX(0)' }}>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <AppLogo size={28} />
                <span className="font-bold text-xl text-foreground">Peyren</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="text-muted-foreground">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-foreground"
              >
                Home
              </Link>
              <Link
                href="#features"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                How It Works
              </Link>
              <Link
                href="#pricing"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Pricing
              </Link>
              <Link
                href="#faq"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                FAQ
              </Link>
            </div>
            <div className="pt-4 border-t border-border">
              <Link
                href="/sign-up-login"
                className="btn w-full py-2 text-sm font-medium"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}