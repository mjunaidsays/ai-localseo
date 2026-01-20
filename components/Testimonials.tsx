'use client'

import Section from './ui/Section'
import { motion } from 'framer-motion'
import testimonialsData from '@/data/testimonials.json'

export default function Testimonials() {
  // Duplicate testimonials for infinite scroll effect
  const duplicatedTestimonials = [...testimonialsData, ...testimonialsData, ...testimonialsData]

  return (
    <Section className="overflow-hidden">
      <div className="text-center mb-16">
        <p className="section-title">{'//'} Wall of love 😍</p>
        <h3 className="section-heading">Thousands of users</h3>
        <p className="text-gray-400 text-lg">
          used SEObot and brought traffic to their blogs
        </p>
      </div>

      <div className="relative">
        {/* Gradient overlays at edges */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

        {/* First Row - Scroll Left */}
        <motion.div
          animate={{
            x: [0, -1000],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="flex space-x-6 mb-6"
        >
          {duplicatedTestimonials.map((testimonial, index) => (
            <div
              key={`${testimonial.id}-${index}`}
              className="flex-shrink-0 w-80 bg-gray-900/80 backdrop-blur-md border border-gray-800/50 rounded-lg p-6 hover:border-primary-green/30 transition-all duration-300"
            >
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-green/20 to-primary-green/5 rounded-full flex-shrink-0 border border-primary-green/20" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white truncate">{testimonial.name}</p>
                      <p className="text-gray-400 text-sm truncate">{testimonial.username}</p>
                    </div>
                    <span className="text-xl text-primary-green">𝕏</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-200 text-sm leading-relaxed mb-4">
                {testimonial.content}
              </p>
              
              {testimonial.image && (
                <div className="bg-gray-950/50 rounded-lg h-32 mb-3 border border-gray-800/50" />
              )}
              
              <p className="text-gray-400 text-xs">{testimonial.date}</p>
            </div>
          ))}
        </motion.div>

        {/* Second Row - Scroll Right */}
        <motion.div
          animate={{
            x: [-1000, 0],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="flex space-x-6"
        >
          {duplicatedTestimonials.map((testimonial, index) => (
            <div
              key={`${testimonial.id}-rev-${index}`}
              className="flex-shrink-0 w-80 bg-gray-900/80 backdrop-blur-md border border-gray-800/50 rounded-lg p-6 hover:border-primary-green/30 transition-all duration-300"
            >
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-green/20 to-primary-green/5 rounded-full flex-shrink-0 border border-primary-green/20" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white truncate">{testimonial.name}</p>
                      <p className="text-gray-400 text-sm truncate">{testimonial.username}</p>
                    </div>
                    <span className="text-xl text-primary-green">𝕏</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-200 text-sm leading-relaxed mb-4">
                {testimonial.content}
              </p>
              
              {testimonial.image && (
                <div className="bg-gray-950/50 rounded-lg h-32 mb-3 border border-gray-800/50" />
              )}
              
              <p className="text-gray-400 text-xs">{testimonial.date}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </Section>
  )
}
