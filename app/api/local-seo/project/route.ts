import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import {
  createLocalSEOProject,
  getLocalSEOProject,
  updateLocalSEOProject,
  getUserLocalSEOProjects,
} from '@/utils/database/local-seo'
import { trackAPICall, trackServerEvent } from '@/utils/mixpanel/server'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  let userId: string | undefined
  
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/project', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { business_name, ...otherData } = body

    if (!business_name) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/project', 'POST', false, duration, userId, 'Business name required')
      return NextResponse.json(
        { error: 'Business name is required' },
        { status: 400 }
      )
    }

    const project = await createLocalSEOProject(user.id, {
      business_name,
      ...otherData,
    })

    if (!project) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/project', 'POST', false, duration, userId, 'Failed to create project')
      return NextResponse.json(
        { error: 'Failed to create project' },
        { status: 500 }
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/project', 'POST', true, duration, userId)
    trackServerEvent('Project Created', {
      projectId: project.id,
      businessName: business_name,
    }, userId)

    return NextResponse.json({ success: true, project })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const startTime = Date.now()
  let userId: string | undefined
  
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/project', 'GET', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('id')

    if (projectId) {
      // Get single project
      const project = await getLocalSEOProject(projectId)
      if (!project) {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 })
      }
      return NextResponse.json({ success: true, project })
    } else {
      // Get all user projects
      const projects = await getUserLocalSEOProjects(user.id)
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/project', 'GET', true, duration, userId)
      return NextResponse.json({ success: true, projects })
    }
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/project', 'GET', false, duration, userId, errorMessage)
    console.error('Error fetching projects:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const startTime = Date.now()
  let userId: string | undefined
  
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/project', 'PUT', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      )
    }

    const project = await updateLocalSEOProject(id, updates)

    if (!project) {
      return NextResponse.json(
        { error: 'Failed to update project' },
        { status: 500 }
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/project', 'PUT', true, duration, userId)
    trackServerEvent('Project Updated', {
      projectId: id,
    }, userId)

    return NextResponse.json({ success: true, project })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/project', 'PUT', false, duration, userId, errorMessage)
    console.error('Error updating project:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
