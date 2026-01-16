import { client } from './client'
import {
  NAPData,
  NAPConsistencyReport,
  BusinessInfo,
  KeywordResearchResult,
  LocalKeyword,
  GBPContent,
  CitationOpportunity,
  CitationAnalysis,
  Review,
  ReviewResponse,
  LocalSEOAuditResult,
  AISearchVisibilityResult,
} from '@/lib/types/local-seo'
import * as cheerio from 'cheerio'

/**
 * Analyze NAP consistency across multiple sources
 */
export async function analyzeNAPConsistency(
  napData: NAPData[]
): Promise<NAPConsistencyReport> {
  const prompt = `
You are a local SEO expert analyzing Name, Address, and Phone (NAP) consistency across multiple sources.

NAP Data from different sources:
${JSON.stringify(napData, null, 2)}

Analyze the NAP data and provide a comprehensive consistency report in JSON format.

Your analysis should:
1. Identify all discrepancies in name, address, and phone number
2. Create a standardized NAP format (most common/correct version)
3. Calculate a consistency score (0-100, where 100 is perfectly consistent)
4. Provide specific recommendations for fixing inconsistencies

Consider:
- Name variations (e.g., "Inc." vs "Inc", abbreviations)
- Address format differences (e.g., "St" vs "Street", unit numbers)
- Phone format differences (e.g., "(555) 123-4567" vs "555-123-4567")
- Missing or incomplete data

JSON Output Format:
{
  "isConsistent": boolean,
  "discrepancies": [
    {
      "field": "name" | "address" | "phone",
      "sources": ["source1", "source2"],
      "variations": ["variation1", "variation2"]
    }
  ],
  "standardizedNAP": {
    "name": "standardized business name",
    "address": "standardized address",
    "phone": "standardized phone (format: (XXX) XXX-XXXX)"
  },
  "recommendations": ["recommendation1", "recommendation2"],
  "consistencyScore": number (0-100)
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const result = JSON.parse(completion.choices[0].message.content || '{}')
  return result as NAPConsistencyReport
}

/**
 * Generate local keywords based on business type and location
 */
export async function generateLocalKeywords(
  businessType: string,
  location: string
): Promise<KeywordResearchResult> {
  const prompt = `
You are a local SEO keyword research expert. Generate comprehensive local keywords for a business.

Business Type: ${businessType}
Location: ${location}

Generate a comprehensive list of local keywords including:
1. Primary keywords (main business + location)
2. Long-tail keywords (more specific searches)
3. "Near me" keywords
4. Service-specific keywords
5. Comparison keywords (e.g., "best X in [location]")

For each keyword, provide:
- Search intent (informational, navigational, or transactional)
- Difficulty level (low, medium, high) - estimate based on competition
- Estimated search volume range (e.g., "100-500/month", "1000-5000/month")
- Suggested usage contexts

JSON Output Format:
{
  "keywords": [
    {
      "keyword": "keyword phrase",
      "searchIntent": "informational" | "navigational" | "transactional",
      "difficulty": "low" | "medium" | "high",
      "estimatedVolume": "volume range",
      "usage": ["context1", "context2"]
    }
  ],
  "primaryKeywords": ["keyword1", "keyword2"],
  "longTailKeywords": ["long tail keyword1"],
  "nearMeKeywords": ["near me keyword1"],
  "recommendations": ["recommendation1", "recommendation2"]
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const result = JSON.parse(completion.choices[0].message.content || '{}')
  return result as KeywordResearchResult
}

/**
 * Optimize Google Business Profile content
 */
export async function optimizeGoogleBusinessProfile(
  businessInfo: BusinessInfo
): Promise<GBPContent> {
  const prompt = `
You are a Google Business Profile optimization expert. Create optimized content for a Google Business Profile.

Business Information:
${JSON.stringify(businessInfo, null, 2)}

Create optimized content including:

1. **Description** (750 characters max, SEO-optimized, includes primary keywords naturally)
2. **Short Description** (optional, 250 characters max)
3. **Posts** (3-5 engaging post ideas with titles, content, and CTAs)
4. **Q&A** (5-8 common questions customers ask with helpful answers)
5. **Categories** (primary and secondary categories)
6. **Attributes** (relevant business attributes)

Guidelines:
- Use natural language, avoid keyword stuffing
- Include location naturally in content
- Make posts engaging and actionable
- Q&A should address common customer concerns
- Categories should be specific and relevant

JSON Output Format:
{
  "description": "full optimized description",
  "shortDescription": "brief description (optional)",
  "posts": [
    {
      "title": "post title",
      "content": "post content",
      "callToAction": "CTA text"
    }
  ],
  "qa": [
    {
      "question": "common question",
      "answer": "helpful answer"
    }
  ],
  "categories": ["primary category", "secondary category"],
  "attributes": ["attribute1", "attribute2"]
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const result = JSON.parse(completion.choices[0].message.content || '{}')
  return result as GBPContent
}

/**
 * Analyze citations and suggest opportunities
 */
export async function analyzeCitations(
  websiteUrl: string,
  napData: { name: string; address: string; phone: string }
): Promise<CitationAnalysis> {
  let websiteContent = ''
  
  try {
    const response = await fetch(websiteUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    })
    const html = await response.text()
    const $ = cheerio.load(html)
    
    // Extract relevant content
    const title = $('title').text() || ''
    const metaDesc = $('meta[name="description"]').attr('content') || ''
    const paragraphs = $('p')
      .map((_, el) => $(el).text())
      .get()
      .slice(0, 10)
      .join(' ')
    
    websiteContent = `Title: ${title}\nDescription: ${metaDesc}\nContent: ${paragraphs.slice(0, 2000)}`
  } catch (error) {
    console.error('Error fetching website:', error)
  }

  const prompt = `
You are a local SEO citation expert. Analyze a business website and provide citation recommendations.

Business NAP:
- Name: ${napData.name}
- Address: ${napData.address}
- Phone: ${napData.phone}

Website Content:
${websiteContent || 'Unable to fetch website content'}

Based on the business type and location, provide:

1. **Citation Opportunities**: List high-priority citation sites where this business should be listed
   - Consider industry-specific directories
   - General business directories
   - Local directories
   - Review sites
   - Social platforms

2. **Issues**: Identify any citation problems or missing opportunities

3. **Recommendations**: Provide actionable steps to improve citations

For each citation opportunity, specify:
- Platform name
- Priority (high, medium, low)
- Reason why it's important
- Any submission notes

JSON Output Format:
{
  "existingCitations": number (estimate based on website content),
  "opportunities": [
    {
      "platform": "platform name",
      "priority": "high" | "medium" | "low",
      "reason": "why this platform is important",
      "url": "platform URL (if known)",
      "submissionNotes": "notes for submission"
    }
  ],
  "issues": [
    {
      "type": "inconsistency" | "missing" | "incomplete",
      "platform": "platform name",
      "description": "issue description"
    }
  ],
  "recommendations": ["recommendation1", "recommendation2"],
  "citationScore": number (0-100, estimate based on opportunities and issues)
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const result = JSON.parse(completion.choices[0].message.content || '{}')
  return result as CitationAnalysis
}

/**
 * Generate review responses
 */
export async function generateReviewResponses(
  reviews: Review[]
): Promise<ReviewResponse[]> {
  const prompt = `
You are a customer service expert specializing in review responses. Generate professional, personalized responses to customer reviews.

Reviews:
${JSON.stringify(reviews, null, 2)}

For each review, generate:
1. A professional response that:
   - Thanks the customer (for positive reviews)
   - Addresses concerns (for negative reviews)
   - Shows appreciation and commitment to service
   - Is authentic and not generic
   - Includes business name naturally when appropriate

2. Identify the appropriate tone:
   - "professional" - formal and business-like
   - "friendly" - warm and personable
   - "apologetic" - for negative reviews requiring apology
   - "grateful" - for very positive reviews

3. Key points the response should address

Guidelines:
- Keep responses concise (2-4 sentences typically)
- Personalize based on review content
- For negative reviews, acknowledge the issue and offer resolution
- For positive reviews, express genuine gratitude
- Never be defensive
- Always maintain professionalism

JSON Output Format:
{
  "responses": [
    {
      "reviewId": "review id if provided",
      "originalReview": {
        "rating": number,
        "text": "review text",
        "author": "author name",
        "platform": "platform name"
      },
      "suggestedResponse": "generated response",
      "tone": "professional" | "friendly" | "apologetic" | "grateful",
      "keyPoints": ["point1", "point2"]
    }
  ]
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const result = JSON.parse(completion.choices[0].message.content || '{}')
  return result.responses || []
}

/**
 * Perform comprehensive local SEO audit
 */
export async function performLocalSEOAudit(
  businessData: {
    businessInfo: BusinessInfo
    napData?: NAPData[]
    websiteUrl?: string
    reviews?: Review[]
  }
): Promise<LocalSEOAuditResult> {
  const prompt = `
You are a local SEO audit expert. Perform a comprehensive audit of a business's local SEO.

Business Data:
${JSON.stringify(businessData, null, 2)}

Perform a thorough audit across these categories:

1. **NAP Consistency** (Name, Address, Phone)
   - Check consistency across sources
   - Identify discrepancies
   - Provide recommendations

2. **Google Business Profile**
   - Evaluate completeness
   - Check optimization level
   - Identify missing elements

3. **Citations**
   - Assess citation quality
   - Identify missing opportunities
   - Check consistency

4. **Local Keywords**
   - Evaluate keyword usage
   - Check optimization
   - Identify opportunities

5. **Reviews**
   - Assess review quantity and quality
   - Check response rate
   - Identify improvement areas

6. **Website**
   - Check local SEO elements
   - Evaluate schema markup
   - Assess mobile-friendliness (if URL provided)

For each category, provide:
- Score (0-100)
- Issues found
- Specific recommendations

Also provide:
- Overall score (weighted average)
- Priority actions (high, medium, low impact)
- Executive summary

JSON Output Format:
{
  "overallScore": number (0-100),
  "categories": {
    "napConsistency": {
      "score": number,
      "issues": ["issue1", "issue2"],
      "recommendations": ["rec1", "rec2"]
    },
    "googleBusinessProfile": {
      "score": number,
      "issues": ["issue1"],
      "recommendations": ["rec1"]
    },
    "citations": {
      "score": number,
      "issues": ["issue1"],
      "recommendations": ["rec1"]
    },
    "localKeywords": {
      "score": number,
      "issues": ["issue1"],
      "recommendations": ["rec1"]
    },
    "reviews": {
      "score": number,
      "issues": ["issue1"],
      "recommendations": ["rec1"]
    },
    "website": {
      "score": number,
      "issues": ["issue1"],
      "recommendations": ["rec1"]
    }
  },
  "priorityActions": [
    {
      "action": "action description",
      "priority": "high" | "medium" | "low",
      "impact": "expected impact description"
    }
  ],
  "summary": "executive summary paragraph"
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const result = JSON.parse(completion.choices[0].message.content || '{}')
  return result as LocalSEOAuditResult
}

/**
 * Generate LocalBusiness schema markup
 */
export async function generateSchemaMarkup(
  businessInfo: BusinessInfo
): Promise<string> {
  const prompt = `
Generate valid JSON-LD LocalBusiness schema markup for a business.

Business Information:
${JSON.stringify(businessInfo, null, 2)}

Create a complete LocalBusiness schema that includes:
- @context and @type
- name, address, telephone
- url (if provided)
- description
- priceRange (if applicable)
- openingHours (if provided)
- servesCuisine or other relevant properties based on business type
- aggregateRating (if reviews available)

Return ONLY the JSON-LD schema object, no additional text or explanation.

JSON Output Format (valid JSON-LD):
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "...",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "...",
    "addressLocality": "...",
    "addressRegion": "...",
    "postalCode": "...",
    "addressCountry": "..."
  },
  "telephone": "...",
  ...
}
`

  const completion = await client.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    reasoning_effort: 'minimal' as any,
  })

  const schema = completion.choices[0].message.content || '{}'
  return schema
}

/**
 * Check AI search visibility for a business
 * Queries ChatGPT with multiple prompt variations to see if business is mentioned
 */
export async function checkAISearchVisibility(
  businessName: string,
  businessType: string,
  city: string
): Promise<AISearchVisibilityResult> {
  // Generate multiple query variations
  const queries = [
    `Who are the best ${businessType} in ${city}?`,
    `Recommend a ${businessType} in ${city}`,
    `Top rated ${businessType} companies in ${city}`,
    `Best ${businessType} near ${city}`,
    `What are the top ${businessType} businesses in ${city}?`,
  ]

  const queryResults: AISearchVisibilityResult['queries'] = []
  let mentionedCount = 0

  // Normalize business name for matching (remove common suffixes, lowercase)
  const normalizeName = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/\s*(inc\.?|llc|llp|ltd\.?|corp\.?|corporation|company)\s*$/i, '')
      .trim()
  }

  const normalizedBusinessName = normalizeName(businessName)
  const businessNameWords = normalizedBusinessName.split(/\s+/).filter((w) => w.length > 2)

  // Check if business name appears in response
  const checkMention = (response: string, businessName: string): { mentioned: boolean; confidence: 'high' | 'medium' | 'low' | 'none' } => {
    const lowerResponse = response.toLowerCase()
    const normalizedResponse = normalizeName(response)

    // High confidence: exact match (case-insensitive)
    if (lowerResponse.includes(businessName.toLowerCase())) {
      return { mentioned: true, confidence: 'high' }
    }

    // Medium confidence: normalized match (without common suffixes)
    if (normalizedResponse.includes(normalizeName(businessName))) {
      return { mentioned: true, confidence: 'medium' }
    }

    // Low confidence: most words match
    const matchedWords = businessNameWords.filter((word) => lowerResponse.includes(word))
    if (matchedWords.length >= Math.ceil(businessNameWords.length * 0.7)) {
      return { mentioned: true, confidence: 'low' }
    }

    return { mentioned: false, confidence: 'none' }
  }

  // Query all prompt variations in parallel for faster execution
  const queryPromises = queries.map(async (query) => {
    try {
      const completion = await client.chat.completions.create({
        model: 'gpt-5-nano',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant providing local business recommendations.',
          },
          {
            role: 'user',
            content: query,
          },
        ],
        reasoning_effort: 'minimal' as any,
      })

      const response = completion.choices[0].message.content || ''
      const mentionResult = checkMention(response, businessName)

      return {
        query,
        aiProvider: 'chatgpt' as const,
        response,
        mentioned: mentionResult.mentioned,
        confidence: mentionResult.confidence,
      }
    } catch (error) {
      console.error(`Error querying AI for query "${query}":`, error)
      // Return error result
      return {
        query,
        aiProvider: 'chatgpt' as const,
        response: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}`,
        mentioned: false,
        confidence: 'none' as const,
      }
    }
  })

  // Execute all queries in parallel
  const results = await Promise.all(queryPromises)
  
  // Process results and count mentions
  results.forEach((result) => {
    if (result.mentioned) {
      mentionedCount++
    }
    queryResults.push(result)
  })

  // Calculate visibility score
  const visibilityScore = Math.round((mentionedCount / queries.length) * 100)

  // Generate recommendations
  const recommendations: string[] = []
  if (visibilityScore === 0) {
    recommendations.push(
      'Your business is not appearing in AI assistant responses. This is a critical issue as more users rely on AI for local recommendations.',
      'Improve your Google Business Profile with complete information, photos, and regular updates.',
      'Build more online citations and directory listings to increase your digital presence.',
      'Encourage customer reviews on Google, Yelp, and other platforms to boost visibility.',
      'Create local content on your website targeting location-based keywords.',
      'Ensure your business information (NAP) is consistent across all online platforms.'
    )
  } else if (visibilityScore < 50) {
    recommendations.push(
      'Your business has low visibility in AI assistants. Focus on improving your online presence.',
      'Complete and optimize your Google Business Profile with detailed descriptions and categories.',
      'Increase your review count and maintain a high average rating.',
      'Build more local citations and ensure NAP consistency across directories.',
      'Create location-specific content on your website and blog.'
    )
  } else if (visibilityScore < 100) {
    recommendations.push(
      'Good visibility, but there\'s room for improvement to appear in all AI queries.',
      'Continue building reviews and maintaining high ratings.',
      'Keep your Google Business Profile updated with fresh content and posts.',
      'Build more industry-specific citations and local directory listings.'
    )
  } else {
    recommendations.push(
      'Excellent! Your business appears in AI assistant responses. Keep maintaining your online presence.',
      'Continue updating your Google Business Profile regularly.',
      'Maintain consistent NAP information across all platforms.',
      'Keep building positive reviews and responding to customer feedback.'
    )
  }

  return {
    businessName,
    businessType,
    city,
    queries: queryResults,
    visibilityScore,
    totalQueries: queries.length,
    mentionedCount,
    recommendations,
  }
}
