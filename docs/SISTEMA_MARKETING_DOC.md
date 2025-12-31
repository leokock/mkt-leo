# Sistema de Marketing Inteligente - Documento de Especificação

## 1. Visão Geral

### 1.1 Objetivo
Sistema completo para gestão de marketing de conteúdo com inteligência artificial, permitindo:
- Gerenciar ideias e posts para múltiplas redes sociais
- Analisar concorrentes e perfis de referência
- Estudar casos de sucesso para gerar material rico
- Automatizar análises e sugestões com IA

### 1.2 Stack Tecnológica
| Componente | Tecnologia |
|------------|------------|
| Backend | Next.js 14+ (App Router) ou Node.js + Express |
| Banco de Dados | Supabase (PostgreSQL) |
| Autenticação | Supabase Auth |
| Storage | Supabase Storage |
| Motor IA | Google Gemini API |
| Frontend | React + TailwindCSS + shadcn/ui |
| Deploy | Vercel / Railway |

### 1.3 Análise de Custo-Benefício - Gemini API

Baseado na pesquisa de preços atualizada (Dezembro 2025):

| Modelo | Input/1M tokens | Output/1M tokens | Uso Recomendado |
|--------|-----------------|------------------|-----------------|
| **Gemini 2.5 Flash-Lite** | $0.10 | $0.40 | Classificação, extração de dados, tarefas simples |
| **Gemini 2.5 Flash** | $0.30 | $2.50 | Geração de conteúdo, análises padrão |
| **Gemini 3 Flash** | $0.50 | $3.00 | Análises complexas, reasoning avançado |
| **Gemini 2.5 Pro** | $1.25 | $10.00 | Estudos de caso profundos, estratégias |

**Recomendação para o Sistema:**
- **Padrão:** Gemini 2.5 Flash (melhor custo-benefício geral)
- **Tarefas Leves:** Gemini 2.5 Flash-Lite (classificação de posts, extração de hashtags)
- **Análises Profundas:** Gemini 2.5 Pro (apenas quando necessário)

**Estimativa de Custo Mensal:**
- Uso leve (100 análises/mês): ~$2-5
- Uso moderado (500 análises/mês): ~$10-25
- Uso intensivo (2000 análises/mês): ~$40-100

---

## 2. Arquitetura do Sistema

### 2.1 Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │   Dashboard  │ │  Ideias/     │ │  Análise     │ │  Estudos     │   │
│  │   Principal  │ │  Posts       │ │  Concorrentes│ │  de Caso     │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              API LAYER                                   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │  Posts API   │ │ Competitors  │ │  Analysis    │ │  AI Engine   │   │
│  │              │ │     API      │ │     API      │ │     API      │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
            ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
            │   Supabase   │ │   Gemini     │ │   External   │
            │   Database   │ │     API      │ │   Scrapers   │
            │   + Storage  │ │              │ │              │
            └──────────────┘ └──────────────┘ └──────────────┘
```

### 2.2 Fluxo de Dados

```
1. Usuário cria ideia/post
        ↓
2. Sistema salva no Supabase
        ↓
3. Gemini analisa e enriquece (hashtags, horários, sugestões)
        ↓
4. Usuário revisa e agenda
        ↓
5. Sistema monitora performance (futuro)
```

---

## 3. Modelo de Dados (Supabase)

### 3.1 Diagrama ER

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│     users       │     │    workspaces   │     │    platforms    │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id (uuid) PK    │────<│ id (uuid) PK    │     │ id (uuid) PK    │
│ email           │     │ name            │     │ name            │
│ name            │     │ user_id FK      │     │ icon            │
│ avatar_url      │     │ settings (json) │     │ color           │
│ created_at      │     │ created_at      │     └─────────────────┘
└─────────────────┘     └─────────────────┘              │
                                │                        │
                                │                        │
                    ┌───────────┴───────────┐           │
                    ▼                       ▼           │
        ┌─────────────────┐     ┌─────────────────┐    │
        │     posts       │     │   competitors   │    │
        ├─────────────────┤     ├─────────────────┤    │
        │ id (uuid) PK    │     │ id (uuid) PK    │    │
        │ workspace_id FK │     │ workspace_id FK │    │
        │ platform_id FK  │────<│ platform_id FK  │<───┘
        │ title           │     │ username        │
        │ content         │     │ profile_url     │
        │ media_urls[]    │     │ avatar_url      │
        │ hashtags[]      │     │ bio             │
        │ status          │     │ followers       │
        │ scheduled_at    │     │ is_reference    │
        │ ai_analysis     │     │ notes           │
        │ created_at      │     │ created_at      │
        └─────────────────┘     └─────────────────┘
                │                       │
                │                       ▼
                │           ┌─────────────────┐
                │           │ competitor_posts│
                │           ├─────────────────┤
                │           │ id (uuid) PK    │
                │           │ competitor_id FK│
                │           │ content         │
                │           │ post_url        │
                │           │ engagement      │
                │           │ post_date       │
                │           │ ai_analysis     │
                │           │ created_at      │
                │           └─────────────────┘
                │
                ▼
        ┌─────────────────┐     ┌─────────────────┐
        │   categories    │     │   case_studies  │
        ├─────────────────┤     ├─────────────────┤
        │ id (uuid) PK    │     │ id (uuid) PK    │
        │ workspace_id FK │     │ workspace_id FK │
        │ name            │     │ title           │
        │ color           │     │ source_url      │
        │ description     │     │ content         │
        └─────────────────┘     │ key_insights[]  │
                                │ tags[]          │
                                │ ai_analysis     │
                                │ created_at      │
                                └─────────────────┘

        ┌─────────────────┐     ┌─────────────────┐
        │   content_bank  │     │   ai_prompts    │
        ├─────────────────┤     ├─────────────────┤
        │ id (uuid) PK    │     │ id (uuid) PK    │
        │ workspace_id FK │     │ name            │
        │ type            │     │ category        │
        │ content         │     │ prompt_template │
        │ source          │     │ model           │
        │ tags[]          │     │ is_active       │
        │ is_favorite     │     │ created_at      │
        │ created_at      │     └─────────────────┘
        └─────────────────┘
```

### 3.2 Scripts SQL - Criação das Tabelas

