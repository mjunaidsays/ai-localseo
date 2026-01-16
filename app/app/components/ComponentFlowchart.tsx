'use client'

import { motion } from 'framer-motion'
import { components, ComponentId, isComponentAvailable } from '../config/components'
import { FiLock } from 'react-icons/fi'

interface ComponentFlowchartProps {
  onComponentClick: (componentId: ComponentId) => void
}

export default function ComponentFlowchart({ onComponentClick }: ComponentFlowchartProps) {
  // Sort components by order for proper flow
  const sortedComponents = [...components].sort((a, b) => a.order - b.order)

  // Group components by row for S-shape layout
  const rows = components.reduce((acc, comp) => {
    const row = comp.flowchartPosition.row
    if (!acc[row]) acc[row] = []
    acc[row].push(comp)
    return acc
  }, {} as Record<number, typeof components>)

  // Sort components within each row by column
  Object.keys(rows).forEach((row) => {
    const rowNum = Number(row)
    rows[rowNum].sort((a, b) => {
      if (rowNum % 2 === 0) {
        // Even rows: reverse order (right to left for S-shape)
        return b.flowchartPosition.col - a.flowchartPosition.col
      } else {
        // Odd rows: normal order (left to right)
        return a.flowchartPosition.col - b.flowchartPosition.col
      }
    })
  })

  const renderBlock = (component: typeof components[0], index: number, stepNumber: number) => {
    const isAvailable = component.available
    const isLocked = !isAvailable

    return (
      <motion.div
        key={component.id}
        initial={{ opacity: 0, y: 20, rotateX: -15 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
        whileHover={isAvailable ? { scale: 1.03, y: -4, rotateY: 3 } : {}}
        whileTap={isAvailable ? { scale: 0.98 } : {}}
        onClick={() => isAvailable && onComponentClick(component.id)}
        className={`relative group perspective-1000 ${
          isAvailable ? 'cursor-pointer' : 'cursor-not-allowed'
        }`}
        style={{ perspective: '1000px' }}
      >
        {/* Isometric-style block */}
        <div
          className={`relative transform-gpu transition-all duration-300 ${
            isLocked ? 'filter blur-sm opacity-60' : ''
          }`}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Main block with isometric effect */}
          <div
            className={`relative bg-gradient-to-br from-gray-900 to-gray-950 border-2 rounded-xl p-4 w-[180px] shadow-xl transition-all duration-300 ${
              isAvailable
                ? 'border-primary-green/30 hover:border-primary-green/70 hover:shadow-[0_0_20px_rgba(0,255,0,0.3)]'
                : 'border-gray-700/30'
            }`}
            style={{
              transform: 'rotateX(2deg) rotateY(-2deg)',
              boxShadow: isAvailable
                ? '0 8px 24px rgba(0, 0, 0, 0.4), 0 0 12px rgba(0, 255, 0, 0.1)'
                : '0 8px 24px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Step number badge */}
            <div className="absolute -top-3 -left-3 w-9 h-9 bg-primary-green rounded-full flex items-center justify-center shadow-md border-2 border-gray-900">
              <span className="text-black font-bold text-xs">{String(stepNumber).padStart(2, '0')}</span>
            </div>

            {/* Lock overlay */}
            {isLocked && (
              <div className="absolute inset-0 flex items-center justify-center z-20 bg-gray-950/90 rounded-xl backdrop-blur-sm">
                <div className="text-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <FiLock className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  </motion.div>
                  <span className="text-xs text-gray-400 font-medium">Locked</span>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="relative z-10">
              {/* Icon */}
              <div className="mb-3 flex items-center justify-center">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-green/20 to-primary-green/5 rounded-lg flex items-center justify-center border border-primary-green/20">
                  <span className="text-2xl">{component.icon}</span>
                  {isLocked && (
                    <div className="absolute -top-1 -right-1">
                      <FiLock className="w-4 h-4 text-gray-500" />
                    </div>
                  )}
                </div>
              </div>

              {/* Title */}
              <h3
                className={`font-bold text-base mb-2 text-center ${
                  isAvailable ? 'text-white' : 'text-gray-500'
                }`}
              >
                {component.label}
              </h3>

              {/* Description */}
              <p
                className={`text-xs text-center leading-snug ${
                  isAvailable ? 'text-gray-300' : 'text-gray-600'
                }`}
              >
                {component.description}
              </p>
            </div>

            {/* Hover glow effect */}
            {isAvailable && (
              <motion.div
                className="absolute inset-0 rounded-xl bg-primary-green/0 group-hover:bg-primary-green/10 transition-all duration-300 pointer-events-none"
                initial={false}
              />
            )}

            {/* Bottom shadow/reflection for 3D effect */}
            <div
              className="absolute -bottom-1 left-2 right-2 h-2 bg-gray-950/50 rounded-full blur-lg"
              style={{ transform: 'rotateX(80deg)' }}
            />
          </div>
        </div>
      </motion.div>
    )
  }

  // Calculate positions for SVG path
  const getBlockPosition = (component: typeof components[0], rowIndex: number, colIndex: number, totalCols: number) => {
    const rowNum = component.flowchartPosition.row
    const colNum = component.flowchartPosition.col
    const isEvenRow = rowNum % 2 === 0
    
    // Calculate approximate center position
    const x = isEvenRow 
      ? 100 - (colIndex * 30) // Right to left for even rows
      : 20 + (colIndex * 30)  // Left to right for odd rows
    
    const y = 15 + (rowIndex * 25)
    
    return { x, y }
  }

  return (
    <div className="p-6 overflow-auto h-full bg-gradient-to-b from-black via-gray-950 to-black">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-white to-primary-green bg-clip-text text-transparent">
          Local SEO Workflow
        </h1>
        <p className="text-gray-400 text-sm">
          Follow the recommended flow to optimize your local SEO strategy
        </p>
      </motion.div>

      {/* Flowchart Container */}
      <div className="relative max-w-6xl mx-auto py-4">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-0 w-1 h-1/2 bg-primary-green/10 blur-3xl" />
          <div className="absolute bottom-1/4 right-0 w-1 h-1/2 bg-primary-green/10 blur-3xl" />
        </div>

        {/* Component Blocks with S-shaped flow */}
        <div className="relative z-10 space-y-12">
          {Object.keys(rows)
            .sort((a, b) => Number(a) - Number(b))
            .map((rowKey, rowIndex) => {
              const rowComponents = rows[Number(rowKey)]
              const isEvenRow = Number(rowKey) % 2 === 0
              const totalRows = Object.keys(rows).length

              return (
                <div key={rowKey} className="relative">
                  {/* Connecting ribbon/road effect */}
                  {rowIndex > 0 && (
                    <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-full w-1 h-12">
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ delay: rowIndex * 0.15, duration: 0.6 }}
                        className="h-full w-full bg-gradient-to-b from-primary-green/40 via-primary-green/60 to-primary-green/40 rounded-full"
                        style={{
                          boxShadow: '0 0 12px rgba(0, 255, 0, 0.4)',
                        }}
                      />
                    </div>
                  )}

                  {/* Row container */}
                  <div
                    className={`flex items-center justify-center gap-6 ${
                      isEvenRow ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {/* Horizontal connector ribbon */}
                    <div
                      className={`absolute top-1/2 h-2 bg-gradient-to-r ${
                        isEvenRow
                          ? 'from-primary-green/40 via-primary-green/60 to-primary-green/40 right-0 left-1/3'
                          : 'from-primary-green/40 via-primary-green/60 to-primary-green/40 left-0 right-1/3'
                      } rounded-full blur-sm`}
                      style={{
                        boxShadow: '0 0 15px rgba(0, 255, 0, 0.4)',
                      }}
                    />

                    {rowComponents.map((component, compIndex) => {
                      const globalIndex = sortedComponents.findIndex((c) => c.id === component.id)
                      const stepNumber = globalIndex + 1
                      const isLastInRow = compIndex === rowComponents.length - 1

                      return (
                        <div key={component.id} className="relative flex-shrink-0">
                          {renderBlock(component, globalIndex, stepNumber)}
                          
                          {/* Connector arrow between blocks in same row */}
                          {!isLastInRow && (
                            <motion.div
                              initial={{ opacity: 0, x: isEvenRow ? 10 : -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: globalIndex * 0.1 + 0.3 }}
                              className={`absolute top-1/2 -translate-y-1/2 ${
                                isEvenRow ? 'left-full' : 'right-full'
                              } flex items-center`}
                            >
                              <div className="w-8 h-0.5 bg-gradient-to-r from-primary-green/60 to-primary-green/40 rounded-full" />
                              <div
                                className={`w-0 h-0 border-t-[4px] border-b-[4px] ${
                                  isEvenRow
                                    ? 'border-r-[6px] border-r-primary-green/60 border-l-0'
                                    : 'border-l-[6px] border-l-primary-green/60 border-r-0'
                                } border-t-transparent border-b-transparent`}
                              />
                            </motion.div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
        </div>
      </div>

      {/* Footer Info Block */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="mt-10 max-w-xl mx-auto bg-gradient-to-br from-gray-900/50 to-gray-950/50 border border-primary-green/20 rounded-xl p-5 backdrop-blur-sm"
      >
        <h2 className="text-lg font-bold text-white mb-2 text-center">Step-by-Step Process</h2>
        <p className="text-gray-400 text-center text-sm leading-relaxed">
          Each step builds upon the previous one, creating a comprehensive local SEO strategy.
        </p>
      </motion.div>
    </div>
  )
}
