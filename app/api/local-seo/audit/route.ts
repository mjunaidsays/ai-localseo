import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { performLocalSEOAudit } from '@/utils/openai/local-seo'
import { BusinessInfo, NAPData, Review } from '@/lib/types/local-seo'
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
    if (user && projectId) {
      await saveAnalysisResults(
        projectId,
        'audit',
        auditData,
        auditResult
      )
    }

    return NextResponse.json({
      success: true,
      audit: auditResult,
    })
  } catch (error) {
    console.error('Error in local SEO audit:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