```sql
-- =====================================================
-- SISTEMA DE MARKETING - SCHEMA SUPABASE
-- =====================================================

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABELA: platforms (Redes Sociais)
-- =====================================================
CREATE TABLE platforms (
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
    ('Threads', 'threads', '#000000', 500, false);

-- =====================================================
-- TABELA: workspaces (Espaços de Trabalho)
-- =====================================================
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    settings JSONB DEFAULT '{
        "default_platform": null,
        "ai_model": "gemini-2.5-flash",
        "auto_hashtags": true,
        "auto_schedule_suggestions": true,
        "content_tone": "professional",
        "target_audience": null
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABELA: categories (Categorias de Conteúdo)
-- =====================================================
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) DEFAULT '#6366F1',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, name)
);

-- =====================================================
-- TABELA: posts (Posts/Ideias)
-- =====================================================
CREATE TYPE post_status AS ENUM (
    'idea',           -- Apenas ideia
    'draft',          -- Rascunho em desenvolvimento
    'ready',          -- Pronto para publicar
    'scheduled',      -- Agendado
    'published',      -- Publicado
    'archived'        -- Arquivado
);

CREATE TYPE content_format AS ENUM (
    'text',           -- Texto simples
    'image',          -- Imagem única
    'carousel',       -- Carrossel
    'video',          -- Vídeo
    'reels',          -- Reels/Shorts
    'story',          -- Story
    'thread'          -- Thread (Twitter/Threads)
);

CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    platform_id UUID REFERENCES platforms(id),
    category_id UUID REFERENCES categories(id),

    -- Conteúdo
    title VARCHAR(200),
    content TEXT NOT NULL,
    hook TEXT,                          -- Gancho inicial
    cta TEXT,                           -- Call to action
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
CREATE INDEX idx_posts_workspace ON posts(workspace_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_platform ON posts(platform_id);
CREATE INDEX idx_posts_scheduled ON posts(scheduled_at) WHERE scheduled_at IS NOT NULL;
CREATE INDEX idx_posts_created ON posts(created_at DESC);

-- =====================================================
-- TABELA: post_versions (Versões/Histórico de Posts)
-- =====================================================
CREATE TABLE post_versions (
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
CREATE TABLE competitors (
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
    is_competitor BOOLEAN DEFAULT true,   -- true = concorrente, false = referência/inspiração
    is_reference BOOLEAN DEFAULT false,   -- Perfil de referência que admira
    priority INTEGER DEFAULT 0,           -- 0-5, quanto maior, mais importante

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
CREATE TABLE competitor_posts (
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
    is_saved BOOLEAN DEFAULT false,       -- Salvo para referência
    is_inspiration BOOLEAN DEFAULT false, -- Marcado como inspiração
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_competitor_posts_competitor ON competitor_posts(competitor_id);
CREATE INDEX idx_competitor_posts_date ON competitor_posts(post_date DESC);
CREATE INDEX idx_competitor_posts_engagement ON competitor_posts(engagement_rate DESC);

-- =====================================================
-- TABELA: case_studies (Estudos de Caso)
-- =====================================================
CREATE TYPE case_study_type AS ENUM (
    'success',        -- Caso de sucesso
    'failure',        -- Caso de fracasso (aprendizado)
    'strategy',       -- Estratégia documentada
    'campaign',       -- Campanha específica
    'trend',          -- Tendência do mercado
    'research'        -- Pesquisa/artigo
);

CREATE TABLE case_studies (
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

-- Índices
CREATE INDEX idx_case_studies_workspace ON case_studies(workspace_id);
CREATE INDEX idx_case_studies_type ON case_studies(type);
CREATE INDEX idx_case_studies_tags ON case_studies USING GIN(tags);

-- =====================================================
-- TABELA: content_bank (Banco de Conteúdo/Swipe File)
-- =====================================================
CREATE TYPE content_bank_type AS ENUM (
    'hook',           -- Ganchos
    'cta',            -- Calls to action
    'headline',       -- Headlines
    'quote',          -- Citações
    'statistic',      -- Estatísticas
    'template',       -- Templates de post
    'caption',        -- Legendas
    'bio',            -- Bios
    'hashtag_set',    -- Conjuntos de hashtags
    'script',         -- Roteiros
    'idea',           -- Ideias soltas
    'reference'       -- Referências visuais
);

CREATE TABLE content_bank (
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

-- Índices
CREATE INDEX idx_content_bank_workspace ON content_bank(workspace_id);
CREATE INDEX idx_content_bank_type ON content_bank(type);
CREATE INDEX idx_content_bank_tags ON content_bank USING GIN(tags);

-- =====================================================
-- TABELA: ai_prompts (Prompts Personalizados)
-- =====================================================
CREATE TABLE ai_prompts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    -- Identificação
    name VARCHAR(100) NOT NULL,
    description TEXT,

    -- Configuração
    category VARCHAR(50) NOT NULL,        -- 'post_analysis', 'competitor_analysis', 'content_generation', etc.
    prompt_template TEXT NOT NULL,

    -- Modelo
    model VARCHAR(50) DEFAULT 'gemini-2.5-flash',
    temperature DECIMAL(2,1) DEFAULT 0.7,
    max_tokens INTEGER DEFAULT 2048,

    -- Controle
    is_system BOOLEAN DEFAULT false,      -- Prompts do sistema vs usuário
    is_active BOOLEAN DEFAULT true,
    times_used INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABELA: ai_usage_logs (Logs de Uso da IA)
-- =====================================================
CREATE TABLE ai_usage_logs (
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

-- Índice para relatórios de uso
CREATE INDEX idx_ai_usage_workspace ON ai_usage_logs(workspace_id);
CREATE INDEX idx_ai_usage_created ON ai_usage_logs(created_at DESC);

-- =====================================================
-- TABELA: content_calendar (Calendário de Conteúdo)
-- =====================================================
CREATE TABLE content_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    post_id UUID REFERENCES posts(id) ON DELETE SET NULL,

    -- Agendamento
    scheduled_date DATE NOT NULL,
    scheduled_time TIME,
    platform_id UUID REFERENCES platforms(id),

    -- Placeholder (quando não tem post vinculado)
    placeholder_title VARCHAR(200),
    placeholder_notes TEXT,

    -- Controle
    is_recurring BOOLEAN DEFAULT false,
    recurrence_pattern JSONB,            -- { "type": "weekly", "days": [1, 3, 5] }

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABELA: hashtag_research (Pesquisa de Hashtags)
-- =====================================================
CREATE TABLE hashtag_research (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    platform_id UUID REFERENCES platforms(id),

    -- Hashtag
    hashtag VARCHAR(100) NOT NULL,

    -- Métricas (quando disponível)
    post_count BIGINT,
    avg_likes INTEGER,
    avg_comments INTEGER,
    difficulty_score INTEGER,            -- 1-100

    -- Classificação
    category VARCHAR(50),                -- 'branded', 'industry', 'trending', 'niche'

    -- Análise
    ai_notes TEXT,
    is_favorite BOOLEAN DEFAULT false,

    last_updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(workspace_id, platform_id, hashtag)
);

-- =====================================================
-- VIEWS ÚTEIS
-- =====================================================

-- View: Posts com informações completas
CREATE VIEW v_posts_complete AS
SELECT
    p.*,
    pl.name as platform_name,
    pl.icon as platform_icon,
    pl.color as platform_color,
    c.name as category_name,
    c.color as category_color,
    w.name as workspace_name
FROM posts p
LEFT JOIN platforms pl ON p.platform_id = pl.id
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN workspaces w ON p.workspace_id = w.id;

-- View: Dashboard de concorrentes
CREATE VIEW v_competitors_summary AS
SELECT
    c.*,
    pl.name as platform_name,
    COUNT(cp.id) as saved_posts_count,
    AVG(cp.engagement_rate) as avg_post_engagement
FROM competitors c
LEFT JOIN platforms pl ON c.platform_id = pl.id
LEFT JOIN competitor_posts cp ON c.id = cp.competitor_id
GROUP BY c.id, pl.name;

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
CREATE TRIGGER update_workspaces_updated_at
    BEFORE UPDATE ON workspaces
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_competitors_updated_at
    BEFORE UPDATE ON competitors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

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
ALTER TABLE ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE hashtag_research ENABLE ROW LEVEL SECURITY;

-- Políticas para workspaces
CREATE POLICY "Users can view own workspaces" ON workspaces
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own workspaces" ON workspaces
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own workspaces" ON workspaces
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own workspaces" ON workspaces
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para posts (via workspace)
CREATE POLICY "Users can view posts in own workspaces" ON posts
    FOR SELECT USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can create posts in own workspaces" ON posts
    FOR INSERT WITH CHECK (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update posts in own workspaces" ON posts
    FOR UPDATE USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can delete posts in own workspaces" ON posts
    FOR DELETE USING (
        workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid())
    );

-- Repetir padrão similar para outras tabelas...
-- (categories, competitors, competitor_posts, case_studies, content_bank, etc.)
```

