'use client'

import Section from './ui/Section'
import { motion } from 'framer-motion'
import { getAvailableComponents } from '@/app/app/config/components'

const featureDescriptions: Record<string, { description: string; benefits: string[] }> = {
  'ai-visibility': {
    description: 'AI-powered placement in recency-biased, LLM-indexed roundup content. Generate and place businesses inside "Best X in City" and comparison-style listicles published across a distributed network.',
    benefits: [
      'Builds contextual authority beyond NAP listings',
      'Increases brand mentions inside AI-read content',
      'Complements traditional citations for hybrid dominance',
      'Fully Google-safe, white-label friendly'
    ]
  },
  'nap': {
    description: 'Verify Name, Address, and Phone consistency across all platforms. Ensure your NAP stays consistent everywhere, boosting your local search authority without risk.',
    benefits: [
      '100% Google-safe — no spam tactics',
      'Automated consistency monitoring',
      'Identifies discrepancies instantly',
      'Standardized NAP recommendations'
    ]
  },
  'keywords': {
    description: 'Discover location-based keywords that drive local customers to your business. Real-time ranking updates and automated reports help you track performance.',
    benefits: [
      'High-value local keyword discovery',
      'Search volume and difficulty metrics',
      'Near me keyword optimization',
      'Competitor keyword analysis'
    ]
  },
  'gbp': {
    description: 'Streamline your Google Business Profile management with powerful automation. Schedule posts, respond to reviews, monitor insights, and optimize your profile for maximum local visibility.',
    benefits: [
      'Automated post scheduling and optimization',
      'Review management and response templates',
      'Insights tracking and performance analytics',
      'Multi-location management dashboard'
    ]
  },
  'citations': {
    description: 'Build Google-safe, high-quality local citations across 100+ trusted business directories. Every submission goes only to vetted, authoritative platforms — fully compliant with Google\'s guidelines.',
    benefits: [
      '100% Google-safe — no spam tactics, no shady directories',
      'Submissions to 1000+ vetted directories in one click',
      'Bulk edit/delete to keep full control',
      'Automated NAP consistency checks'
    ]
  },
  'reviews': {
    description: 'Monitor and manage customer reviews with AI-powered response generation. Farm 5-star reviews on autopilot and maintain your online reputation effortlessly.',
    benefits: [
      'AI-powered review response generation',
      'Automated review monitoring across platforms',
      'Review booster for 5-star reviews',
      'Reputation tracking and analytics'
    ]
  }
}

export default function WhyChoose() {
  const availableComponents = getAvailableComponents()
  
  return (
    <Section>
      <div className="text-center mb-16">
        <p className="section-title">{'//'} Everything You Need for Local SEO</p>
        <h3 className="section-heading">Powerful Local SEO Tools</h3>
        <p className="text-gray-400 text-lg">
          The all-in-one local SEO tool that helps local businesses and agencies scale revenue without the headcount.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {availableComponents.map((component, index) => {
          const featureInfo = featureDescriptions[component.id] || {
            description: component.description,
            benefits: []
          }
          const isNew = component.id === 'ai-visibility'
          
          return (
            <motion.div
              key={component.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="h-full"
            >
              <div className="relative h-full bg-gray-900/80 backdrop-blur-md border border-gray-800/50 rounded-xl p-6 transition-all duration-300 hover:border-primary-green/50 hover:shadow-[0_0_20px_rgba(0,255,0,0.15)] group">
                {/* New Badge */}
                {/* {isNew && (
                  <div className="absolute -top-3 -right-3 bg-primary-green text-black px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                    New
                  </div>
                )} */}
                
                {/* Icon with gradient background */}
                <div className="mb-4 flex items-center justify-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-green/20 to-primary-green/5 rounded-xl flex items-center justify-center border border-primary-green/20 group-hover:border-primary-green/40 transition-colors">
                    <span className="text-3xl">{component.icon}</span>
                  </div>
                </div>
                
                {/* Title */}
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary-green transition-colors">
                  {component.label}
                </h3>
                
                {/* Description */}
                <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                  {featureInfo.description}
                </p>
                
                {/* Benefits List */}
                {featureInfo.benefits.length > 0 && (
                  <ul className="space-y-2">
                    {featureInfo.benefits.slice(0, 3).map((benefit, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-xs text-gray-400">
                        <span className="text-primary-green mt-1">✓</span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                )}
                
                {/* Hover glow effect */}
                <div className="absolute inset-0 rounded-xl bg-primary-green/0 group-hover:bg-primary-green/5 transition-all duration-300 pointer-events-none" />
              </div>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}
