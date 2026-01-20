'use client'

import Section from './ui/Section'
import { motion } from 'framer-motion'
import { SiWebflow, SiWordpress, SiNotion, SiShopify, SiFramer, SiNextdotjs } from 'react-icons/si'
import { FaGhost, FaCode } from 'react-icons/fa'

const integrations = [
  { name: 'Unicorn Platform', icon: '🦄', badge: 'Unicorn Platform' },
  { name: 'Webflow', icon: SiWebflow, badge: 'Ui&ux ready' },
  { name: 'Ghost', icon: FaGhost, badge: '100% no code' },
  { name: 'WordPress', icon: SiWordpress, badge: '' },
  { name: 'Framer', icon: SiFramer, badge: '' },
  { name: 'WIX', icon: '🔷', badge: '' },
  { name: 'Shopify', icon: SiShopify, badge: '' },
  { name: 'Notion', icon: SiNotion, badge: '' },
  { name: 'HubSpot', icon: '🔶', badge: '' },
  { name: 'Next.js', icon: SiNextdotjs, badge: '' },
  { name: 'Webhooks', icon: '🔗', badge: '' },
  { name: 'REST_API', icon: FaCode, badge: '' },
]

export default function IntegrationsGrid() {
  return (
    <Section>
      <div className="text-center mb-16">
        <p className="section-title">{'//'} Auto sync with popular CMS</p>
        <h3 className="section-heading">Integrations</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {integrations.map((integration, index) => (
          <motion.div
            key={integration.name}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="relative group"
            whileHover={{ y: -4 }}
          >
            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800/50 rounded-lg p-6 hover:border-primary-green/50 transition-all duration-300 hover:scale-105 flex flex-col items-center justify-center h-40 hover:shadow-[0_0_20px_rgba(0,255,0,0.15)]">
              {integration.badge && (
                <div className="absolute -top-2 -right-2 bg-primary-green text-black px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                  {integration.badge}
                </div>
              )}
              
              <div className="text-5xl mb-3 text-white group-hover:text-primary-green transition-colors duration-300">
                {typeof integration.icon === 'string' ? (
                  integration.icon
                ) : (
                  <integration.icon className="text-white group-hover:text-primary-green transition-colors duration-300" />
                )}
              </div>
              
              <p className="text-white text-sm font-semibold text-center group-hover:text-primary-green transition-colors duration-300">
                {integration.name}
              </p>
              
              {/* Hover glow effect */}
              <div className="absolute inset-0 rounded-lg bg-primary-green/0 group-hover:bg-primary-green/5 transition-all duration-300 pointer-events-none" />
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
