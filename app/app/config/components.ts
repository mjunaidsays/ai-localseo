export type ComponentId =
  | 'ai-visibility'
  | 'nap'
  | 'keywords'
  | 'gbp'
  | 'citations'
  | 'reviews'
  | 'competitor-analysis'
  | 'backlinks'
  | 'schema'
  | 'content-generator'

export interface ComponentConfig {
  id: ComponentId
  label: string
  icon: string
  description: string
  available: boolean
  order: number
  flowchartPosition: { row: number; col: number }
}

export const components: ComponentConfig[] = [
  {
    id: 'ai-visibility',
    label: 'AI Visibility',
    icon: '🤖',
    description: 'Analyze your visibility across AI search platforms',
    available: true,
    order: 1,
    flowchartPosition: { row: 1, col: 1 },
  },
  {
    id: 'nap',
    label: 'NAP Checker',
    icon: '📍',
    description: 'Verify Name, Address, and Phone consistency',
    available: true,
    order: 2,
    flowchartPosition: { row: 1, col: 2 },
  },
  {
    id: 'keywords',
    label: 'Keyword Research',
    icon: '🔑',
    description: 'Discover high-value local keywords',
    available: true,
    order: 3,
    flowchartPosition: { row: 1, col: 3 },
  },
  {
    id: 'gbp',
    label: 'GBP Optimizer',
    icon: '🔍',
    description: 'Optimize your Google Business Profile',
    available: true,
    order: 4,
    flowchartPosition: { row: 2, col: 3 },
  },
  {
    id: 'citations',
    label: 'Citation Analyzer',
    icon: '📋',
    description: 'Analyze and manage your local citations',
    available: true,
    order: 5,
    flowchartPosition: { row: 2, col: 2 },
  },
  {
    id: 'reviews',
    label: 'Review Manager',
    icon: '⭐',
    description: 'Monitor and manage customer reviews',
    available: true,
    order: 6,
    flowchartPosition: { row: 2, col: 1 },
  },
  {
    id: 'competitor-analysis',
    label: 'Competitor Analysis',
    icon: '⚔️',
    description: 'Analyze competitor SEO strategies',
    available: false,
    order: 7,
    flowchartPosition: { row: 3, col: 1 },
  },
  {
    id: 'backlinks',
    label: 'Local Backlinks Analyzer',
    icon: '🔗',
    description: 'Track and analyze local backlinks',
    available: false,
    order: 8,
    flowchartPosition: { row: 3, col: 2 },
  },
  {
    id: 'schema',
    label: 'Schema Markup Generator',
    icon: '📊',
    description: 'Generate structured data markup',
    available: false,
    order: 9,
    flowchartPosition: { row: 3, col: 3 },
  },
  {
    id: 'content-generator',
    label: 'Local Content Generator',
    icon: '✍️',
    description: 'AI-powered local content creation',
    available: false,
    order: 10,
    flowchartPosition: { row: 4, col: 3 },
  },
]

export const getComponentById = (id: ComponentId): ComponentConfig | undefined => {
  return components.find((comp) => comp.id === id)
}

export const isComponentAvailable = (id: ComponentId): boolean => {
  const component = getComponentById(id)
  return component?.available ?? false
}

export const getAvailableComponents = (): ComponentConfig[] => {
  return components.filter((comp) => comp.available)
}

export const getLockedComponents = (): ComponentConfig[] => {
  return components.filter((comp) => !comp.available)
}
