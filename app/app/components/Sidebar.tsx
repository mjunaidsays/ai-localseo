'use client'

import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { components, ComponentId, isComponentAvailable } from '../config/components'
import { FiClock, FiLock, FiX, FiLogOut } from 'react-icons/fi'
import ButtonSeobot from '@/components/ui/ButtonSeobot'
import type { LocalSEOAnalysis, LocalSEOProject } from '@/lib/types/local-seo'

export interface SidebarProps {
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
  projectId?: string
  onProjectChange?: (projectId: string) => void
  onHistorySelect?: (analysis: LocalSEOAnalysis) => void
}

export default function Sidebar({
  activeComponent,
  onComponentClick,
  user,
  userProfile,
  onLogout,
  projectId,
  onProjectChange,
  onHistorySelect,
}: SidebarProps) {
  const availableComponents = components.filter((c) => c.available)
  const lockedComponents = components.filter((c) => !c.available)

  const userName = userProfile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const userInitial = userName.charAt(0).toUpperCase()
  const isAccountMode = !!onLogout

  const [projects, setProjects] = useState<LocalSEOProject[]>([])
  const [projectsLoading, setProjectsLoading] = useState(false)
  const [projectsError, setProjectsError] = useState<string | null>(null)
  const [newProjectName, setNewProjectName] = useState('')
  const [creatingProject, setCreatingProject] = useState(false)

  const selectedProjectId = useMemo(() => projectId || '', [projectId])

  const [historyByType, setHistoryByType] = useState<Record<string, LocalSEOAnalysis[]>>({})
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [expandedHistoryType, setExpandedHistoryType] = useState<string | null>(null)

  useEffect(() => {
    if (!isAccountMode) return
    let cancelled = false

    const load = async () => {
      setProjectsLoading(true)
      setProjectsError(null)
      try {
        const res = await fetch('/api/local-seo/project', { method: 'GET' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load projects')
        if (cancelled) return
        setProjects((data.projects || []) as LocalSEOProject[])
      } catch (err) {
        if (cancelled) return
        setProjectsError(err instanceof Error ? err.message : 'Failed to load projects')
      } finally {
        if (!cancelled) setProjectsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [isAccountMode])

  useEffect(() => {
    if (!isAccountMode) return
    if (!selectedProjectId) {
      setHistoryByType({})
      return
    }
    let cancelled = false

    const loadHistory = async () => {
      setHistoryLoading(true)
      setHistoryError(null)
      try {
        const res = await fetch(`/api/local-seo/analysis?projectId=${encodeURIComponent(selectedProjectId)}`)
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load history')
        const history = (data.history || []) as LocalSEOAnalysis[]

        const grouped: Record<string, LocalSEOAnalysis[]> = {}
        for (const item of history) {
          const key = item.analysis_type || 'unknown'
          grouped[key] = grouped[key] ? [...grouped[key], item] : [item]
        }

        if (!cancelled) setHistoryByType(grouped)
      } catch (err) {
        if (!cancelled) setHistoryError(err instanceof Error ? err.message : 'Failed to load history')
      } finally {
        if (!cancelled) setHistoryLoading(false)
      }
    }

    loadHistory()
    return () => {
      cancelled = true
    }
  }, [isAccountMode, selectedProjectId])

  const formatAnalysisType = (t: string) => {
    switch (t) {
      case 'nap_check':
        return 'NAP Checker'
      case 'keyword_research':
        return 'Keyword Research'
      case 'gbp_optimization':
        return 'GBP Optimizer'
      case 'citations':
        return 'Citation Analyzer'
      case 'reviews':
        return 'Review Manager'
      case 'audit':
        return 'Local SEO Audit'
      case 'ai_visibility':
        return 'AI Visibility'
      default:
        return t.replace(/_/g, ' ')
    }
  }

  const analysisTypeToComponentId = (t: string): ComponentId | null => {
    switch (t) {
      case 'nap_check':
        return 'nap'
      case 'keyword_research':
        return 'keywords'
      case 'gbp_optimization':
        return 'gbp'
      case 'citations':
        return 'citations'
      case 'reviews':
        return 'reviews'
      case 'ai_visibility':
        return 'ai-visibility'
      default:
        return null
    }
  }

  const handleHistoryClick = (analysisType: string) => {
    const componentId = analysisTypeToComponentId(analysisType)
    if (componentId) onComponentClick(componentId)
  }

  const toggleHistoryType = (analysisType: string) => {
    setExpandedHistoryType((prev) => (prev === analysisType ? null : analysisType))
    handleHistoryClick(analysisType)
  }

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString()
    } catch {
      return iso
    }
  }

  const createProject = async () => {
    const name = newProjectName.trim()
    if (!name) return
    setCreatingProject(true)
    setProjectsError(null)
    try {
      const res = await fetch('/api/local-seo/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_name: name }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create project')
      const created = data.project as LocalSEOProject
      setProjects((prev) => [created, ...prev])
      setNewProjectName('')
      onProjectChange?.(created.id)
    } catch (err) {
      setProjectsError(err instanceof Error ? err.message : 'Failed to create project')
    } finally {
      setCreatingProject(false)
    }
  }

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
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem('localSeoSidebarOpen', 'false')
              } catch {
                // ignore
              }
              window.dispatchEvent(new Event('localSeoSidebarClose'))
            }}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-800/50"
            aria-label="Close sidebar"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Project selection (account mode only) */}
        {isAccountMode && (
          <div className="space-y-3">
            <div>
              <p className="text-gray-400 text-xs mb-1.5">Project</p>
              <select
                value={selectedProjectId}
                onChange={(e) => onProjectChange?.(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary-green"
                disabled={projectsLoading}
              >
                <option value="" disabled>
                  {projectsLoading ? 'Loading projects...' : 'Select a project'}
                </option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.business_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="New project name"
                className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary-green"
                disabled={creatingProject || projectsLoading}
              />
              <ButtonSeobot
                variant="secondary"
                size="sm"
                onClick={createProject}
                disabled={creatingProject || projectsLoading || !newProjectName.trim()}
              >
                {creatingProject ? '...' : 'Add'}
              </ButtonSeobot>
            </div>

            {projectsError && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 px-3 py-2 rounded text-xs">
                {projectsError}
              </div>
            )}
          </div>
        )}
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

          {/* History (account mode only) */}
          {isAccountMode && (
            <>
              <div className="my-4 px-4">
                <div className="h-px bg-gray-800/50" />
              </div>

              <div className="px-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-gray-300">
                    <FiClock className="w-4 h-4" />
                    <span className="text-sm font-medium">Conversation History</span>
                  </div>
                </div>

                {!selectedProjectId ? (
                  <div className="text-xs text-gray-500 bg-gray-900/30 border border-gray-800 rounded-lg px-3 py-2">
                    Select a project to view history.
                  </div>
                ) : historyLoading ? (
                  <div className="text-xs text-gray-500 bg-gray-900/30 border border-gray-800 rounded-lg px-3 py-2">
                    Loading history...
                  </div>
                ) : historyError ? (
                  <div className="text-xs text-red-400 bg-red-500/10 border border-red-500 rounded-lg px-3 py-2">
                    {historyError}
                  </div>
                ) : Object.keys(historyByType).length === 0 ? (
                  <div className="text-xs text-gray-500 bg-gray-900/30 border border-gray-800 rounded-lg px-3 py-2">
                    No history yet. Run a tool to save results here.
                  </div>
                ) : (
                  <div className="space-y-1">
                    {Object.entries(historyByType).map(([analysisType, items]) => (
                      <div key={analysisType} className="border border-gray-800 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleHistoryType(analysisType)}
                          className="w-full flex items-center justify-between px-3 py-2 bg-gray-900/30 hover:bg-gray-800/40 transition-colors"
                        >
                          <span className="text-sm text-white">{formatAnalysisType(analysisType)}</span>
                          <span className="text-xs text-gray-400">{items.length}</span>
                        </button>

                        {expandedHistoryType === analysisType && (
                          <div className="border-t border-gray-800 bg-gray-950/40">
                            {items.slice(0, 6).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  onHistorySelect?.(item)
                                  handleHistoryClick(analysisType)
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-gray-800/30 transition-colors"
                              >
                                <div className="text-xs text-gray-300 truncate">{formatTime(item.created_at)}</div>
                                <div className="text-[11px] text-gray-500 truncate">
                                  {item.id}
                                </div>
                              </button>
                            ))}
                            {items.length > 6 && (
                              <div className="px-3 py-2 text-[11px] text-gray-500">
                                Showing latest 6.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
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