---

## 4. Funcionalidades Detalhadas

### 4.1 Módulo: Gestão de Posts/Ideias

#### 4.1.1 Funcionalidades

| Funcionalidade | Descrição | Prioridade |
|----------------|-----------|------------|
| **Criar Ideia Rápida** | Campo de texto simples para capturar ideias instantaneamente | Alta |
| **Editor de Post Completo** | Editor rico com preview por plataforma | Alta |
| **Multi-plataforma** | Adaptar mesmo conteúdo para diferentes redes | Alta |
| **Banco de Hashtags** | Sugestões baseadas em nicho e análise | Média |
| **Agendamento** | Agendar posts com sugestão de horários | Alta |
| **Versionamento** | Histórico de alterações do post | Média |
| **Templates** | Salvar e reutilizar estruturas de post | Média |
| **Análise IA** | Score, sugestões e previsão de engajamento | Alta |

#### 4.1.2 Fluxo de Criação de Post

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUXO DE CRIAÇÃO DE POST                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  1. CAPTURA DA IDEIA                                             │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Textarea: "Digite sua ideia aqui..."]                      ││
│  │ [Botão: Criar Rápido] [Botão: Editor Completo]             ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. ENRIQUECIMENTO COM IA (Automático)                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ • Sugestão de hook (gancho inicial)                         ││
│  │ • Sugestão de CTA (call to action)                          ││
│  │ • Hashtags recomendadas                                      ││
│  │ • Melhores horários para postar                              ││
│  │ • Score de engajamento previsto                              ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. EDITOR COMPLETO                                              │
│  ┌─────────────────┐  ┌─────────────────────────────────────┐  │
│  │ Plataforma      │  │ Preview em tempo real               │  │
│  │ [Instagram ▼]   │  │ ┌─────────────────────────────────┐ │  │
│  │                 │  │ │ 📱 Como vai aparecer no feed   │ │  │
│  │ Categoria       │  │ │                                 │ │  │
│  │ [Dicas ▼]       │  │ │ [Imagem/Vídeo placeholder]     │ │  │
│  │                 │  │ │                                 │ │  │
│  │ Formato         │  │ │ Legenda preview...              │ │  │
│  │ [Carrossel ▼]   │  │ └─────────────────────────────────┘ │  │
│  └─────────────────┘  └─────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Conteúdo                                                    ││
│  │ [Editor de texto rico com contador de caracteres]           ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Mídia                                                       ││
│  │ [Drag & drop para upload] [Biblioteca de mídia]            ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Hashtags: #marketing #dicas #empreendedorismo [+ Adicionar] ││
│  │ [Sugestões IA: #negocios #vendas #crescimento]             ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  4. ANÁLISE E OTIMIZAÇÃO                                         │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Score: ████████░░ 8.2/10                                    ││
│  │                                                              ││
│  │ ✅ Gancho forte nos primeiros 125 caracteres                ││
│  │ ✅ CTA claro e objetivo                                      ││
│  │ ⚠️ Considere adicionar uma pergunta para gerar comentários  ││
│  │ ⚠️ Hashtags muito concorridas, adicione 3 de nicho          ││
│  │                                                              ││
│  │ Melhores horários: 🕐 8h-9h | 🕐 12h-13h | 🕐 19h-20h      ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  5. SALVAR / AGENDAR                                             │
│  [Salvar como Rascunho] [Agendar] [Publicar Agora*]             │
│  * Publicar requer integração futura                             │
└─────────────────────────────────────────────────────────────────┘
```

#### 4.1.3 Análise de Post com IA (Prompt)

```
Sistema de Análise de Post - Gemini

CONTEXTO:
- Plataforma: {platform}
- Nicho: {niche}
- Tom desejado: {tone}
- Público-alvo: {target_audience}

POST PARA ANÁLISE:
{post_content}

ANÁLISE SOLICITADA:

1. SCORE GERAL (0-10)
   - Critérios: clareza, engajamento potencial, adequação à plataforma

2. ANÁLISE DO HOOK (primeiros 125 caracteres)
   - O gancho é forte?
   - Sugestões de melhoria

3. ANÁLISE DO CTA
   - Existe call-to-action?
   - Está claro e objetivo?
   - Sugestões de CTA alternativos

4. HASHTAGS
   - Avaliar hashtags atuais
   - Sugerir 5-10 hashtags relevantes (mix de populares e nicho)

5. MELHORES HORÁRIOS
   - Baseado na plataforma e tipo de conteúdo

6. PREVISÃO DE ENGAJAMENTO
   - Baixo / Médio / Alto
   - Justificativa

7. SUGESTÕES DE MELHORIA
   - Liste 3-5 ações concretas

Responda em formato JSON estruturado.
```

---

### 4.2 Módulo: Análise de Concorrentes

#### 4.2.1 Funcionalidades

| Funcionalidade | Descrição | Prioridade |
|----------------|-----------|------------|
| **Cadastro de Perfis** | Adicionar concorrentes e referências | Alta |
| **Análise de Perfil** | Bio, frequência, tom, pilares de conteúdo | Alta |
| **Salvar Posts** | Coletar posts interessantes manualmente | Alta |
| **Análise de Posts** | IA analisa o que faz um post performar bem | Alta |
| **Insights Comparativos** | Comparar seu perfil vs concorrentes | Média |
| **Alertas de Tendências** | Detectar padrões e tendências | Baixa |
| **Swipe File** | Biblioteca de inspirações organizadas | Média |

#### 4.2.2 Fluxo de Análise de Concorrente

```
┌─────────────────────────────────────────────────────────────────┐
│              ANÁLISE DE CONCORRENTE/REFERÊNCIA                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  1. ADICIONAR PERFIL                                             │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Plataforma: [Instagram ▼]                                   ││
│  │ Username: [@exemplo]                                         ││
│  │ URL do perfil: [https://instagram.com/exemplo]              ││
│  │ Tipo: [○ Concorrente] [○ Referência/Inspiração]            ││
│  │ Prioridade: [★★★☆☆]                                        ││
│  │ [Adicionar Perfil]                                          ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. VISÃO GERAL DO PERFIL                                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  ┌─────┐  @exemplo_perfil                                   ││
│  │  │ 📷  │  Empresa de Marketing Digital                      ││
│  │  └─────┘  📊 125K seguidores | 📝 1.2K posts               ││
│  │                                                              ││
│  │  Bio: "Ajudamos empresas a crescer no digital 🚀"           ││
│  │                                                              ││
│  │  ┌─────────────┬─────────────┬─────────────┐               ││
│  │  │ Engagement  │ Frequência  │ Crescimento │               ││
│  │  │    3.2%     │  5x/semana  │  +2.5%/mês  │               ││
│  │  └─────────────┴─────────────┴─────────────┘               ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. ANÁLISE IA DO PERFIL                                         │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 📊 PILARES DE CONTEÚDO                                      ││
│  │ ├─ Dicas práticas (40%)                                     ││
│  │ ├─ Bastidores (25%)                                         ││
│  │ ├─ Cases de sucesso (20%)                                   ││
│  │ └─ Trends/Memes (15%)                                       ││
│  │                                                              ││
│  │ 🎨 TOM DE VOZ                                               ││
│  │ Profissional mas acessível, usa emojis moderadamente,       ││
│  │ linguagem direta e CTAs frequentes.                         ││
│  │                                                              ││
│  │ 💪 PONTOS FORTES                                            ││
│  │ • Consistência de postagem                                   ││
│  │ • Carrosséis educativos de alta qualidade                   ││
│  │ • Forte presença nos Stories                                 ││
│  │                                                              ││
│  │ 🎯 OPORTUNIDADES PARA VOCÊ                                  ││
│  │ • Explorar formato de Reels (eles não usam muito)           ││
│  │ • Criar conteúdo sobre X (gap identificado)                 ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  4. POSTS SALVOS DESTE PERFIL                                    │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [+ Adicionar Post]                                          ││
│  │                                                              ││
│  │ ┌───────┐ Post sobre estratégia de hashtags                 ││
│  │ │  📷   │ ❤️ 5.2K  💬 234  📊 4.1% engagement              ││
│  │ └───────┘ [Ver Análise] [Usar como Inspiração]              ││
│  │                                                              ││
│  │ ┌───────┐ Carrossel: 10 erros no Instagram                  ││
│  │ │  📷   │ ❤️ 8.1K  💬 567  📊 6.5% engagement              ││
│  │ └───────┘ [Ver Análise] [Usar como Inspiração]              ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

#### 4.2.3 Análise de Post do Concorrente (Prompt)

```
Sistema de Análise de Post de Concorrente - Gemini

POST DO CONCORRENTE:
- Plataforma: {platform}
- Perfil: {competitor_username}
- Conteúdo: {post_content}
- Tipo: {post_type} (imagem/carrossel/reels/texto)
- Métricas: {likes} likes, {comments} comentários
- Hashtags usadas: {hashtags}

MEU CONTEXTO:
- Meu nicho: {my_niche}
- Meu público: {my_audience}
- Meu tom de voz: {my_tone}

ANÁLISE SOLICITADA:

1. POR QUE ESSE POST FUNCIONOU?
   - Fatores de sucesso identificados
   - Gatilhos emocionais utilizados
   - Estrutura do conteúdo

2. O QUE POSSO APRENDER?
   - Táticas replicáveis
   - Elementos visuais efetivos
   - Estratégia de copy

3. COMO ADAPTAR PARA MIM?
   - Sugestão de post similar para meu contexto
   - Ajustes necessários para meu público
   - Ângulo diferenciado que posso usar

4. ALERTA DE TENDÊNCIA
   - Este post indica alguma tendência?
   - Devo agir rápido em algo similar?

Responda em formato JSON estruturado.
```

---

### 4.3 Módulo: Estudos de Caso

#### 4.3.1 Funcionalidades

| Funcionalidade | Descrição | Prioridade |
|----------------|-----------|------------|
| **Adicionar Estudo** | Cadastrar estudos de caso de qualquer fonte | Alta |
| **Importar de URL** | Extrair conteúdo de artigos automaticamente | Alta |
| **Análise IA** | Extrair insights e ações aplicáveis | Alta |
| **Gerar Conteúdo** | Transformar estudos em posts | Alta |
| **Tags e Busca** | Organizar e encontrar estudos rapidamente | Média |
| **Biblioteca de Insights** | Consolidar aprendizados | Média |

#### 4.3.2 Fluxo de Estudo de Caso

```
┌─────────────────────────────────────────────────────────────────┐
│                    MÓDULO: ESTUDOS DE CASO                       │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Adicionar    │   │  Importar de  │   │   Colar       │
│  Manualmente  │   │     URL       │   │   Texto       │
└───────────────┘   └───────────────┘   └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  PROCESSAMENTO COM IA                                            │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 1. Resumo executivo                                          ││
│  │ 2. Principais insights                                       ││
│  │ 3. Lições aprendidas                                         ││
│  │ 4. Ações aplicáveis ao seu negócio                          ││
│  │ 5. Ideias de conteúdo derivadas                              ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  VISUALIZAÇÃO DO ESTUDO                                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 📚 Como a Nike aumentou engajamento em 340%                  ││
│  │ Tipo: Caso de Sucesso | Indústria: Moda/Esportes            ││
│  │ Fonte: Harvard Business Review                               ││
│  │                                                              ││
│  │ ══════════════════════════════════════════════════          ││
│  │                                                              ││
│  │ 📝 RESUMO                                                    ││
│  │ A Nike implementou estratégia de UGC (conteúdo gerado       ││
│  │ pelo usuário) combinada com influenciadores micro...        ││
│  │                                                              ││
│  │ 💡 INSIGHTS PRINCIPAIS                                       ││
│  │ • UGC aumenta confiança em 85%                              ││
│  │ • Micro-influenciadores têm 3x mais engajamento             ││
│  │ • Campanhas com hashtag própria...                          ││
│  │                                                              ││
│  │ 🎯 AÇÕES PARA MEU NEGÓCIO                                   ││
│  │ 1. Criar hashtag própria para clientes                       ││
│  │ 2. Programa de embaixadores micro                            ││
│  │ 3. Repostar conteúdo de clientes semanalmente               ││
│  │                                                              ││
│  │ 📱 IDEIAS DE POSTS DERIVADAS                                 ││
│  │ ┌────────────────────────────────────────────────────┐      ││
│  │ │ Post 1: "Por que repostamos nossos clientes..."   │      ││
│  │ │ [Criar Post a partir desta ideia]                  │      ││
│  │ └────────────────────────────────────────────────────┘      ││
│  │ ┌────────────────────────────────────────────────────┐      ││
│  │ │ Post 2: "O poder do UGC: dados que vão te..."     │      ││
│  │ │ [Criar Post a partir desta ideia]                  │      ││
│  │ └────────────────────────────────────────────────────┘      ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

#### 4.3.3 Análise de Estudo de Caso (Prompt)

```
Sistema de Análise de Estudo de Caso - Gemini

ESTUDO DE CASO:
Título: {title}
Fonte: {source}
Tipo: {type} (sucesso/fracasso/estratégia/tendência)
Conteúdo: {content}

MEU CONTEXTO:
- Meu negócio: {my_business}
- Meu nicho: {my_niche}
- Meu público-alvo: {my_audience}
- Minhas plataformas: {my_platforms}

ANÁLISE SOLICITADA:

1. RESUMO EXECUTIVO (max 150 palavras)
   - O que aconteceu e qual foi o resultado?

2. INSIGHTS PRINCIPAIS (3-5 items)
   - Descobertas mais importantes
   - Dados e estatísticas relevantes

3. LIÇÕES APRENDIDAS (3-5 items)
   - O que funcionou e por quê
   - O que não funcionou e por quê

4. AÇÕES APLICÁVEIS AO MEU NEGÓCIO (3-5 items)
   - Ações concretas e específicas
   - Ordenadas por facilidade de implementação
   - Com nível de esforço (baixo/médio/alto)

5. IDEIAS DE CONTEÚDO (3-5 items)
   - Posts que posso criar baseado neste estudo
   - Incluir: título, hook, formato sugerido

6. SCORE DE RELEVÂNCIA (1-10)
   - Quão relevante é este estudo para meu negócio?
   - Justificativa

Responda em formato JSON estruturado.
```

---

### 4.4 Módulo: Banco de Conteúdo (Swipe File)

#### 4.4.1 Funcionalidades

| Funcionalidade | Descrição | Prioridade |
|----------------|-----------|------------|
| **Salvar Hooks** | Biblioteca de ganchos que funcionam | Alta |
| **Salvar CTAs** | Calls to action efetivos | Alta |
| **Templates** | Estruturas de posts reutilizáveis | Média |
| **Citações** | Quotes e frases inspiracionais | Baixa |
| **Estatísticas** | Dados e números para usar em posts | Média |
| **Busca Inteligente** | Encontrar conteúdo por contexto | Média |

---

### 4.5 Módulo: Calendário de Conteúdo

#### 4.5.1 Funcionalidades

| Funcionalidade | Descrição | Prioridade |
|----------------|-----------|------------|
| **Visão Mensal** | Ver todos os posts agendados | Alta |
| **Drag & Drop** | Mover posts entre datas | Alta |
| **Multi-plataforma** | Ver todas as redes no mesmo calendário | Alta |
| **Placeholders** | Marcar datas sem post definido | Média |
| **Sugestões IA** | Recomendar o que postar e quando | Média |
| **Exportar** | Gerar planilha do calendário | Baixa |

---

### 4.6 Módulo: Dashboard e Analytics

#### 4.6.1 Métricas do Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│                         DASHBOARD                                │
└─────────────────────────────────────────────────────────────────┘

┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│ Posts Criados │ │ Posts        │ │ Concorrentes  │ │ Estudos       │
│    Este Mês   │ │ Agendados    │ │ Monitorados   │ │ Salvos        │
│      24       │ │     12       │ │      8        │ │     15        │
└───────────────┘ └───────────────┘ └───────────────┘ └───────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 📅 PRÓXIMOS POSTS AGENDADOS                                      │
│ ┌──────────────────────────────────────────────────────────────┐│
│ │ Hoje, 19h  │ Instagram │ Carrossel: 5 dicas de...           ││
│ │ Amanhã, 8h │ LinkedIn  │ Artigo: Como aumentar...           ││
│ │ Sex, 12h   │ Twitter   │ Thread: O que aprendi...           ││
│ └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 💡 SUGESTÕES DA IA                                               │
│ ┌──────────────────────────────────────────────────────────────┐│
│ │ • Você não postou Reels há 2 semanas. Considere criar um.   ││
│ │ • Concorrente X teve post viral sobre tema Y. Oportunidade? ││
│ │ • Seu engagement está 15% maior esta semana. Continue assim!││
│ └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 📊 USO DA IA ESTE MÊS                                            │
│ ┌──────────────────────────────────────────────────────────────┐│
│ │ Análises: 45 │ Tokens: 125K │ Custo estimado: $3.50          ││
│ │ ████████████████████░░░░░░░░ 67% do limite free tier         ││
│ └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Integrações com Gemini API

### 5.1 Configuração do Cliente

```typescript
// lib/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

// Configuração de modelos por tipo de tarefa
export const GEMINI_MODELS = {
  // Tarefas leves e rápidas
  lite: 'gemini-2.5-flash-lite',

  // Tarefas padrão (melhor custo-benefício)
  standard: 'gemini-2.5-flash',

  // Análises complexas
  advanced: 'gemini-2.5-pro',
} as const;

// Custo por 1M tokens (para estimativas)
export const TOKEN_COSTS = {
  'gemini-2.5-flash-lite': { input: 0.10, output: 0.40 },
  'gemini-2.5-flash': { input: 0.30, output: 2.50 },
  'gemini-2.5-pro': { input: 1.25, output: 10.00 },
};

// Mapeamento de tarefas para modelos
export const TASK_MODEL_MAP = {
  // Usar modelo lite
  'extract_hashtags': 'lite',
  'classify_content': 'lite',
  'summarize_short': 'lite',

  // Usar modelo standard
  'analyze_post': 'standard',
  'generate_content': 'standard',
  'analyze_competitor': 'standard',
  'suggest_improvements': 'standard',

  // Usar modelo advanced
  'deep_case_study': 'advanced',
  'strategy_planning': 'advanced',
  'comprehensive_audit': 'advanced',
} as const;

class GeminiClient {
  private client: GoogleGenerativeAI;

  constructor() {
    this.client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  }

  async analyze(
    task: keyof typeof TASK_MODEL_MAP,
    prompt: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ) {
    const modelTier = TASK_MODEL_MAP[task];
    const modelId = GEMINI_MODELS[modelTier];

    const model = this.client.getGenerativeModel({
      model: modelId,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 2048,
        responseMimeType: 'application/json',
      },
    });

    const result = await model.generateContent(prompt);
    const response = result.response;

    return {
      content: JSON.parse(response.text()),
      usage: {
        inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
      },
      model: modelId,
    };
  }
}

export const gemini = new GeminiClient();
```

### 5.2 Serviços de IA

```typescript
// services/ai/postAnalyzer.ts
import { gemini } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';

export interface PostAnalysisResult {
  score: number;
  hook_analysis: {
    is_strong: boolean;
    suggestions: string[];
  };
  cta_analysis: {
    has_cta: boolean;
    effectiveness: number;
    suggestions: string[];
  };
  hashtag_suggestions: string[];
  best_times: string[];
  predicted_engagement: 'low' | 'medium' | 'high';
  improvement_tips: string[];
}

export async function analyzePost(
  postContent: string,
  platform: string,
  context: {
    niche?: string;
    tone?: string;
    targetAudience?: string;
  }
): Promise<PostAnalysisResult> {
  const prompt = `
    Você é um especialista em marketing de conteúdo para redes sociais.

    CONTEXTO:
    - Plataforma: ${platform}
    - Nicho: ${context.niche || 'Não especificado'}
    - Tom desejado: ${context.tone || 'Profissional'}
    - Público-alvo: ${context.targetAudience || 'Não especificado'}

    POST PARA ANÁLISE:
    ${postContent}

    Analise o post e retorne um JSON com a seguinte estrutura:
    {
      "score": <número de 0 a 10>,
      "hook_analysis": {
        "is_strong": <boolean>,
        "suggestions": [<lista de sugestões>]
      },
      "cta_analysis": {
        "has_cta": <boolean>,
        "effectiveness": <número de 0 a 10>,
        "suggestions": [<lista de CTAs alternativos>]
      },
      "hashtag_suggestions": [<lista de 5-10 hashtags relevantes>],
      "best_times": [<lista de melhores horários para postar>],
      "predicted_engagement": <"low" | "medium" | "high">,
      "improvement_tips": [<lista de 3-5 dicas de melhoria>]
    }
  `;

  const result = await gemini.analyze('analyze_post', prompt);

  // Log de uso para controle de custos
  await supabase.from('ai_usage_logs').insert({
    model: result.model,
    prompt_category: 'post_analysis',
    input_tokens: result.usage.inputTokens,
    output_tokens: result.usage.outputTokens,
    cost_usd: calculateCost(result.model, result.usage),
  });

  return result.content as PostAnalysisResult;
}

// services/ai/competitorAnalyzer.ts
export async function analyzeCompetitorProfile(
  profile: {
    username: string;
    bio: string;
    followers: number;
    postsCount: number;
    recentPosts: string[];
  },
  platform: string
) {
  const prompt = `
    Analise o perfil deste concorrente no ${platform}:

    Username: @${profile.username}
    Bio: ${profile.bio}
    Seguidores: ${profile.followers}
    Total de posts: ${profile.postsCount}

    Últimos posts (resumo):
    ${profile.recentPosts.join('\n---\n')}

    Retorne um JSON com:
    {
      "content_pillars": [<pilares de conteúdo identificados com %>],
      "posting_frequency": "<frequência estimada>",
      "tone_analysis": "<descrição do tom de voz>",
      "hashtag_strategy": [<hashtags mais usadas>],
      "strengths": [<pontos fortes>],
      "weaknesses": [<pontos fracos>],
      "opportunities": [<oportunidades que você pode explorar>]
    }
  `;

  return gemini.analyze('analyze_competitor', prompt);
}

// services/ai/caseStudyAnalyzer.ts
export async function analyzeCaseStudy(
  caseStudy: {
    title: string;
    content: string;
    source: string;
  },
  myContext: {
    business: string;
    niche: string;
    audience: string;
  }
) {
  const prompt = `
    Analise este estudo de caso e extraia insights aplicáveis:

    ESTUDO DE CASO:
    Título: ${caseStudy.title}
    Fonte: ${caseStudy.source}
    Conteúdo: ${caseStudy.content}

    MEU CONTEXTO:
    Negócio: ${myContext.business}
    Nicho: ${myContext.niche}
    Público: ${myContext.audience}

    Retorne um JSON com:
    {
      "summary": "<resumo executivo em 150 palavras>",
      "key_insights": [<3-5 insights principais>],
      "lessons_learned": [<3-5 lições>],
      "actionable_items": [
        {
          "action": "<ação específica>",
          "effort": "<low|medium|high>",
          "impact": "<low|medium|high>"
        }
      ],
      "content_ideas": [
        {
          "title": "<título do post>",
          "hook": "<gancho sugerido>",
          "format": "<formato: carrossel/reels/texto/etc>"
        }
      ],
      "relevance_score": <1-10>
    }
  `;

  // Usar modelo avançado para análises profundas
  return gemini.analyze('deep_case_study', prompt);
}
```

---

## 6. API Endpoints

### 6.1 Estrutura de Rotas

```
/api
├── /auth
│   ├── POST /login
│   ├── POST /register
│   ├── POST /logout
│   └── GET  /me
│
├── /workspaces
│   ├── GET    /                    # Listar workspaces
│   ├── POST   /                    # Criar workspace
│   ├── GET    /:id                 # Detalhes do workspace
│   ├── PATCH  /:id                 # Atualizar workspace
│   └── DELETE /:id                 # Deletar workspace
│
├── /posts
│   ├── GET    /                    # Listar posts (com filtros)
│   ├── POST   /                    # Criar post
│   ├── GET    /:id                 # Detalhes do post
│   ├── PATCH  /:id                 # Atualizar post
│   ├── DELETE /:id                 # Deletar post
│   ├── POST   /:id/analyze         # Analisar post com IA
│   ├── POST   /:id/duplicate       # Duplicar post
│   └── GET    /:id/versions        # Histórico de versões
│
├── /competitors
│   ├── GET    /                    # Listar concorrentes
│   ├── POST   /                    # Adicionar concorrente
│   ├── GET    /:id                 # Detalhes do concorrente
│   ├── PATCH  /:id                 # Atualizar concorrente
│   ├── DELETE /:id                 # Remover concorrente
│   ├── POST   /:id/analyze         # Analisar perfil com IA
│   └── GET    /:id/posts           # Posts salvos do concorrente
│
├── /competitor-posts
│   ├── POST   /                    # Salvar post de concorrente
│   ├── GET    /:id                 # Detalhes do post
│   ├── DELETE /:id                 # Remover post salvo
│   └── POST   /:id/analyze         # Analisar post com IA
│
├── /case-studies
│   ├── GET    /                    # Listar estudos
│   ├── POST   /                    # Adicionar estudo
│   ├── POST   /import-url          # Importar de URL
│   ├── GET    /:id                 # Detalhes do estudo
│   ├── PATCH  /:id                 # Atualizar estudo
│   ├── DELETE /:id                 # Remover estudo
│   ├── POST   /:id/analyze         # Analisar com IA
│   └── POST   /:id/generate-posts  # Gerar posts a partir do estudo
│
├── /content-bank
│   ├── GET    /                    # Listar conteúdos
│   ├── POST   /                    # Adicionar conteúdo
│   ├── GET    /:id                 # Detalhes
│   ├── PATCH  /:id                 # Atualizar
│   └── DELETE /:id                 # Remover
│
├── /calendar
│   ├── GET    /                    # Obter calendário (mês/semana)
│   ├── POST   /                    # Adicionar item ao calendário
│   ├── PATCH  /:id                 # Mover/atualizar item
│   └── DELETE /:id                 # Remover do calendário
│
├── /analytics
│   ├── GET    /dashboard           # Métricas do dashboard
│   ├── GET    /ai-usage            # Uso da IA (tokens, custos)
│   └── GET    /content-stats       # Estatísticas de conteúdo
│
└── /ai
    ├── POST   /analyze-post        # Análise rápida de post
    ├── POST   /suggest-hashtags    # Sugerir hashtags
    ├── POST   /generate-hooks      # Gerar ganchos
    ├── POST   /generate-cta        # Gerar CTAs
    └── POST   /improve-content     # Melhorar conteúdo
```

### 6.2 Exemplo de Implementação (Next.js App Router)

```typescript
// app/api/posts/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const supabase = createClient();

  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get('workspace_id');
  const status = searchParams.get('status');
  const platformId = searchParams.get('platform_id');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  let query = supabase
    .from('posts')
    .select(`
      *,
      platform:platforms(*),
      category:categories(*)
    `)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (status) query = query.eq('status', status);
  if (platformId) query = query.eq('platform_id', platformId);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const body = await request.json();

  const { data, error } = await supabase
    .from('posts')
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}

