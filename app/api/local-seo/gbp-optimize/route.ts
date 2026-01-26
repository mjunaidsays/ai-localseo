import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { optimizeGoogleBusinessProfile } from '@/utils/openai/local-seo'
import { BusinessInfo } from '@/lib/types/local-seo'
import { saveAnalysisResults } from '@/utils/database/local-seo'
import { trackAPICall, trackServerEvent } from '@/utils/mixpanel/server'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  let userId: string | undefined
  
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (!user) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/gbp-optimize', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { businessInfo, projectId } = body

    if (!businessInfo) {
      return NextResponse.json(
        { error: 'Business information is required' },
        { status: 400 }
      )
    }

    // Validate required fields
    if (!businessInfo.name || !businessInfo.category || !businessInfo.address) {
      return NextResponse.json(
        { error: 'Business name, category, and address are required' },
        { status: 400 }
      )
    }

    const validBusinessInfo: BusinessInfo = {
      name: businessInfo.name,
      category: businessInfo.category,
      description: businessInfo.description,
      address: businessInfo.address,
      city: businessInfo.city || '',
      state: businessInfo.state || '',
      zipCode: businessInfo.zipCode,
      country: businessInfo.country || 'US',
      phone: businessInfo.phone || '',
      website: businessInfo.website,
      services: businessInfo.services,
      hours: businessInfo.hours,
    }

    // Generate optimized GBP content
    const gbpContent = await optimizeGoogleBusinessProfile(validBusinessInfo)

    // Save analysis results if projectId is provided
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'gbp_optimization',
        { businessInfo: validBusinessInfo },
        gbpContent
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/gbp-optimize', 'POST', true, duration, userId)
    trackServerEvent('GBP Optimization Completed', {
      projectId,
      businessName: validBusinessInfo.name,
      category: validBusinessInfo.category,
    }, userId)

    return NextResponse.json({
      success: true,
      gbpContent,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/gbp-optimize', 'POST', false, duration, userId, errorMessage)
    console.error('Error in GBP optimization:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
