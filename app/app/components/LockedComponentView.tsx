'use client'

import { motion } from 'framer-motion'
import { FiLock } from 'react-icons/fi'
import { ComponentId, getComponentById } from '../config/components'

interface LockedComponentViewProps {
  componentId: ComponentId
  onBack: () => void
}

export default function LockedComponentView({
  componentId,
  onBack,
}: LockedComponentViewProps) {
  const component = getComponentById(componentId)

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="flex justify-center mb-6"
        >
          <div className="relative">
            <FiLock className="w-24 h-24 text-gray-600" />
            <motion.div
              animate={{ rotate: [0, 10, -10, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-24 h-24 border-2 border-primary-green/30 rounded-full" />
            </motion.div>
          </div>
        </motion.div>

        <h2 className="text-3xl font-bold text-white mb-4">
          {component?.label || 'Component Locked'}
        </h2>
        <p className="text-gray-400 text-lg mb-8">
          Available for Beta users only
        </p>
        <p className="text-gray-500 text-sm mb-8">
          This feature is currently in development and will be available soon for
          beta testers.
        </p>

        <motion.button
          onClick={onBack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700 hover:border-gray-600"
        >
          Back to Dashboard
        </motion.button>
      </motion.div>
    </div>
  )
}
