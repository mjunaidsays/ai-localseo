'use client'

import { motion } from 'framer-motion'
import { components, ComponentId, isComponentAvailable } from '../config/components'
import { FiLock, FiX, FiLogOut } from 'react-icons/fi'

interface SidebarProps {
  activeComponent: ComponentId | null
  onComponentClick: (componentId: ComponentId) => void
  user?: {
    email?: string | null
    user_metadata?: {
      full_name?: string | null
    } | null
  } | null
  userProfile?: {
    full_name?: string | null
  } | null
  onLogout?: () => void
}

export default function Sidebar({
  activeComponent,
  onComponentClick,
  user,
  userProfile,
  onLogout,
}: SidebarProps) {
  const availableComponents = components.filter((c) => c.available)
  const lockedComponents = components.filter((c) => !c.available)

  const userName = userProfile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const userInitial = userName.charAt(0).toUpperCase()

  return (
    <div className="w-72 bg-gray-950 border-r border-gray-800/30 flex flex-col h-full rounded-r-2xl overflow-hidden">
      {/* User Profile Section */}
      <div className="p-6 border-b border-gray-800/30">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 flex-1">
            {/* Profile Avatar */}
            <div className="w-12 h-12 bg-primary-green rounded-full flex items-center justify-center text-black font-bold text-lg flex-shrink-0">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-400 text-sm mb-0.5">Hello,</p>
              <p className="text-white font-semibold text-base truncate">{userName}</p>
            </div>
          </div>
          {/* Close Icon - hidden on desktop, can be used for mobile */}
          <button className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-800/50">
            <FiX className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto py-4">
        <div className="px-4 space-y-1">
          {/* Available Components */}
          {availableComponents.map((component, index) => {
            const isActive = activeComponent === component.id

            return (
              <motion.button
                key={component.id}
                onClick={() => onComponentClick(component.id)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03, duration: 0.2 }}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-green/10 text-primary-green'
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                }`}
              >
                {/* Icon */}
                <div
                  className={`flex-shrink-0 text-xl transition-transform duration-200 ${
                    isActive ? 'scale-110' : 'group-hover:scale-105'
                  }`}
                >
                  {component.icon}
                </div>

                {/* Label */}
                <span
                  className={`flex-1 text-left font-medium text-sm ${
                    isActive ? 'text-primary-green' : 'text-white'
                  }`}
                >
                  {component.label}
                </span>

                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute right-2 w-1.5 h-1.5 bg-primary-green rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            )
          })}

          {/* Divider */}
          {lockedComponents.length > 0 && (
            <div className="my-4 px-4">
              <div className="h-px bg-gray-800/50" />
            </div>
          )}

          {/* Locked Components */}
          {lockedComponents.map((component, index) => {
            const isActive = activeComponent === component.id

            return (
              <motion.button
                key={component.id}
                onClick={() => onComponentClick(component.id)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (availableComponents.length + index) * 0.03, duration: 0.2 }}
                whileHover={{ x: 1 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-200 cursor-not-allowed ${
                  isActive
                    ? 'bg-gray-800/30'
                    : 'text-gray-600 hover:bg-gray-800/30'
                }`}
              >
                {/* Icon - dimmed */}
                <div className="flex-shrink-0 text-xl opacity-50 filter blur-[0.5px]">
                  {component.icon}
                </div>

                {/* Label with lock */}
                <div className="flex-1 flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">{component.label}</span>
                  <FiLock className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Logout Section */}
      {onLogout && (
        <div className="p-4 border-t border-gray-800/30">
          <motion.button
            onClick={onLogout}
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center space-x-4 px-4 py-3 rounded-xl text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200"
          >
            <FiLogOut className="w-5 h-5 flex-shrink-0" />
            <span className="flex-1 text-left font-medium text-sm">Logout</span>
          </motion.button>
        </div>
      )}
    </div>
  )
}
