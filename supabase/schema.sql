-- =====================================================
-- SISTEMA DE MARKETING - SCHEMA SUPABASE
-- Execute este SQL no SQL Editor do Supabase
-- =====================================================

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABELA: platforms (Redes Sociais)
-- =====================================================
CREATE TABLE IF NOT EXISTS platforms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50),
    color VARCHAR(7),
    max_characters INTEGER,
    supports_images BOOLEAN DEFAULT true,
    supports_videos BOOLEAN DEFAULT true,
    supports_carousel BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inserir plataformas padrão
INSERT INTO platforms (name, icon, color, max_characters, supports_carousel) VALUES
    ('Instagram', 'instagram', '#E4405F', 2200, true),
    ('LinkedIn', 'linkedin', '#0A66C2', 3000, true),
    ('Twitter/X', 'twitter', '#000000', 280, false),
    ('Facebook', 'facebook', '#1877F2', 63206, true),
    ('TikTok', 'tiktok', '#000000', 2200, false),
    ('YouTube', 'youtube', '#FF0000', 5000, false),
    ('Threads', 'threads', '#000000', 500, false)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- TABELA: workspaces (Espaços de Trabalho)
-- =====================================================
CREATE TABLE IF NOT EXISTS workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    settings JSONB DEFAULT '{
        "default_platform": null,
        "ai_model": "gemini-2.0-flash",
        "auto_hashtags": true,
        "auto_schedule_suggestions": true,
        "content_tone": "professional",
        "target_audience": null,
        "niche": null
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABELA: categories (Categorias de Conteúdo)
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) DEFAULT '#6366F1',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, name)
);

-- =====================================================
-- TIPOS ENUM
-- =====================================================
DO $$ BEGIN
    CREATE TYPE post_status AS ENUM (
        'idea',
        'draft',
        'ready',
        'scheduled',
        'published',
        'archived'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE content_format AS ENUM (
        'text',
        'image',
        'carousel',
        'video',
        'reels',
        'story',
        'thread'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE case_study_type AS ENUM (
        'success',
        'failure',
        'strategy',
        'campaign',
        'trend',
        'research'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE content_bank_type AS ENUM (
        'hook',
        'cta',
        'headline',
        'quote',
        'statistic',
        'template',
        'caption',
        'bio',
        'hashtag_set',
        'script',
        'idea',
        'reference'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- TABELA: posts (Posts/Ideias)
-- =====================================================
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    platform_id UUID REFERENCES platforms(id),
    category_id UUID REFERENCES categories(id),

    -- Conteúdo
    title VARCHAR(200),
    content TEXT NOT NULL,
    hook TEXT,
    cta TEXT,
    format content_format DEFAULT 'text',

    -- Mídia
    media_urls TEXT[] DEFAULT '{}',
    thumbnail_url TEXT,

    -- Metadados
    hashtags TEXT[] DEFAULT '{}',
    mentions TEXT[] DEFAULT '{}',
    links TEXT[] DEFAULT '{}',

    -- Status e Agendamento
    status post_status DEFAULT 'idea',
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    published_url TEXT,

    -- Análise IA
    ai_analysis JSONB DEFAULT '{
        "score": null,
        "suggestions": [],
        "best_times": [],
        "predicted_engagement": null,
        "sentiment": null,
        "readability": null,
        "hashtag_suggestions": [],
        "improvement_tips": []
    }'::jsonb,

    -- Métricas (após publicação)
    metrics JSONB DEFAULT '{
        "likes": 0,
        "comments": 0,
        "shares": 0,
        "saves": 0,
        "reach": 0,
        "impressions": 0,
        "engagement_rate": 0
    }'::jsonb,

    -- Controle
    is_favorite BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_posts_workspace ON posts(workspace_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_platform ON posts(platform_id);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled ON posts(scheduled_at) WHERE scheduled_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);

-- =====================================================
-- TABELA: post_versions (Versões/Histórico de Posts)
-- =====================================================
CREATE TABLE IF NOT EXISTS post_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    hashtags TEXT[] DEFAULT '{}',
    version_number INTEGER NOT NULL,
    change_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABELA: competitors (Concorrentes e Referências)
-- =====================================================
CREATE TABLE IF NOT EXISTS competitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    platform_id UUID REFERENCES platforms(id),

    -- Informações do Perfil
    username VARCHAR(100) NOT NULL,
    display_name VARCHAR(200),
    profile_url TEXT,
    avatar_url TEXT,
    bio TEXT,

    -- Métricas
    followers INTEGER DEFAULT 0,
    following INTEGER DEFAULT 0,
    posts_count INTEGER DEFAULT 0,
    engagement_rate DECIMAL(5,2),

    -- Classificação
    is_competitor BOOLEAN DEFAULT true,
    is_reference BOOLEAN DEFAULT false,
    priority INTEGER DEFAULT 0,

    -- Análise IA
    ai_analysis JSONB DEFAULT '{
        "content_pillars": [],
        "posting_frequency": null,
        "best_performing_content": [],
        "tone_analysis": null,
        "hashtag_strategy": [],
        "strengths": [],
        "weaknesses": [],
        "opportunities": []
    }'::jsonb,

    -- Controle
    notes TEXT,
    last_analyzed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(workspace_id, platform_id, username)
);

