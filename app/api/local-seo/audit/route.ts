import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { performLocalSEOAudit } from '@/utils/openai/local-seo'
import { BusinessInfo, NAPData, Review } from '@/lib/types/local-seo'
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
      trackAPICall('/api/local-seo/audit', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { businessData, projectId } = body

    if (!businessData || !businessData.businessInfo) {
      return NextResponse.json(
        { error: 'Business data with businessInfo is required' },
        { status: 400 }
      )
    }

    // Validate and structure business data
    const auditData = {
      businessInfo: businessData.businessInfo as BusinessInfo,
      napData: businessData.napData as NAPData[] | undefined,
      websiteUrl: businessData.websiteUrl as string | undefined,
      reviews: businessData.reviews as Review[] | undefined,
    }

    // Perform comprehensive audit
    const auditResult = await performLocalSEOAudit(auditData)

    // Save analysis results if projectId is provided
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'audit',
        auditData,
        auditResult
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/audit', 'POST', true, duration, userId)
    trackServerEvent('Local SEO Audit Completed', {
      projectId,
      businessName: auditData.businessInfo.name,
      hasNAPData: !!auditData.napData,
      hasReviews: !!auditData.reviews,
    }, userId)

    return NextResponse.json({
      success: true,
      audit: auditResult,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/audit', 'POST', false, duration, userId, errorMessage)
    console.error('Error in local SEO audit:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
