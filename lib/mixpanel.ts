'use client'

import mixpanel from 'mixpanel-browser'

let isInitialized = false

// Initialize Mixpanel
export const initMixpanel = () => {
  const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN

  if (!token) {
    console.warn('Mixpanel token not found. Analytics will be disabled.')
    return
  }

  if (typeof window !== 'undefined' && !isInitialized) {
    try {
      mixpanel.init(token, {
        debug: process.env.NODE_ENV === 'development',
        track_pageview: false, // We'll handle page views manually
        persistence: 'localStorage',
      })
      isInitialized = true
      
      // Expose mixpanel to window for debugging
      if (process.env.NODE_ENV === 'development') {
        ;(window as any).mixpanel = mixpanel
      }
      
      console.log('✅ Mixpanel initialized successfully')
    } catch (error) {
      console.error('Failed to initialize Mixpanel:', error)
    }
  }
}

// Check if Mixpanel is initialized
export const isMixpanelInitialized = (): boolean => {
  if (typeof window === 'undefined') return false
  return isInitialized && !!process.env.NEXT_PUBLIC_MIXPANEL_TOKEN
}

// Identify a user
export const identifyUser = (userId: string, properties?: Record<string, any>) => {
  if (typeof window === 'undefined' || !isMixpanelInitialized()) return

  try {
    mixpanel.identify(userId)
    if (properties) {
      mixpanel.people.set(properties)
    }
  } catch (error) {
    console.error('Mixpanel identify error:', error)
  }
}

// Track an event
export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  if (typeof window === 'undefined' || !isMixpanelInitialized()) return

  try {
    mixpanel.track(eventName, {
      ...properties,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Mixpanel track error:', error)
  }
}

// Track page view
export const trackPageView = (pageName: string, properties?: Record<string, any>) => {
  if (typeof window === 'undefined' || !isMixpanelInitialized()) return

  try {
    mixpanel.track('Page Viewed', {
      page: pageName,
      ...properties,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Mixpanel page view error:', error)
  }
}

// Set user properties
export const setUserProperties = (properties: Record<string, any>) => {
  if (typeof window === 'undefined' || !isMixpanelInitialized()) return

  try {
    mixpanel.people.set(properties)
  } catch (error) {
    console.error('Mixpanel set user properties error:', error)
  }
}

// Reset user (on logout)
export const resetUser = () => {
  if (typeof window === 'undefined' || !isMixpanelInitialized()) return

  try {
    mixpanel.reset()
    isInitialized = false // Reset initialization flag
  } catch (error) {
    console.error('Mixpanel reset error:', error)
  }
}

// Track time for an event (useful for measuring time to value)
export const timeEvent = (eventName: string) => {
  if (typeof window === 'undefined' || !isMixpanelInitialized()) return

  try {
    mixpanel.time_event(eventName)
  } catch (error) {
    console.error('Mixpanel time event error:', error)
  }
}
