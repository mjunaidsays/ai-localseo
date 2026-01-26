'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ButtonSeobot from './ui/ButtonSeobot'
import SeobotAuthModal from './AuthForms/SeobotAuthModal'
import { trackEvent } from '@/lib/mixpanel'

const audiences = [
  'local businesses',
  'agencies',
  'multi-location brands',
  'service providers',
  'retail stores',
  'restaurants',
]

export default function HeroSeobot() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(true)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTyping(false)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % audiences.length)
        setIsTyping(true)
      }, 500)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="min-h-screen flex items-center justify-center pt-24 md:pt-32 pb-16 px-4 md:px-8 relative">
      {/* Gradient overlay for better text contrast over MatrixRain */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60 pointer-events-none" />
      
      <div className="max-w-6xl mx-auto text-center relative z-10">
        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-primary-green text-sm md:text-base font-sans font-semibold mb-6 tracking-wide"
        >
          {'//'} AI-Powered Local SEO Analysis & Optimization
        </motion.p>

        {/* Main Heading with Typing Animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6"
        >
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-sans font-bold leading-tight tracking-tight">
            The AI-Powered{' '}
            <span className="text-primary-green">Local SEO</span> Software
            <br />
            for{' '}
            <span className="relative inline-block">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-primary-green inline-block"
                >
                  {audiences[currentIndex]}
                </motion.span>
              </AnimatePresence>
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block ml-1 text-primary-green"
              >
                |
              </motion.span>
            </span>
          </h1>
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-gray-200 text-lg md:text-xl mb-8 max-w-3xl mx-auto leading-relaxed"
        >
          The all-in-one local SEO tool that helps local businesses and agencies
          <br className="hidden md:block" />
          <span className="md:hidden"> </span>improve their Google rankings and attract more customers.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <ButtonSeobot
            variant="primary"
            size="lg"
            onClick={() => {
              trackEvent('CTA Clicked', {
                location: 'hero',
                ctaText: 'Start for Free',
              })
              setIsAuthModalOpen(true)
            }}
            className="group relative overflow-hidden"
          >
            <span className="relative z-10">Start for Free</span>
            <div className="absolute inset-0 bg-primary-green opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </ButtonSeobot>
        </motion.div>
      </div>
      <SeobotAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </section>
  )
}
