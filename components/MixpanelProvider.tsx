'use client'

import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initMixpanel, trackPageView } from '@/lib/mixpanel'

export default function MixpanelProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Initialize Mixpanel on mount
    initMixpanel()
  }, [])

  useEffect(() => {
    // Track page views on route change
    if (pathname) {
      const pageName = pathname
      const queryString = searchParams?.toString()
      const fullPath = queryString ? `${pageName}?${queryString}` : pageName

      trackPageView(fullPath, {
        pathname,
        search: queryString || undefined,
      })
    }
  }, [pathname, searchParams])

  return <>{children}</>
}
