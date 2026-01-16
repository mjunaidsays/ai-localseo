'use client'

import Section from './ui/Section'
import CardSeobot from './ui/CardSeobot'
import { motion } from 'framer-motion'

export default function WhyChoose() {
  return (
    <Section>
      <div className="text-center mb-16">
        <p className="section-title">{'//'} Everything You Need for Local SEO</p>
        <h3 className="section-heading">Powerful Local SEO Tools</h3>
        <p className="text-gray-400 text-lg">
          All-in-one local SEO solution powered by AI to help your business rank higher in local search.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {[
          {
            title: 'NAP Consistency Checker',
            description: 'Analyze and ensure your Name, Address, and Phone number are consistent across all platforms.',
            icon: '📍'
          },
          {
            title: 'Google Business Profile Optimizer',
            description: 'Generate optimized descriptions, posts, and Q&A content for your Google Business Profile.',
            icon: '🔍'
          },
          {
            title: 'Local Keyword Research',
            description: 'Discover location-based keywords and search terms that drive local customers to your business.',
            icon: '🔑'
          },
          {
            title: 'Citation Analyzer',
            description: 'Analyze your online citations and get recommendations for improving your local presence.',
            icon: '📋'
          },
          {
            title: 'Review Response Generator',
            description: 'Generate professional, personalized responses to customer reviews automatically.',
            icon: '⭐'
          },
          {
            title: 'Local SEO Audit',
            description: 'Get a comprehensive audit of your local SEO with actionable recommendations.',
            icon: '📊'
          }
        ].map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <CardSeobot className="bg-gradient-to-br from-gray-900 to-gray-950 border-primary-green/20 h-full">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </CardSeobot>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