// app/api/posts/[id]/analyze/route.ts
import { analyzePost } from '@/services/ai/postAnalyzer';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  // Buscar o post
  const { data: post, error } = await supabase
    .from('posts')
    .select('*, platform:platforms(*)')
    .eq('id', params.id)
    .single();

  if (error || !post) {
    return NextResponse.json({ error: 'Post não encontrado' }, { status: 404 });
  }

  // Buscar configurações do workspace
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('settings')
    .eq('id', post.workspace_id)
    .single();

  // Analisar com IA
  const analysis = await analyzePost(
    post.content,
    post.platform?.name || 'Instagram',
    {
      niche: workspace?.settings?.niche,
      tone: workspace?.settings?.content_tone,
      targetAudience: workspace?.settings?.target_audience,
    }
  );

  // Salvar análise no post
  await supabase
    .from('posts')
    .update({ ai_analysis: analysis })
    .eq('id', params.id);

  return NextResponse.json({ data: analysis });
}
```

---

## 7. Interface do Usuário

### 7.1 Estrutura de Páginas

```
/
├── /login
├── /register
├── /dashboard                      # Dashboard principal
├── /posts
│   ├── /                          # Lista de posts/ideias
│   ├── /new                       # Criar novo post
│   └── /[id]                      # Editar post
├── /competitors
│   ├── /                          # Lista de concorrentes
│   ├── /new                       # Adicionar concorrente
│   └── /[id]                      # Detalhes do concorrente
├── /case-studies
│   ├── /                          # Lista de estudos
│   ├── /new                       # Adicionar estudo
│   └── /[id]                      # Detalhes do estudo
├── /content-bank                   # Banco de conteúdo
├── /calendar                       # Calendário de conteúdo
├── /analytics                      # Relatórios e métricas
└── /settings                       # Configurações
    ├── /profile
    ├── /workspace
    └── /ai                        # Configurações de IA
