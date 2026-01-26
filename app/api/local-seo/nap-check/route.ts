import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { analyzeNAPConsistency } from '@/utils/openai/local-seo'
import { NAPData } from '@/lib/types/local-seo'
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
      trackAPICall('/api/local-seo/nap-check', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { napData, projectId } = body

    if (!napData || !Array.isArray(napData) || napData.length === 0) {
      return NextResponse.json(
        { error: 'NAP data is required and must be an array' },
        { status: 400 }
      )
    }

    // Validate NAP data structure
    const validNapData: NAPData[] = napData.map((item: any) => ({
      source: item.source || 'unknown',
      name: item.name || '',
      address: item.address || '',
      phone: item.phone || '',
    }))

    // Perform NAP consistency analysis
    const report = await analyzeNAPConsistency(validNapData)

    // Save analysis results if projectId is provided
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'nap_check',
        { napData: validNapData },
        report
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/nap-check', 'POST', true, duration, userId)
    trackServerEvent('NAP Check Completed', {
      projectId,
      napDataCount: validNapData.length,
    }, userId)

    return NextResponse.json({
      success: true,
      report,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/nap-check', 'POST', false, duration, userId, errorMessage)
    console.error('Error in NAP check:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
