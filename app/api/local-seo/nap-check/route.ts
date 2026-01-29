import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { analyzeNAPConsistency } from '@/utils/openai/local-seo'
import { NAPData } from '@/lib/types/local-seo'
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
    if (user && projectId) {
      await saveAnalysisResults(
        projectId,
        'nap_check',
        { napData: validNapData },
        report
      )
    }

    return NextResponse.json({
      success: true,
      report,
    })
  } catch (error) {
    console.error('Error in NAP check:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
