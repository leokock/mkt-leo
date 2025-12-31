export * from './database.types'

// AI Analysis types
export interface PostAnalysis {
  score: number
  hook_analysis: {
    is_strong: boolean
    suggestions: string[]
  }
  cta_analysis: {
    has_cta: boolean
    effectiveness: number
    suggestions: string[]
  }
  hashtag_suggestions: string[]
  best_times: string[]
  predicted_engagement: 'low' | 'medium' | 'high'
  improvement_tips: string[]
  sentiment?: string
  readability?: number
}

export interface CompetitorAnalysis {
  content_pillars: Array<{ name: string; percentage: number }>
  posting_frequency: string
  tone_analysis: string
  hashtag_strategy: string[]
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
}

export interface CaseStudyAnalysis {
  summary: string
  key_insights: string[]
  lessons_learned: string[]
  actionable_items: Array<{
    action: string
    effort: 'low' | 'medium' | 'high'
    impact: 'low' | 'medium' | 'high'
  }>
  content_ideas: Array<{
    title: string
    hook: string
    format: string
  }>
  relevance_score: number
}

// Workspace settings type
export interface WorkspaceSettings {
  default_platform?: string | null
  ai_model?: string
  auto_hashtags?: boolean
  auto_schedule_suggestions?: boolean
  content_tone?: string
  target_audience?: string | null
  niche?: string | null
}

// Form types
export interface CreatePostForm {
  title?: string
  content: string
  platform_id?: string
  category_id?: string
  format?: string
  hashtags?: string[]
  scheduled_at?: string
}

export interface CreateCompetitorForm {
  username: string
  platform_id: string
  display_name?: string
  profile_url?: string
  bio?: string
  is_competitor?: boolean
  is_reference?: boolean
  priority?: number
}

export interface CreateCaseStudyForm {
  title: string
  type?: string
  source_url?: string
  source_name?: string
  full_content?: string
  tags?: string[]
  industry?: string
  company_name?: string
}
