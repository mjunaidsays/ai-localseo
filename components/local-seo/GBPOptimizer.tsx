'use client'

import { useEffect, useState } from 'react'
import { GBPContent, BusinessInfo, LocalSEOAnalysis } from '@/lib/types/local-seo'
import ButtonSeobot from '../ui/ButtonSeobot'

interface GBPOptimizerProps {
  projectId?: string
  selectedAnalysis?: LocalSEOAnalysis | null
}

export default function GBPOptimizer({ projectId, selectedAnalysis }: GBPOptimizerProps) {
  const [businessInfo, setBusinessInfo] = useState<Partial<BusinessInfo>>({
    name: '',
    category: '',
    description: '',
    address: '',
    city: '',
    state: '',
    phone: '',
    website: '',
    services: [],
  })
  const [loading, setLoading] = useState(false)
  const [gbpContent, setGbpContent] = useState<GBPContent | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isGuestMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'guest'

  useEffect(() => {
    if (!selectedAnalysis) return
    if (selectedAnalysis.analysis_type !== 'gbp_optimization') return
    if (selectedAnalysis.input_data?.businessInfo) {
      setBusinessInfo(selectedAnalysis.input_data.businessInfo as Partial<BusinessInfo>)
    }
    setGbpContent((selectedAnalysis.results as GBPContent) || null)
    setError(null)
  }, [selectedAnalysis])

  const updateField = (field: keyof BusinessInfo, value: any) => {
    setBusinessInfo({ ...businessInfo, [field]: value })
  }

  const handleOptimize = async () => {
    if (!businessInfo.name || !businessInfo.category || !businessInfo.address) {
      setError('Please fill in at least name, category, and address')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/local-seo/gbp-optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessInfo,
          projectId,
          mode: isGuestMode ? 'guest' : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to optimize GBP')
      }

      setGbpContent(data.gbpContent)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Google Business Profile Optimizer</h2>
        <p className="text-gray-400">
          Generate optimized content for your Google Business Profile including descriptions, posts, and Q&A.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-white font-medium mb-2">Business Name *</label>
            <input
              type="text"
              value={businessInfo.name || ''}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white font-medium mb-2">Category *</label>
            <input
              type="text"
              placeholder="e.g., Restaurant, Plumber, Dentist"
              value={businessInfo.category || ''}
              onChange={(e) => updateField('category', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Description</label>
          <textarea
            value={businessInfo.description || ''}
            onChange={(e) => updateField('description', e.target.value)}
            rows={3}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            placeholder="Brief description of your business"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Address *</label>
          <input
            type="text"
            value={businessInfo.address || ''}
            onChange={(e) => updateField('address', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-white font-medium mb-2">City</label>
            <input
              type="text"
              value={businessInfo.city || ''}
              onChange={(e) => updateField('city', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white font-medium mb-2">State</label>
            <input
              type="text"
              value={businessInfo.state || ''}
              onChange={(e) => updateField('state', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-white font-medium mb-2">Phone</label>
            <input
              type="text"
              value={businessInfo.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Website</label>
          <input
            type="url"
            value={businessInfo.website || ''}
            onChange={(e) => updateField('website', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
            placeholder="https://example.com"
          />
        </div>
        <ButtonSeobot
          variant="primary"
          onClick={handleOptimize}
          disabled={loading}
        >
          {loading ? 'Optimizing...' : 'Generate GBP Content'}
        </ButtonSeobot>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Results */}
      {gbpContent && (
        <div className="space-y-6">
          {/* Description */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">Optimized Description</h3>
            <div className="bg-gray-800 p-4 rounded text-gray-300 whitespace-pre-wrap">
              {gbpContent.description}
            </div>
            {gbpContent.shortDescription && (
              <div className="mt-4">
                <h4 className="text-white font-medium mb-2">Short Description:</h4>
                <div className="bg-gray-800 p-4 rounded text-gray-300">
                  {gbpContent.shortDescription}
                </div>
              </div>
            )}
          </div>

          {/* Posts */}
          {gbpContent.posts && gbpContent.posts.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Post Ideas</h3>
              <div className="space-y-4">
                {gbpContent.posts.map((post, idx) => (
                  <div key={idx} className="bg-gray-800 p-4 rounded border border-gray-700">
                    <h4 className="text-white font-medium mb-2">{post.title}</h4>
                    <p className="text-gray-300 mb-2">{post.content}</p>
                    {post.callToAction && (
                      <div className="text-primary-green text-sm font-medium">
                        CTA: {post.callToAction}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Q&A */}
          {gbpContent.qa && gbpContent.qa.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Q&A Suggestions</h3>
              <div className="space-y-4">
                {gbpContent.qa.map((qa, idx) => (
                  <div key={idx} className="bg-gray-800 p-4 rounded border border-gray-700">
                    <div className="text-primary-green font-medium mb-2">Q: {qa.question}</div>
                    <div className="text-gray-300">A: {qa.answer}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Categories */}
          {gbpContent.categories && gbpContent.categories.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Suggested Categories</h3>
              <div className="flex flex-wrap gap-2">
                {gbpContent.categories.map((cat, idx) => (
                  <span
                    key={idx}
                    className="bg-primary-green/20 text-primary-green px-3 py-1 rounded-full text-sm"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
