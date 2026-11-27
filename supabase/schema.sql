-- ==============================================================================
-- COMPARA SAÚDE BRASIL - SCHEMA DE BANCO DE DADOS & SEGURANÇA (SUPABASE POSTGRES)
-- ==============================================================================
-- Execute este script completo no "SQL Editor" do seu painel do Supabase.
-- Ele cria com segurança todas as tabelas, índices de alta performance,
-- políticas de controle de acesso (RLS) e o bucket de armazenamento para imagens.
-- ==============================================================================

-- 1. Habilitar extensão de UUID (geralmente ativa por padrão no Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 2. TABELA DE LEADS & COTAÇÕES (leads)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state_uf VARCHAR(2) NOT NULL,
    lives_count INTEGER NOT NULL DEFAULT 1,
    age_brackets_summary TEXT,
    contract_type VARCHAR(50) NOT NULL DEFAULT 'empresarial', -- 'empresarial' | 'individual' | 'adesao'
    accommodation VARCHAR(50) NOT NULL DEFAULT 'apartamento',  -- 'apartamento' | 'enfermaria'
    copay VARCHAR(50) NOT NULL DEFAULT 'com_coparticipacao',   -- 'com_coparticipacao' | 'sem_coparticipacao'
    plan_id VARCHAR(100),
    plan_name VARCHAR(255),
    operator_name VARCHAR(150),
    estimated_price NUMERIC(10, 2),
    price_range_min NUMERIC(10, 2),
    price_range_max NUMERIC(10, 2),
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'novo', -- 'novo' | 'em_atendimento' | 'proposta_enviada' | 'fechado' | 'perdido'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Índices de performance para busca e filtros rápidos no painel admin
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads (status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads (email);
CREATE INDEX IF NOT EXISTS idx_leads_state_uf ON public.leads (state_uf);

-- Ativar RLS (Row Level Security) na tabela leads
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Política 1: Qualquer usuário anônimo na landing page pode ENVIAR um lead (INSERT)
CREATE POLICY "Permitir inserção pública de leads anônimos"
ON public.leads
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Política 2: Apenas usuários autenticados (Admin) podem LER todos os leads
CREATE POLICY "Permitir leitura de leads apenas para admins autenticados"
ON public.leads
FOR SELECT
TO authenticated
USING (true);

-- Política 3: Apenas usuários autenticados (Admin) podem ATUALIZAR status e notas de leads
CREATE POLICY "Permitir atualização de leads apenas para admins autenticados"
ON public.leads
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Política 4: Apenas usuários autenticados (Admin) podem EXCLUIR leads
CREATE POLICY "Permitir exclusão de leads apenas para admins autenticados"
ON public.leads
FOR DELETE
TO authenticated
USING (true);


-- ------------------------------------------------------------------------------
-- 3. TABELA DE ARTIGOS DO BLOG (blog_posts)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    slug VARCHAR(300) UNIQUE NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Regras ANS',
    tags TEXT[] DEFAULT ARRAY['Planos de Saúde', 'ANS']::TEXT[],
    cover_image TEXT NOT NULL,
    author_name VARCHAR(150) NOT NULL DEFAULT 'Equipe Editorial ComparaSaúde',
    author_role VARCHAR(150) NOT NULL DEFAULT 'Especialista em Saúde Suplementar',
    read_time VARCHAR(50) NOT NULL DEFAULT '5 min de leitura',
    status VARCHAR(50) NOT NULL DEFAULT 'published', -- 'published' | 'draft'
    meta_title VARCHAR(255),
    meta_description VARCHAR(300),
    focus_keyword VARCHAR(150),
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Índices de performance para carregar artigos rapidamente
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON public.blog_posts (slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON public.blog_posts (status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON public.blog_posts (category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_created_at ON public.blog_posts (created_at DESC);

-- Ativar RLS na tabela blog_posts
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Política 1: Qualquer visitante anônimo pode LER posts que estejam marcados como 'published'
CREATE POLICY "Permitir leitura pública de artigos publicados"
ON public.blog_posts
FOR SELECT
TO anon, authenticated
USING (status = 'published');

-- Política 2: Usuários autenticados (Admin) podem LER todos os artigos (incluindo rascunhos)
CREATE POLICY "Permitir leitura irrestrita para admins autenticados"
ON public.blog_posts
FOR SELECT
TO authenticated
USING (true);

-- Política 3: Usuários autenticados (Admin) podem CRIAR novos artigos
CREATE POLICY "Permitir inserção de artigos para admins autenticados"
ON public.blog_posts
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Política 4: Usuários autenticados (Admin) podem ATUALIZAR artigos existentes
CREATE POLICY "Permitir atualização de artigos para admins autenticados"
ON public.blog_posts
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Política 5: Usuários autenticados (Admin) podem EXCLUIR artigos
CREATE POLICY "Permitir exclusão de artigos para admins autenticados"
ON public.blog_posts
FOR DELETE
TO authenticated
USING (true);


-- ------------------------------------------------------------------------------
-- 4. BUCKET DE ARMAZENAMENTO PARA IMAGENS DO BLOG (Supabase Storage)
-- ------------------------------------------------------------------------------
-- Cria o bucket público "blog-covers" para upload de imagens de capa e ilustrações
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-covers', 'blog-covers', true)
ON CONFLICT (id) DO NOTHING;

-- Política de leitura pública para o bucket de imagens
CREATE POLICY "Permitir leitura pública das imagens de capa"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'blog-covers');

-- Política de upload restrita a usuários autenticados
CREATE POLICY "Permitir upload de capas apenas para usuários autenticados"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'blog-covers');

-- Política de alteração/exclusão de imagens para usuários autenticados
CREATE POLICY "Permitir alteração e exclusão de capas para usuários autenticados"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'blog-covers');
