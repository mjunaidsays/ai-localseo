import { createClient } from '@/utils/supabase/server'
import { LocalSEOProject, LocalSEOAnalysis } from '@/lib/types/local-seo'

/**
 * Create a new local SEO project
 */
export async function createLocalSEOProject(
  userId: string,
  data: {
    business_name: string
    business_address?: string
    business_phone?: string
    business_website?: string
    business_category?: string
    location_city?: string
    location_state?: string
    location_country?: string
    nap_data?: any
  }
): Promise<LocalSEOProject | null> {
  try {
    const supabase = createClient()
    
    const { data: project, error } = await supabase
      .from('local_seo_projects')
      .insert({
        user_id: userId,
        ...data,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating local SEO project:', error)
      return null
    }

    return project as LocalSEOProject
  } catch (error) {
    console.error('Error in createLocalSEOProject:', error)
    return null
  }
}

/**
 * Get a local SEO project by ID
 */
export async function getLocalSEOProject(
  projectId: string
): Promise<LocalSEOProject | null> {
  try {
    const supabase = createClient()
    
    const { data: project, error } = await supabase
      .from('local_seo_projects')
      .select('*')
      .eq('id', projectId)
      .single()

    if (error) {
      console.error('Error fetching local SEO project:', error)
      return null
    }

    return project as LocalSEOProject
  } catch (error) {
    console.error('Error in getLocalSEOProject:', error)
    return null
  }
}

/**
 * Get all local SEO projects for a user
 */
export async function getUserLocalSEOProjects(
  userId: string
): Promise<LocalSEOProject[]> {
  try {
    const supabase = createClient()
    
    const { data: projects, error } = await supabase
      .from('local_seo_projects')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching user local SEO projects:', error)
      return []
    }

    return (projects || []) as LocalSEOProject[]
  } catch (error) {
    console.error('Error in getUserLocalSEOProjects:', error)
    return []
  }
}

/**
 * Update a local SEO project
 */
export async function updateLocalSEOProject(
  projectId: string,
  updates: {
    business_name?: string
    business_address?: string
    business_phone?: string
    business_website?: string
    business_category?: string
    location_city?: string
    location_state?: string
    location_country?: string
    nap_data?: any
    analysis_results?: any
  }
): Promise<LocalSEOProject | null> {
  try {
    const supabase = createClient()
    
    const { data: project, error } = await supabase
      .from('local_seo_projects')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId)
      .select()
      .single()

    if (error) {
      console.error('Error updating local SEO project:', error)
      return null
    }

    return project as LocalSEOProject
  } catch (error) {
    console.error('Error in updateLocalSEOProject:', error)
    return null
  }
}

/**
 * Save analysis results
 */
export async function saveAnalysisResults(
  projectId: string,
  analysisType: 'nap_check' | 'keyword_research' | 'gbp_optimization' | 'citations' | 'reviews' | 'audit',
  inputData: Record<string, any>,
  results: Record<string, any>
): Promise<LocalSEOAnalysis | null> {
  try {
    const supabase = createClient()
    
    const { data: analysis, error } = await supabase
      .from('local_seo_analyses')
      .insert({
        project_id: projectId,
        analysis_type: analysisType,
        input_data: inputData,
        results: results,
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving analysis results:', error)
      return null
    }

    return analysis as LocalSEOAnalysis
  } catch (error) {
    console.error('Error in saveAnalysisResults:', error)
    return null
  }
}

/**
 * Get analysis history for a project
 */
export async function getAnalysisHistory(
  projectId: string
): Promise<LocalSEOAnalysis[]> {
  try {
    const supabase = createClient()
    
    const { data: analyses, error } = await supabase
      .from('local_seo_analyses')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching analysis history:', error)
      return []
    }

    return (analyses || []) as LocalSEOAnalysis[]
  } catch (error) {
    console.error('Error in getAnalysisHistory:', error)
    return []
  }
}