```

### 7.2 Componentes Principais

```
components/
├── layout/
│   ├── Sidebar.tsx
│   ├── Header.tsx
│   └── MainLayout.tsx
│
├── posts/
│   ├── PostCard.tsx
│   ├── PostEditor.tsx
│   ├── PostPreview.tsx
│   ├── HashtagInput.tsx
│   ├── MediaUploader.tsx
│   └── AIAnalysisPanel.tsx
│
├── competitors/
│   ├── CompetitorCard.tsx
│   ├── CompetitorProfile.tsx
│   ├── CompetitorPostCard.tsx
│   └── CompetitorAnalysis.tsx
│
├── case-studies/
│   ├── CaseStudyCard.tsx
│   ├── CaseStudyViewer.tsx
│   ├── InsightsPanel.tsx
│   └── ContentIdeasList.tsx
│
├── calendar/
│   ├── CalendarView.tsx
│   ├── CalendarDay.tsx
│   └── CalendarItem.tsx
│
├── content-bank/
│   ├── ContentBankGrid.tsx
│   ├── ContentItem.tsx
│   └── ContentSearch.tsx
│
├── ai/
│   ├── AIAnalysisCard.tsx
│   ├── AISuggestions.tsx
│   ├── AILoadingState.tsx
│   └── TokenUsageBar.tsx
│
└── ui/
    ├── Button.tsx
    ├── Input.tsx
    ├── Modal.tsx
    ├── Tabs.tsx
    └── ... (shadcn/ui components)