-- =====================================================
-- TABELA: competitor_posts (Posts dos Concorrentes)
-- =====================================================
CREATE TABLE IF NOT EXISTS competitor_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competitor_id UUID NOT NULL REFERENCES competitors(id) ON DELETE CASCADE,

    -- Conteúdo
    content TEXT,
    post_url TEXT,
    media_urls TEXT[] DEFAULT '{}',
    post_type content_format,

    -- Métricas
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    engagement_rate DECIMAL(5,2),

    -- Metadados
    hashtags TEXT[] DEFAULT '{}',
    post_date TIMESTAMPTZ,

    -- Análise IA
    ai_analysis JSONB DEFAULT '{
        "success_factors": [],
        "content_category": null,
        "emotional_triggers": [],
        "cta_analysis": null,
        "visual_analysis": null,
        "what_to_learn": []
    }'::jsonb,

    -- Controle
    is_saved BOOLEAN DEFAULT false,
    is_inspiration BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_competitor_posts_competitor ON competitor_posts(competitor_id);
CREATE INDEX IF NOT EXISTS idx_competitor_posts_date ON competitor_posts(post_date DESC);

-- =====================================================
-- TABELA: case_studies (Estudos de Caso)
-- =====================================================
CREATE TABLE IF NOT EXISTS case_studies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

    -- Informações Básicas
    title VARCHAR(300) NOT NULL,
    type case_study_type DEFAULT 'success',
    source_url TEXT,
    source_name VARCHAR(200),

    -- Conteúdo
    summary TEXT,
    full_content TEXT,

    -- Insights
    key_insights TEXT[] DEFAULT '{}',
    lessons_learned TEXT[] DEFAULT '{}',
    actionable_items TEXT[] DEFAULT '{}',

    -- Organização
    tags TEXT[] DEFAULT '{}',
    industry VARCHAR(100),
    company_name VARCHAR(200),

    -- Análise IA
    ai_analysis JSONB DEFAULT '{
        "main_takeaways": [],
        "applicable_strategies": [],
        "content_ideas": [],
        "implementation_steps": [],
        "relevance_score": null,
        "difficulty_level": null
    }'::jsonb,

    -- Controle
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_case_studies_workspace ON case_studies(workspace_id);
CREATE INDEX IF NOT EXISTS idx_case_studies_type ON case_studies(type);
CREATE INDEX IF NOT EXISTS idx_case_studies_tags ON case_studies USING GIN(tags);

-- =====================================================
-- TABELA: content_bank (Banco de Conteúdo/Swipe File)
-- =====================================================
CREATE TABLE IF NOT EXISTS content_bank (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

    -- Conteúdo
    type content_bank_type NOT NULL,
    content TEXT NOT NULL,

    -- Origem
    source TEXT,
    source_url TEXT,

    -- Organização
    tags TEXT[] DEFAULT '{}',
    platform_id UUID REFERENCES platforms(id),
    category_id UUID REFERENCES categories(id),

    -- Controle
    is_favorite BOOLEAN DEFAULT false,
    times_used INTEGER DEFAULT 0,
    last_used_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_bank_workspace ON content_bank(workspace_id);
CREATE INDEX IF NOT EXISTS idx_content_bank_type ON content_bank(type);
CREATE INDEX IF NOT EXISTS idx_content_bank_tags ON content_bank USING GIN(tags);

-- =====================================================
-- TABELA: ai_usage_logs (Logs de Uso da IA)
-- =====================================================
CREATE TABLE IF NOT EXISTS ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id),

    -- Requisição
    model VARCHAR(50) NOT NULL,
    prompt_category VARCHAR(50),
    input_tokens INTEGER,
    output_tokens INTEGER,

    -- Custo
    cost_usd DECIMAL(10,6),

    -- Resultado
    success BOOLEAN DEFAULT true,
    error_message TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_workspace ON ai_usage_logs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_created ON ai_usage_logs(created_at DESC);

