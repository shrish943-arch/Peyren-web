import LandingNav from '@/app/components/LandingNav';
import HeroSection from '@/app/components/HeroSection';
import StripSection from '@/app/components/StripSection';
import ScatteredToSortedSection from '@/app/components/ScatteredToSortedSection';
import FeaturesSection from '@/app/components/FeaturesSection';
import HowItWorksSection from '@/app/components/HowItWorksSection';
import TwoViewsSection from '@/app/components/TwoViewsSection';
import PricingSection from '@/app/components/PricingSection';
import FAQSection from '@/app/components/FAQSection';
import CtaBannerSection from '@/app/components/CtaBannerSection';
import LandingFooter from '@/app/components/LandingFooter';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />
      <main className="relative">
        <HeroSection />
        <StripSection />
        <ScatteredToSortedSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TwoViewsSection />
        <PricingSection />
        <FAQSection />
        <CtaBannerSection />
        <LandingFooter />
      </main>
    </div>
  );
}