```

---

## 8. Fluxos de Trabalho Automatizados

### 8.1 Fluxo: Ideia → Post Publicável

```mermaid
graph TD
    A[Usuário digita ideia] --> B[Salvar como rascunho]
    B --> C{Análise automática IA}
    C --> D[Gerar sugestões]
    D --> E[Exibir score e melhorias]
    E --> F{Usuário edita?}
    F -->|Sim| C
    F -->|Não| G[Marcar como pronto]
    G --> H[Agendar ou publicar]
```

### 8.2 Fluxo: Análise de Concorrente

```mermaid
graph TD
    A[Adicionar perfil] --> B[Buscar dados básicos]
    B --> C[Usuário salva posts]
    C --> D{Analisar com IA?}
    D -->|Sim| E[Análise do perfil]
    D -->|Sim| F[Análise dos posts]
    E --> G[Gerar insights]
    F --> G
    G --> H[Sugerir ações]
    H --> I[Criar posts inspirados]
```

### 8.3 Fluxo: Estudo de Caso → Conteúdo

```mermaid
graph TD
    A[Importar estudo] --> B[IA extrai insights]
    B --> C[Gerar ações aplicáveis]
    C --> D[Gerar ideias de posts]
    D --> E{Usuário seleciona ideia}
    E --> F[Criar post completo]
    F --> G[Editar e refinar]
    G --> H[Agendar]
