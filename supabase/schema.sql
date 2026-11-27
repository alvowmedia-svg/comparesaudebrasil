-- ==============================================================================
-- COMPARA SAÚDE BRASIL - SCHEMA DE BANCO DE DADOS & SEGURANÇA (SUPABASE POSTGRES)
-- ==============================================================================
-- Execute este script completo no "SQL Editor" do seu painel do Supabase.
-- Ele cria com segurança todas as tabelas, índices de alta performance,
-- políticas de controle de acesso (RLS), bucket de armazenamento e seed inicial.
-- ==============================================================================

-- 1. Habilitar extensão de UUID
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

CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads (status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads (email);
CREATE INDEX IF NOT EXISTS idx_leads_state_uf ON public.leads (state_uf);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir inserção pública de leads"
ON public.leads FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Permitir leitura apenas para admins autenticados"
ON public.leads FOR SELECT TO authenticated USING (true);

CREATE POLICY "Permitir atualização apenas para admins autenticados"
ON public.leads FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Permitir exclusão apenas para admins autenticados"
ON public.leads FOR DELETE TO authenticated USING (true);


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

CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON public.blog_posts (slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON public.blog_posts (status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON public.blog_posts (category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_created_at ON public.blog_posts (created_at DESC);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir leitura pública de artigos publicados"
ON public.blog_posts FOR SELECT TO anon, authenticated USING (status = 'published');

CREATE POLICY "Permitir leitura irrestrita para admins"
ON public.blog_posts FOR SELECT TO authenticated USING (true);

CREATE POLICY "Permitir inserção de artigos para admins"
ON public.blog_posts FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Permitir atualização de artigos para admins"
ON public.blog_posts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Permitir exclusão de artigos para admins"
ON public.blog_posts FOR DELETE TO authenticated USING (true);


-- ------------------------------------------------------------------------------
-- 4. BUCKET DE ARMAZENAMENTO PARA IMAGENS DO BLOG (Supabase Storage)
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-covers', 'blog-covers', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Permitir leitura pública das imagens de capa"
ON storage.objects FOR SELECT TO public USING (bucket_id = 'blog-covers');

CREATE POLICY "Permitir upload apenas para usuários autenticados"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'blog-covers');

CREATE POLICY "Permitir alteração e exclusão para usuários autenticados"
ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'blog-covers');


-- ------------------------------------------------------------------------------
-- 5. TABELA DE PLANOS DE SAÚDE (health_plans - Preços das 10 Faixas ANS em JSONB)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operator_name VARCHAR(150) NOT NULL, -- Ex: Porto Saúde, Bradesco Saúde, Amil, SulAmérica
    plan_name VARCHAR(255) NOT NULL,
    contract_type VARCHAR(50) NOT NULL DEFAULT 'empresarial', -- 'empresarial', 'adesao', 'individual'
    accommodation VARCHAR(50) NOT NULL DEFAULT 'apartamento', -- 'enfermaria', 'apartamento'
    copay VARCHAR(50) NOT NULL DEFAULT 'com_coparticipacao', -- 'com_coparticipacao', 'sem_coparticipacao'
    coverage_scope VARCHAR(50) NOT NULL DEFAULT 'nacional', -- 'regional', 'estadual', 'nacional'
    has_reimbursement BOOLEAN NOT NULL DEFAULT false,
    served_states TEXT[] DEFAULT ARRAY['RJ', 'SP']::TEXT[],
    served_cities TEXT[] DEFAULT ARRAY[]::TEXT[],
    age_prices JSONB NOT NULL, -- {"00-18": 250.00, "19-23": 310.00, ..., "59+": 1490.00}
    highlights TEXT[] DEFAULT ARRAY[]::TEXT[],
    priority_tags TEXT[] DEFAULT ARRAY['custo_beneficio']::TEXT[],
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_health_plans_operator ON public.health_plans (operator_name);
CREATE INDEX IF NOT EXISTS idx_health_plans_active ON public.health_plans (is_active);
CREATE INDEX IF NOT EXISTS idx_health_plans_states ON public.health_plans USING GIN (served_states);

ALTER TABLE public.health_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura pública de planos ativos"
ON public.health_plans FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Gerenciamento completo de planos para admins"
ON public.health_plans FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ------------------------------------------------------------------------------
-- 6. TABELA DE REDE CREDENCIADA (plan_network_units - Hospitais, Clínicas e Labs)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.plan_network_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id UUID REFERENCES public.health_plans(id) ON DELETE CASCADE,
    operator_name VARCHAR(150) NOT NULL,
    unit_name VARCHAR(255) NOT NULL,
    unit_type VARCHAR(50) NOT NULL DEFAULT 'hospital', -- 'hospital', 'clinica', 'laboratorio'
    services TEXT[] DEFAULT ARRAY['Pronto-Socorro', 'Internação']::TEXT[],
    neighborhood VARCHAR(150),
    city VARCHAR(100) NOT NULL,
    state_uf VARCHAR(2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_network_city_uf ON public.plan_network_units (city, state_uf);
CREATE INDEX IF NOT EXISTS idx_network_plan_id ON public.plan_network_units (plan_id);
CREATE INDEX IF NOT EXISTS idx_network_unit_name ON public.plan_network_units (unit_name);

ALTER TABLE public.plan_network_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura pública da rede credenciada"
ON public.plan_network_units FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Gerenciamento da rede credenciada para admins"
ON public.plan_network_units FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ------------------------------------------------------------------------------
-- 7. SEED INICIAL DE EXEMPLO (Planos de Referência com as 10 Faixas ANS em JSONB)
-- ------------------------------------------------------------------------------
INSERT INTO public.health_plans (
    id, operator_name, plan_name, contract_type, accommodation, copay, coverage_scope, has_reimbursement, served_states, age_prices, highlights, priority_tags, is_active
) VALUES 
(
    'a1b2c3d4-0001-4000-8000-000000000001',
    'Porto Saúde',
    'Porto Saúde Prata Mais',
    'empresarial',
    'apartamento',
    'com_coparticipacao',
    'nacional',
    true,
    ARRAY['SP', 'RJ', 'MG', 'PR', 'RS', 'DF']::TEXT[],
    '{"00-18": 285.00, "19-23": 328.00, "24-28": 376.00, "29-33": 441.00, "34-38": 518.00, "39-43": 632.00, "44-48": 798.00, "49-53": 1012.00, "54-58": 1268.00, "59+": 1667.00}'::JSONB,
    ARRAY['Ampla rede credenciada com hospitais de ponta', 'Reembolso de consultas em até 48h', 'Telemedicina Albert Einstein 24h', 'Descontos de até 30% em farmácias']::TEXT[],
    ARRAY['custo_beneficio', 'mais_cotado']::TEXT[],
    true
),
(
    'a1b2c3d4-0002-4000-8000-000000000002',
    'Bradesco Saúde',
    'Bradesco Saúde Efetivo Plus',
    'empresarial',
    'apartamento',
    'com_coparticipacao',
    'nacional',
    true,
    ARRAY['SP', 'RJ', 'MG', 'PR', 'SC', 'RS', 'BA', 'PE', 'DF']::TEXT[],
    '{"00-18": 298.00, "19-23": 342.00, "24-28": 393.00, "29-33": 461.00, "34-38": 542.00, "39-43": 661.00, "44-48": 834.00, "49-53": 1058.00, "54-58": 1326.00, "59+": 1743.00}'::JSONB,
    ARRAY['Rede D''Or, BP Mirante e Nove de Julho', 'Líder nacional em satisfação atuarial', 'Reembolso para todas as especialidades médicas']::TEXT[],
    ARRAY['rede_premium', 'alta_reputacao']::TEXT[],
    true
),
(
    'a1b2c3d4-0003-4000-8000-000000000003',
    'Amil Saúde',
    'Amil Fácil S80 SP/RJ',
    'empresarial',
    'enfermaria',
    'com_coparticipacao',
    'regional',
    false,
    ARRAY['SP', 'RJ']::TEXT[],
    '{"00-18": 178.00, "19-23": 204.00, "24-28": 235.00, "29-33": 275.00, "34-38": 324.00, "39-43": 395.00, "44-48": 498.00, "49-53": 632.00, "54-58": 792.00, "59+": 1041.00}'::JSONB,
    ARRAY['Excelente custo-benefício para cidades estratégicas', 'Acesso ilimitado ao Amil Espaço Saúde', 'Telemedicina Amil 24h sem carência']::TEXT[],
    ARRAY['economico', 'melhor_preco']::TEXT[],
    true
)
ON CONFLICT (id) DO NOTHING;

-- Seed inicial de unidades hospitalares vinculadas
INSERT INTO public.plan_network_units (
    plan_id, operator_name, unit_name, unit_type, services, neighborhood, city, state_uf
) VALUES
(
    'a1b2c3d4-0001-4000-8000-000000000001',
    'Porto Saúde',
    'Hospital Alemão Oswaldo Cruz',
    'hospital',
    ARRAY['Pronto-Socorro', 'Internação', 'Maternidade', 'UTI']::TEXT[],
    'Paraíso',
    'São Paulo',
    'SP'
),
(
    'a1b2c3d4-0001-4000-8000-000000000001',
    'Porto Saúde',
    'Hospital Copa Star',
    'hospital',
    ARRAY['Pronto-Socorro', 'Cirurgia Cardíaca', 'Internação VIP']::TEXT[],
    'Copacabana',
    'Rio de Janeiro',
    'RJ'
),
(
    'a1b2c3d4-0002-4000-8000-000000000002',
    'Bradesco Saúde',
    'Hospital Nove de Julho',
    'hospital',
    ARRAY['Pronto-Socorro 24h', 'Centro Cirúrgico Robótico', 'Internação']::TEXT[],
    'Cerqueira César',
    'São Paulo',
    'SP'
),
(
    'a1b2c3d4-0002-4000-8000-000000000002',
    'Bradesco Saúde',
    'Hospital Barra D''Or',
    'hospital',
    ARRAY['Pronto-Socorro Adulto e Pediátrico', 'Maternidade', 'UTI Neonatal']::TEXT[],
    'Barra da Tijuca',
    'Rio de Janeiro',
    'RJ'
)
ON CONFLICT DO NOTHING;
