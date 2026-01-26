'use client'

import Section from './ui/Section'
import ButtonSeobot from './ui/ButtonSeobot'
import Link from 'next/link'
import { FaCheck } from 'react-icons/fa'
import { motion } from 'framer-motion'
import { trackEvent } from '@/lib/mixpanel'

const features = [
  'What you get:',
  'AI-powered local SEO analysis for your business',
  'Google Business Profile optimization and management',
  'Local keyword research and competitor analysis',
  'Citation building and NAP consistency monitoring',
  'Review management and reputation tracking',
  'Local ranking reports and performance insights',
  'Multi-location support for agencies and franchises',
]

export default function PricingSection() {
  return (
    <Section id="pricing">
      <div className="text-center mb-16">
        <p className="section-title">{'//'} Pricing</p>
        <h3 className="section-heading">Perhaps the best ROI on the market</h3>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Side - Quote */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gray-900/80 backdrop-blur-md border border-gray-800/50 rounded-lg p-8 hover:border-primary-green/30 transition-all duration-300"
          >
            <h3 className="text-white font-bold text-xl mb-4">
              Built with <span className="text-primary-green">AI-Powered Local SEO</span>
            </h3>
            
            <div className="space-y-4 text-gray-300">
              <p>
                LocalSEO leverages advanced AI to analyze your local business presence, optimize your Google Business Profile, and improve your local search rankings.
              </p>
              <p>
                Our users have seen significant improvements in local visibility, customer engagement, and foot traffic to their businesses.
              </p>
            </div>
          </motion.div>

          {/* Right Side - Pricing Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gray-900/80 backdrop-blur-md border-2 border-primary-green/50 rounded-lg p-8 hover:border-primary-green/80 hover:shadow-[0_0_30px_rgba(0,255,0,0.2)] transition-all duration-300 relative overflow-hidden"
          >
            {/* Glow effect */}
            <div className="absolute inset-0 bg-primary-green/5 opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            
            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="text-5xl font-bold text-white mb-2">
                  $<span className="text-7xl text-primary-green">49</span>
                </div>
                <p className="text-gray-300">/month</p>
                <p className="text-sm text-gray-400 mt-2">Subscriptions start at</p>
              </div>

              <Link 
                href="/app" 
                className="block mb-6"
                onClick={() => {
                  trackEvent('CTA Clicked', {
                    location: 'pricing',
                    ctaText: 'Boost Local Rankings',
                    price: '$49/month',
                  })
                }}
              >
                <ButtonSeobot variant="primary" size="lg" className="w-full group relative overflow-hidden">
                  <span className="relative z-10">Boost Local Rankings →</span>
                  <div className="absolute inset-0 bg-primary-green opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                </ButtonSeobot>
              </Link>

              <div className="space-y-3">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <FaCheck className="text-primary-green mt-1 flex-shrink-0" />
                    <p className={`text-sm ${index === 0 ? 'font-bold text-white' : 'text-gray-300'}`}>
                      {feature}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Section>
  )
}
