import Mixpanel from 'mixpanel'

let mixpanelInstance: Mixpanel.Mixpanel | null = null

// Initialize Mixpanel server instance
export const initMixpanelServer = (): Mixpanel.Mixpanel | null => {
  const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN

  if (!token) {
    console.warn('Mixpanel token not found. Server-side analytics will be disabled.')
    return null
  }

  if (!mixpanelInstance) {
    mixpanelInstance = Mixpanel.init(token, {
      debug: process.env.NODE_ENV === 'development',
    })
    
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Mixpanel server initialized with token:', token.substring(0, 8) + '...')
    }
  }

  return mixpanelInstance
}

// Track an event from server-side
export const trackServerEvent = (
  eventName: string,
  properties?: Record<string, any>,
  userId?: string
) => {
  try {
    const mixpanel = initMixpanelServer()
    if (!mixpanel) {
      console.warn('Mixpanel not initialized, skipping event:', eventName)
      return
    }

    const eventProperties = {
      ...properties,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    }

    // Mixpanel Node.js SDK sends events automatically and asynchronously
    // No flush() method needed - events are sent immediately
    if (userId) {
      mixpanel.track(
        eventName,
        {
          distinct_id: userId,
          ...eventProperties,
        },
        (err) => {
          if (err) {
            console.error(`❌ Mixpanel event "${eventName}" failed:`, err)
          } else if (process.env.NODE_ENV === 'development') {
            console.log(`✅ Mixpanel event "${eventName}" sent successfully`)
          }
        }
      )
    } else {
      mixpanel.track(
        eventName,
        eventProperties,
        (err) => {
          if (err) {
            console.error(`❌ Mixpanel event "${eventName}" failed:`, err)
          } else if (process.env.NODE_ENV === 'development') {
            console.log(`✅ Mixpanel event "${eventName}" sent successfully`)
          }
        }
      )
    }
  } catch (error) {
    console.error('Mixpanel server track error:', error)
  }
}

// Track API call
export const trackAPICall = (
  endpoint: string,
  method: string,
  success: boolean,
  duration?: number,
  userId?: string,
  error?: string
) => {
  trackServerEvent(
    'API Call',
    {
      endpoint,
      method,
      success,
      duration,
      error: error || undefined,
    },
    userId
  )

  if (!success && error) {
    trackServerEvent(
      'API Error',
      {
        endpoint,
        method,
        error,
        duration,
      },
      userId
    )
  }
}

// Identify user from server-side
export const identifyServerUser = (userId: string, properties?: Record<string, any>) => {
  try {
    const mixpanel = initMixpanelServer()
    if (!mixpanel) return

    if (properties) {
      mixpanel.people.set(userId, properties)
    }
  } catch (error) {
    console.error('Mixpanel server identify error:', error)
  }
}
