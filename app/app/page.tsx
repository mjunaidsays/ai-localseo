'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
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

export default function AppPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [activeComponent, setActiveComponent] = useState<ComponentId | null>(null)
  const [projectId, setProjectId] = useState<string | undefined>(undefined)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      
      const { data: { session } } = await supabase.auth.getSession()
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (user) {
        setUser(user)
        setIsAuthenticated(true)
        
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
        setIsAuthenticated(false)
        router.push('/')
      }
      setIsLoading(false)
    }
    checkAuth()
  }, [router])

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
              <AISearchVisibility projectId={projectId} />
            )}
            {activeComponent === 'nap' && <NAPChecker projectId={projectId} />}
            {activeComponent === 'keywords' && (
              <KeywordResearch projectId={projectId} />
            )}
            {activeComponent === 'gbp' && <GBPOptimizer projectId={projectId} />}
            {activeComponent === 'citations' && (
              <CitationAnalyzer projectId={projectId} />
            )}
            {activeComponent === 'reviews' && <ReviewManager projectId={projectId} />}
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

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">

      {/* Main Layout: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeComponent={activeComponent}
          onComponentClick={handleComponentClick}
          user={user}
          userProfile={userProfile}
          onLogout={handleLogout}
        />
        <main className="flex-1 overflow-hidden bg-black">
          {renderComponentContent()}
        </main>
      </div>
    </div>
  )
}
