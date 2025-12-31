export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type PostStatus = 'idea' | 'draft' | 'ready' | 'scheduled' | 'published' | 'archived'
export type ContentFormat = 'text' | 'image' | 'carousel' | 'video' | 'reels' | 'story' | 'thread'
export type CaseStudyType = 'success' | 'failure' | 'strategy' | 'campaign' | 'trend' | 'research'
export type ContentBankType = 'hook' | 'cta' | 'headline' | 'quote' | 'statistic' | 'template' | 'caption' | 'bio' | 'hashtag_set' | 'script' | 'idea' | 'reference'

export interface Database {
  public: {
    Tables: {
      platforms: {
        Row: {
          id: string
          name: string
          icon: string | null
          color: string | null
          max_characters: number | null
          supports_images: boolean
          supports_videos: boolean
          supports_carousel: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon?: string | null
          color?: string | null
          max_characters?: number | null
          supports_images?: boolean
          supports_videos?: boolean
          supports_carousel?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          icon?: string | null
          color?: string | null
          max_characters?: number | null
          supports_images?: boolean
          supports_videos?: boolean
          supports_carousel?: boolean
          created_at?: string
        }
      }
      workspaces: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          workspace_id: string
          name: string
          color: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          name: string
          color?: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          name?: string
          color?: string
          description?: string | null
          created_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          workspace_id: string
          platform_id: string | null
          category_id: string | null
          title: string | null
          content: string
          hook: string | null
          cta: string | null
          format: ContentFormat
          media_urls: string[]
          thumbnail_url: string | null
          hashtags: string[]
          mentions: string[]
          links: string[]
          status: PostStatus
          scheduled_at: string | null
          published_at: string | null
          published_url: string | null
          ai_analysis: Json
          metrics: Json
          is_favorite: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          platform_id?: string | null
          category_id?: string | null
          title?: string | null
          content: string
          hook?: string | null
          cta?: string | null
          format?: ContentFormat
          media_urls?: string[]
          thumbnail_url?: string | null
          hashtags?: string[]
          mentions?: string[]
          links?: string[]
          status?: PostStatus
          scheduled_at?: string | null
          published_at?: string | null
          published_url?: string | null
          ai_analysis?: Json
          metrics?: Json
          is_favorite?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          platform_id?: string | null
          category_id?: string | null
          title?: string | null
          content?: string
          hook?: string | null
          cta?: string | null
          format?: ContentFormat
          media_urls?: string[]
          thumbnail_url?: string | null
          hashtags?: string[]
          mentions?: string[]
          links?: string[]
          status?: PostStatus
          scheduled_at?: string | null
          published_at?: string | null
          published_url?: string | null
          ai_analysis?: Json
          metrics?: Json
          is_favorite?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      competitors: {
        Row: {
          id: string
          workspace_id: string
          platform_id: string | null
          username: string
          display_name: string | null
          profile_url: string | null
          avatar_url: string | null
          bio: string | null
          followers: number
          following: number
          posts_count: number
          engagement_rate: number | null
          is_competitor: boolean
          is_reference: boolean
          priority: number
          ai_analysis: Json
          notes: string | null
          last_analyzed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          platform_id?: string | null
          username: string
          display_name?: string | null
          profile_url?: string | null
          avatar_url?: string | null
          bio?: string | null
          followers?: number
          following?: number
          posts_count?: number
          engagement_rate?: number | null
          is_competitor?: boolean
          is_reference?: boolean
          priority?: number
          ai_analysis?: Json
          notes?: string | null
          last_analyzed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          platform_id?: string | null
          username?: string
          display_name?: string | null
          profile_url?: string | null
          avatar_url?: string | null
          bio?: string | null
          followers?: number
          following?: number
          posts_count?: number
          engagement_rate?: number | null
          is_competitor?: boolean
          is_reference?: boolean
          priority?: number
          ai_analysis?: Json
          notes?: string | null
          last_analyzed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      competitor_posts: {
        Row: {
          id: string
          competitor_id: string
          content: string | null
          post_url: string | null
          media_urls: string[]
          post_type: ContentFormat | null
          likes: number
          comments: number
          shares: number
          views: number
          engagement_rate: number | null
          hashtags: string[]
          post_date: string | null
          ai_analysis: Json
          is_saved: boolean
          is_inspiration: boolean
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          competitor_id: string
          content?: string | null
          post_url?: string | null
          media_urls?: string[]
          post_type?: ContentFormat | null
          likes?: number
          comments?: number
          shares?: number
          views?: number
          engagement_rate?: number | null
          hashtags?: string[]
          post_date?: string | null
          ai_analysis?: Json
          is_saved?: boolean
          is_inspiration?: boolean
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          competitor_id?: string
          content?: string | null
          post_url?: string | null
          media_urls?: string[]
          post_type?: ContentFormat | null
          likes?: number
          comments?: number
          shares?: number
          views?: number
          engagement_rate?: number | null
          hashtags?: string[]
          post_date?: string | null
          ai_analysis?: Json
          is_saved?: boolean
          is_inspiration?: boolean
          notes?: string | null
          created_at?: string
        }
      }
      case_studies: {
        Row: {
          id: string
          workspace_id: string
          title: string
          type: CaseStudyType
          source_url: string | null
          source_name: string | null
          summary: string | null
          full_content: string | null
          key_insights: string[]
          lessons_learned: string[]
          actionable_items: string[]
          tags: string[]
          industry: string | null
          company_name: string | null
          ai_analysis: Json
          is_favorite: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          title: string
          type?: CaseStudyType
          source_url?: string | null
          source_name?: string | null
          summary?: string | null
          full_content?: string | null
          key_insights?: string[]
          lessons_learned?: string[]
          actionable_items?: string[]
          tags?: string[]
          industry?: string | null
          company_name?: string | null
          ai_analysis?: Json
          is_favorite?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          title?: string
          type?: CaseStudyType
          source_url?: string | null
          source_name?: string | null
          summary?: string | null
          full_content?: string | null
          key_insights?: string[]
          lessons_learned?: string[]
          actionable_items?: string[]
          tags?: string[]
          industry?: string | null
          company_name?: string | null
          ai_analysis?: Json
          is_favorite?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      content_bank: {
        Row: {
          id: string
          workspace_id: string
          type: ContentBankType
          content: string
          source: string | null
          source_url: string | null
          tags: string[]
          platform_id: string | null
          category_id: string | null
          is_favorite: boolean
          times_used: number
          last_used_at: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          type: ContentBankType
          content: string
          source?: string | null
          source_url?: string | null
          tags?: string[]
          platform_id?: string | null
          category_id?: string | null
          is_favorite?: boolean
          times_used?: number
          last_used_at?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          type?: ContentBankType
          content?: string
          source?: string | null
          source_url?: string | null
          tags?: string[]
          platform_id?: string | null
          category_id?: string | null
          is_favorite?: boolean
          times_used?: number
          last_used_at?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      ai_usage_logs: {
        Row: {
          id: string
          workspace_id: string | null
          user_id: string | null
          model: string
          prompt_category: string | null
          input_tokens: number | null
          output_tokens: number | null
          cost_usd: number | null
          success: boolean
          error_message: string | null
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id?: string | null
          user_id?: string | null
          model: string
          prompt_category?: string | null
          input_tokens?: number | null
          output_tokens?: number | null
          cost_usd?: number | null
          success?: boolean
          error_message?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string | null
          user_id?: string | null
          model?: string
          prompt_category?: string | null
          input_tokens?: number | null
          output_tokens?: number | null
          cost_usd?: number | null
          success?: boolean
          error_message?: string | null
          created_at?: string
        }
      }
    }
  }
}

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Commonly used types
export type Platform = Tables<'platforms'>
export type Workspace = Tables<'workspaces'>
export type Category = Tables<'categories'>
export type Post = Tables<'posts'>
export type Competitor = Tables<'competitors'>
export type CompetitorPost = Tables<'competitor_posts'>
export type CaseStudy = Tables<'case_studies'>
export type ContentBank = Tables<'content_bank'>
export type AIUsageLog = Tables<'ai_usage_logs'>

// Extended types with relations
export type PostWithRelations = Post & {
  platform?: Platform | null
  category?: Category | null
}

export type CompetitorWithRelations = Competitor & {
  platform?: Platform | null
  posts?: CompetitorPost[]
}
