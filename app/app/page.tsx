'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/utils/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import AISearchVisibility from '@/components/local-seo/AISearchVisibility'
import NAPChecker from '@/components/local-seo/NAPChecker'
import KeywordResearch from '@/components/local-seo/KeywordResearch'
import GBPOptimizer from '@/components/local-seo/GBPOptimizer'
import CitationAnalyzer from '@/components/local-seo/CitationAnalyzer'
import ReviewManager from '@/components/local-seo/ReviewManager'
import Sidebar from './components/Sidebar'
import ComponentFlowchart from './components/ComponentFlowchart'
import LockedComponentView from './components/LockedComponentView'
import { ComponentId, isComponentAvailable } from './config/components'
import { identifyUser, resetPostHog, trackEvent } from '@/lib/posthog'
import type { LocalSEOAnalysis } from '@/lib/types/local-seo'

export default function AppPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isGuestMode, setIsGuestMode] = useState(false)
  const [guestIdentity, setGuestIdentity] = useState<{ name: string; email: string } | null>(null)
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [activeComponent, setActiveComponent] = useState<ComponentId | null>(null)
  const [projectId, setProjectId] = useState<string | undefined>(undefined)
  const [selectedHistory, setSelectedHistory] = useState<LocalSEOAnalysis | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode')

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      
      const { data: { session } } = await supabase.auth.getSession()
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (user) {
        setUser(user)
        setIsAuthenticated(true)
        setIsGuestMode(false)
        
        // Identify user in PostHog
        identifyUser(user.id, {
          email: user.email,
          name: user.user_metadata?.full_name || user.email?.split('@')[0],
        })
        
        // Fetch user profile
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()
        
        if (profile) {
          setUserProfile(profile)
        } else if (profileError?.code === 'PGRST116') {
          const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
          const { data: newProfile } = await supabase
            .from('users')
            .insert({
              id: user.id,
              full_name: fullName,
            })
            .select()
            .single()
          
          if (newProfile) {
            setUserProfile(newProfile)
          }
        }
      } else {
        // Guest mode: allow unauthenticated access when explicitly requested
        if (mode === 'guest') {
          setIsAuthenticated(false)
          setIsGuestMode(true)
          setUser(null)
          setUserProfile(null)
          setProjectId(undefined)
          try {
            const name = sessionStorage.getItem('guestName') || 'Guest'
            const email = sessionStorage.getItem('guestEmail') || ''
            setGuestIdentity({ name, email })
          } catch {
            setGuestIdentity({ name: 'Guest', email: '' })
          }
        } else {
          setIsAuthenticated(false)
          router.push('/')
        }
      }
      setIsLoading(false)
    }
    checkAuth()
  }, [router, mode])

  useEffect(() => {
    if (!isAuthenticated) return
    try {
      const saved = localStorage.getItem('localSeoProjectId')
      if (saved) setProjectId(saved)
    } catch {
      // ignore
    }
  }, [isAuthenticated])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('localSeoSidebarOpen')
      if (saved === 'false') setIsSidebarOpen(false)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const handler = () => setIsSidebarOpen(false)
    window.addEventListener('localSeoSidebarClose', handler as EventListener)
    return () => window.removeEventListener('localSeoSidebarClose', handler as EventListener)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('localSeoSidebarOpen', String(isSidebarOpen))
    } catch {
      // ignore
    }
  }, [isSidebarOpen])

  const handleLogout = async () => {
    // Track logout event and reset PostHog before signing out
    trackEvent('user_logged_out')
    resetPostHog()
    
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const handleComponentClick = (componentId: ComponentId) => {
    setActiveComponent(componentId)
  }

  const handleBackToFlowchart = () => {
    setActiveComponent(null)
  }

  const renderComponentContent = () => {
    if (!activeComponent) {
      return <ComponentFlowchart onComponentClick={handleComponentClick} />
    }

    if (!isComponentAvailable(activeComponent)) {
      return (
        <LockedComponentView
          componentId={activeComponent}
          onBack={handleBackToFlowchart}
        />
      )
    }

    return (
      <motion.div
        key={activeComponent}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="h-full overflow-auto"
      >
        <div className="p-8">
          <button
            onClick={handleBackToFlowchart}
            className="mb-6 text-gray-400 hover:text-white transition-colors flex items-center space-x-2"
          >
            <span>←</span>
            <span>Back to Workflow</span>
          </button>
          <div className="bg-gray-950 border border-gray-800 rounded-xl p-6">
            {activeComponent === 'ai-visibility' && (
              <AISearchVisibility projectId={projectId} selectedAnalysis={selectedHistory} />
            )}
            {activeComponent === 'nap' && (
              <NAPChecker projectId={projectId} selectedAnalysis={selectedHistory} />
            )}
            {activeComponent === 'keywords' && (
              <KeywordResearch projectId={projectId} selectedAnalysis={selectedHistory} />
            )}
            {activeComponent === 'gbp' && (
              <GBPOptimizer projectId={projectId} selectedAnalysis={selectedHistory} />
            )}
            {activeComponent === 'citations' && (
              <CitationAnalyzer projectId={projectId} selectedAnalysis={selectedHistory} />
            )}
            {activeComponent === 'reviews' && (
              <ReviewManager projectId={projectId} selectedAnalysis={selectedHistory} />
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="text-primary-green font-mono">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated && !isGuestMode) {
    return null
  }

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">

      {/* Main Layout: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        {isSidebarOpen && (
          <Sidebar
            activeComponent={activeComponent}
            onComponentClick={handleComponentClick}
            user={user}
            userProfile={userProfile}
            onLogout={isAuthenticated ? handleLogout : undefined}
            projectId={projectId}
            onProjectChange={(nextId: string) => {
              setProjectId(nextId)
              try {
                if (nextId) localStorage.setItem('localSeoProjectId', nextId)
              } catch {
                // ignore
              }
            }}
            onHistorySelect={(analysis: LocalSEOAnalysis) => {
              setSelectedHistory(analysis)
              // also jump to the relevant tool, Sidebar already does this on click
            }}
          />
        )}
        <main className="flex-1 overflow-hidden bg-black relative">
          {!isSidebarOpen && (
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="absolute top-4 left-4 z-10 bg-gray-950 border border-gray-800 text-gray-200 hover:text-white hover:bg-gray-900/60 rounded-lg px-3 py-2 text-sm transition-colors"
            >
              Open sidebar
            </button>
          )}
          {renderComponentContent()}
        </main>
      </div>
    </div>
  )
}
