import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { getAnalysisHistory } from '@/utils/database/local-seo'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    const analysisType = searchParams.get('analysis_type')

    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required' }, { status: 400 })
    }

    const history = await getAnalysisHistory(projectId)
    const filtered = analysisType
      ? history.filter((h) => h.analysis_type === analysisType)
      : history

    return NextResponse.json({ success: true, history: filtered })
  } catch (error) {
    console.error('Error fetching analysis history:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