```

---

## 9. Estimativa de Custos

### 9.1 Custos Fixos Mensais

| Item | Custo Estimado | Notas |
|------|----------------|-------|
| Supabase (Free Tier) | $0 | Até 500MB DB, 1GB storage |
| Supabase (Pro) | $25/mês | Se precisar de mais recursos |
| Vercel (Hobby) | $0 | Deploy gratuito |
| Vercel (Pro) | $20/mês | Se precisar de mais |
| Domínio | ~$12/ano | Opcional |

### 9.2 Custos Variáveis (Gemini API)

| Cenário | Análises/mês | Tokens estimados | Custo estimado |
|---------|--------------|------------------|----------------|
| Leve | 50-100 | ~500K | $1-3 |
| Moderado | 200-500 | ~2M | $5-15 |
| Intensivo | 1000-2000 | ~10M | $25-75 |

### 9.3 Custo Total Estimado

| Cenário | Mensal | Anual |
|---------|--------|-------|
| MVP (gratuito) | $0-5 | $0-60 |
| Uso normal | $25-50 | $300-600 |
| Uso intensivo | $50-100 | $600-1200 |

---

## 10. Roadmap de Desenvolvimento

### Fase 1: MVP (4-6 semanas)

**Objetivo:** Sistema funcional básico

- [ ] Setup do projeto (Next.js + Supabase + Gemini)
- [ ] Autenticação e workspaces
- [ ] CRUD de posts/ideias
- [ ] Análise básica de posts com IA
- [ ] Interface minimalista funcional

**Entregáveis:**
- Criar, editar e organizar posts
- Análise de IA básica (score, hashtags)
- Dashboard simples

### Fase 2: Análise de Concorrentes (3-4 semanas)

**Objetivo:** Monitoramento de concorrentes

- [ ] CRUD de concorrentes/referências
- [ ] Salvar posts de concorrentes manualmente
- [ ] Análise de perfil com IA
- [ ] Análise de posts com IA
- [ ] Swipe file básico

**Entregáveis:**
- Cadastrar e monitorar perfis
- Salvar e analisar posts
- Extrair insights automaticamente

### Fase 3: Estudos de Caso (2-3 semanas)

**Objetivo:** Geração de material rico

- [ ] CRUD de estudos de caso
- [ ] Importação de URLs
- [ ] Análise profunda com IA
- [ ] Geração de posts a partir de estudos
- [ ] Biblioteca de insights

**Entregáveis:**
- Importar e analisar estudos
- Gerar conteúdo derivado
- Organizar aprendizados

### Fase 4: Calendário e Planejamento (2-3 semanas)

**Objetivo:** Organização de conteúdo

- [ ] Calendário visual
- [ ] Agendamento de posts
- [ ] Sugestões de horários
- [ ] Visão multi-plataforma
- [ ] Drag & drop

**Entregáveis:**
- Calendário funcional
- Agendamento de posts
- Visão consolidada

### Fase 5: Polish e Otimizações (2-3 semanas)

**Objetivo:** Refinamento geral

- [ ] Melhorias de UX
- [ ] Otimização de prompts de IA
- [ ] Dashboard com métricas
- [ ] Controle de uso de tokens
- [ ] Documentação

**Entregáveis:**
- Sistema polido
- Métricas de uso
- Documentação completa

### Fase 6: Futuro (Backlog)

- [ ] Integração com APIs das redes sociais
- [ ] Publicação automática
- [ ] Métricas reais de posts
- [ ] Notificações e alertas
- [ ] App mobile
- [ ] Colaboração em equipe
- [ ] Relatórios avançados

---

## 11. Considerações Técnicas

### 11.1 Segurança

- **API Keys:** Todas as chaves em variáveis de ambiente
- **RLS:** Row Level Security ativo em todas as tabelas
- **Rate Limiting:** Implementar limites de requisições
- **Sanitização:** Validar todos os inputs
- **HTTPS:** Forçar conexões seguras

### 11.2 Performance

- **Caching:** Cache de análises de IA para evitar re-processamento
- **Lazy Loading:** Carregar dados sob demanda
- **Paginação:** Limitar resultados por página
- **Otimização de Imagens:** Usar next/image

### 11.3 Escalabilidade

- **Edge Functions:** Usar Supabase Edge Functions para tarefas pesadas
- **Background Jobs:** Processar análises em background
- **CDN:** Servir assets via CDN

### 11.4 Monitoramento

- **Logs:** Logar todas as chamadas de IA
- **Custos:** Monitorar tokens consumidos
- **Erros:** Capturar e alertar erros
- **Métricas:** Dashboard de uso interno

---

## 12. Próximos Passos

1. **Validar documento** - Revisar e aprovar especificações
2. **Setup inicial** - Criar repositório e configurar ambiente
3. **Design UI/UX** - Criar wireframes e protótipos
4. **Desenvolvimento MVP** - Iniciar implementação
5. **Testes** - Validar funcionalidades
6. **Deploy** - Publicar versão inicial

---

## 13. Recursos e Referências

### APIs e Documentação
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)
- [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)

### Bibliotecas Recomendadas
- `@google/generative-ai` - Cliente oficial Gemini
- `@supabase/supabase-js` - Cliente Supabase
- `shadcn/ui` - Componentes UI
- `react-query` - Gerenciamento de estado server
- `zod` - Validação de schemas
- `date-fns` - Manipulação de datas
- `lucide-react` - Ícones

---

**Documento criado em:** Dezembro 2025
**Versão:** 1.0
**Status:** Aguardando aprovação