-- =====================================================
-- FUNCTIONS E TRIGGERS
-- =====================================================

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
DROP TRIGGER IF EXISTS update_workspaces_updated_at ON workspaces;
CREATE TRIGGER update_workspaces_updated_at
    BEFORE UPDATE ON workspaces
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_posts_updated_at ON posts;
CREATE TRIGGER update_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_competitors_updated_at ON competitors;
CREATE TRIGGER update_competitors_updated_at
    BEFORE UPDATE ON competitors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_case_studies_updated_at ON case_studies;
CREATE TRIGGER update_case_studies_updated_at
    BEFORE UPDATE ON case_studies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para criar workspace padrão ao criar usuário
CREATE OR REPLACE FUNCTION create_default_workspace()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO workspaces (user_id, name, description)
    VALUES (NEW.id, 'Meu Workspace', 'Workspace padrão');
    RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger para criar workspace automaticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION create_default_workspace();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitor_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;

-- Platforms é público (leitura)
ALTER TABLE platforms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Platforms are viewable by everyone" ON platforms;
CREATE POLICY "Platforms are viewable by everyone" ON platforms
    FOR SELECT USING (true);

-- Políticas para workspaces
DROP POLICY IF EXISTS "Users can view own workspaces" ON workspaces;
CREATE POLICY "Users can view own workspaces" ON workspaces
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own workspaces" ON workspaces;
CREATE POLICY "Users can create own workspaces" ON workspaces
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own workspaces" ON workspaces;
CREATE POLICY "Users can update own workspaces" ON workspaces
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own workspaces" ON workspaces;
CREATE POLICY "Users can delete own workspaces" ON workspaces
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para categories
DROP POLICY IF EXISTS "Users can manage categories in own workspaces" ON categories;
CREATE POLICY "Users can manage categories in own workspaces" ON categories
    FOR ALL USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

-- Políticas para posts
DROP POLICY IF EXISTS "Users can manage posts in own workspaces" ON posts;
CREATE POLICY "Users can manage posts in own workspaces" ON posts
    FOR ALL USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

-- Políticas para post_versions
DROP POLICY IF EXISTS "Users can manage post_versions in own workspaces" ON post_versions;
CREATE POLICY "Users can manage post_versions in own workspaces" ON post_versions
    FOR ALL USING (
        post_id IN (
            SELECT id FROM posts WHERE workspace_id IN (
                SELECT id FROM workspaces WHERE user_id = auth.uid()
            )
        )
    );

-- Políticas para competitors
DROP POLICY IF EXISTS "Users can manage competitors in own workspaces" ON competitors;
CREATE POLICY "Users can manage competitors in own workspaces" ON competitors
    FOR ALL USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

-- Políticas para competitor_posts
DROP POLICY IF EXISTS "Users can manage competitor_posts in own workspaces" ON competitor_posts;
CREATE POLICY "Users can manage competitor_posts in own workspaces" ON competitor_posts
    FOR ALL USING (
        competitor_id IN (
            SELECT id FROM competitors WHERE workspace_id IN (
                SELECT id FROM workspaces WHERE user_id = auth.uid()
            )
        )
    );

-- Políticas para case_studies
DROP POLICY IF EXISTS "Users can manage case_studies in own workspaces" ON case_studies;
CREATE POLICY "Users can manage case_studies in own workspaces" ON case_studies
    FOR ALL USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

-- Políticas para content_bank
DROP POLICY IF EXISTS "Users can manage content_bank in own workspaces" ON content_bank;
CREATE POLICY "Users can manage content_bank in own workspaces" ON content_bank
    FOR ALL USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

-- Políticas para ai_usage_logs
DROP POLICY IF EXISTS "Users can view own ai_usage_logs" ON ai_usage_logs;
CREATE POLICY "Users can view own ai_usage_logs" ON ai_usage_logs
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own ai_usage_logs" ON ai_usage_logs;
CREATE POLICY "Users can insert own ai_usage_logs" ON ai_usage_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);
