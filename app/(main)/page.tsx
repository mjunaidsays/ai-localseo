import NavbarSeobot from '@/components/NavbarSeobot'
import HeroSeobot from '@/components/HeroSeobot'
import WhyChoose from '@/components/WhyChoose'
import IntegrationsGrid from '@/components/IntegrationsGrid'
import LanguagePills from '@/components/LanguagePills'
import PricingSection from '@/components/PricingSection'
import Testimonials from '@/components/Testimonials'
import FAQ from '@/components/FAQ'
import FooterSeobot from '@/components/FooterSeobot'
import ChatWidget from '@/components/ChatWidget'
import MatrixRain from '@/components/MatrixRain'

export default function Home() {
  return (
    <main className="min-h-screen relative">
      {/* MatrixRain Background */}
      <MatrixRain />
      
      {/* Content */}
      <div className="relative z-10">
        <NavbarSeobot />
        <HeroSeobot />
        <WhyChoose />
        <IntegrationsGrid />
        <LanguagePills />
        <PricingSection />
        <Testimonials />
        <FAQ />
        <FooterSeobot />
        <ChatWidget />
      </div>
    </main>
  )
}
