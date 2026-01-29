import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { optimizeGoogleBusinessProfile } from '@/utils/openai/local-seo'
import { BusinessInfo } from '@/lib/types/local-seo'
import { saveAnalysisResults } from '@/utils/database/local-seo'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const isGuestMode = body?.mode === 'guest'

    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (!user && !isGuestMode) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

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
    if (user && projectId) {
      await saveAnalysisResults(
        projectId,
        'gbp_optimization',
        { businessInfo: validBusinessInfo },
        gbpContent
      )
    }

    return NextResponse.json({
      success: true,
      gbpContent,
    })
  } catch (error) {
    console.error('Error in GBP optimization:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
