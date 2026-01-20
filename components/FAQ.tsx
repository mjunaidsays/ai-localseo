'use client'

import Section from './ui/Section'
import { useState } from 'react'
import { FaChevronDown } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import faqData from '@/data/faq.json'

export default function FAQ() {
  const [openId, setOpenId] = useState<number | null>(null)

  const toggleFAQ = (id: number) => {
    setOpenId(openId === id ? null : id)
  }

  return (
    <Section>
      <div className="text-center mb-16">
        <p className="section-title">{'//'} FAQ</p>
        <h3 className="section-heading">Got any questions?</h3>
        <p className="text-gray-400 text-lg">
          Find answers to common questions about Local SEO.
        </p>
        <p className="text-gray-500 mt-2">Or find an answer in the faq below 👇</p>
      </div>

      <div className="max-w-4xl mx-auto space-y-4">
        {faqData.map((faq, index) => (
          <motion.div
            key={faq.id}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-gray-900/80 backdrop-blur-md border border-gray-800/50 rounded-lg overflow-hidden hover:border-primary-green/30 transition-all duration-300"
          >
            <button
              onClick={() => toggleFAQ(faq.id)}
              className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-800/50 transition-colors group"
            >
              <span className="text-white font-medium pr-8 group-hover:text-primary-green transition-colors">
                {faq.id}. {faq.question}
              </span>
              <FaChevronDown
                className={`text-primary-green flex-shrink-0 transition-all duration-300 ${
                  openId === faq.id ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openId === faq.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-5 text-gray-300 leading-relaxed">
                    {faq.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
