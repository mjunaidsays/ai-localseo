/**
 * LocalSEO TypeScript Types
 */

export interface NAPData {
  source: string // e.g., 'website', 'google', 'yelp', 'facebook'
  name: string
  address: string
  phone: string
}

export interface NAPConsistencyReport {
  isConsistent: boolean
  discrepancies: Array<{
    field: 'name' | 'address' | 'phone'
    sources: string[]
    variations: string[]
  }>
  standardizedNAP: {
    name: string
    address: string
    phone: string
  }
  recommendations: string[]
  consistencyScore: number // 0-100
}

export interface BusinessInfo {
  name: string
  category: string
  description?: string
  address: string
  city: string
  state: string
  zipCode?: string
  country?: string
  phone: string
  website?: string
  services?: string[]
  hours?: string
}

export interface LocalKeyword {
  keyword: string
  searchIntent: 'informational' | 'navigational' | 'transactional'
  difficulty: 'low' | 'medium' | 'high'
  estimatedVolume: string // e.g., '100-500/month'
  usage: string[] // Suggested usage contexts
}

export interface KeywordResearchResult {
  keywords: LocalKeyword[]
  primaryKeywords: string[]
  longTailKeywords: string[]
  nearMeKeywords: string[]
  recommendations: string[]
}

export interface GBPContent {
  description: string
  shortDescription?: string
  posts: Array<{
    title: string
    content: string
    callToAction?: string
  }>
  qa: Array<{
    question: string
    answer: string
  }>
  categories: string[]
  attributes?: string[]
}

export interface CitationOpportunity {
  platform: string
  priority: 'high' | 'medium' | 'low'
  reason: string
  url?: string
  submissionNotes?: string
}

export interface CitationAnalysis {
  existingCitations: number
  opportunities: CitationOpportunity[]
  issues: Array<{
    type: 'inconsistency' | 'missing' | 'incomplete'
    platform: string
    description: string
  }>
  recommendations: string[]
  citationScore: number // 0-100
}

export interface Review {
  id?: string
  rating: number // 1-5
  text: string
  author?: string
  date?: string
  platform?: string
}

export interface ReviewResponse {
  reviewId?: string
  originalReview: Review
  suggestedResponse: string
  tone: 'professional' | 'friendly' | 'apologetic' | 'grateful'
  keyPoints: string[]
}

export interface LocalSEOAuditResult {
  overallScore: number // 0-100
  categories: {
    napConsistency: {
      score: number
      issues: string[]
      recommendations: string[]
    }
    googleBusinessProfile: {
      score: number
      issues: string[]
      recommendations: string[]
    }
    citations: {
      score: number
      issues: string[]
      recommendations: string[]
    }
    localKeywords: {
      score: number
      issues: string[]
      recommendations: string[]
    }
    reviews: {
      score: number
      issues: string[]
      recommendations: string[]
    }
    website: {
      score: number
      issues: string[]
      recommendations: string[]
    }
  }
  priorityActions: Array<{
    action: string
    priority: 'high' | 'medium' | 'low'
    impact: string
  }>
  summary: string
}

export interface LocalSEOProject {
  id: string
  user_id: string
  business_name: string
  business_address?: string | null
  business_phone?: string | null
  business_website?: string | null
  business_category?: string | null
  location_city?: string | null
  location_state?: string | null
  location_country?: string | null
  nap_data?: NAPData[] | null | any // JSONB from database can be any JSON structure
  analysis_results?: {
    napCheck?: NAPConsistencyReport
    keywords?: KeywordResearchResult
    gbpContent?: GBPContent
    citations?: CitationAnalysis
    audit?: LocalSEOAuditResult
  } | null | any // JSONB from database
  created_at: string
  updated_at: string
}

export interface LocalSEOAnalysis {
  id: string
  project_id: string
  analysis_type: 'nap_check' | 'keyword_research' | 'gbp_optimization' | 'citations' | 'reviews' | 'audit'
  input_data: Record<string, any> | null | any // JSONB from database
  results: Record<string, any> | null | any // JSONB from database
  created_at: string
}

export interface AISearchVisibilityResult {
  businessName: string
  businessType: string
  city: string
  queries: Array<{
    query: string
    aiProvider: 'chatgpt' // For now, only ChatGPT
    response: string
    mentioned: boolean
    confidence: 'high' | 'medium' | 'low' | 'none' // How clearly the business was mentioned
  }>
  visibilityScore: number // 0-100, percentage of queries where business was mentioned
  totalQueries: number
  mentionedCount: number
  recommendations: string[]
}
