import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BlogPost, Lead, LeadStatus, AdminUser, HealthPlanDB, PlanNetworkUnitDB } from '../types/database';

// Environment variable retrieval with trimming and quote stripping
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^["']|["']$/g, '');

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    (supabaseAnonKey.startsWith('sb_publishable_') || supabaseAnonKey.length > 20)
  );
};

export const getSupabaseStatus = () => {
  return {
    configured: isSupabaseConfigured(),
    url: supabaseUrl ? supabaseUrl.replace(/^(https:\/\/[^.]+).*/, '$1...supabase.co') : 'Não configurado',
  };
};

// Create client or null
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// LocalStorage persistence keys for seamless fallback / demo
const STORAGE_KEYS = {
  LEADS: 'comparesaude_leads_v1',
  POSTS: 'comparesaude_posts_v1',
  ADMIN_SESSION: 'comparesaude_admin_session_v1',
  HEALTH_PLANS: 'comparesaude_health_plans_v1',
  NETWORK_UNITS: 'comparesaude_network_units_v1',
  RECOVERY_DRAFT: 'comparesaude_post_recovery_draft',
};

// Initial health plans seed in local storage
const getInitialHealthPlans = (): HealthPlanDB[] => {
  return [
    {
      id: 'a1b2c3d4-0001-4000-8000-000000000001',
      operator_name: 'Porto Saúde',
      plan_name: 'Porto Saúde Prata Mais',
      contract_type: 'empresarial',
      accommodation: 'apartamento',
      copay: 'com_coparticipacao',
      coverage_scope: 'nacional',
      has_reimbursement: true,
      served_states: ['SP', 'RJ', 'MG', 'PR', 'RS', 'DF'],
      served_cities: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba', 'Porto Alegre', 'Brasília'],
      age_prices: {
        '00-18': 285.0,
        '19-23': 328.0,
        '24-28': 376.0,
        '29-33': 441.0,
        '34-38': 518.0,
        '39-43': 632.0,
        '44-48': 798.0,
        '49-53': 1012.0,
        '54-58': 1268.0,
        '59+': 1667.0,
      },
      highlights: [
        'Ampla rede credenciada com hospitais de ponta',
        'Reembolso de consultas em até 48h',
        'Telemedicina Albert Einstein 24h',
        'Descontos de até 30% em farmácias conveniadas',
      ],
      priority_tags: ['custo_beneficio', 'mais_cotado'],
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 'a1b2c3d4-0002-4000-8000-000000000002',
      operator_name: 'Bradesco Saúde',
      plan_name: 'Bradesco Saúde Efetivo Plus',
      contract_type: 'empresarial',
      accommodation: 'apartamento',
      copay: 'com_coparticipacao',
      coverage_scope: 'nacional',
      has_reimbursement: true,
      served_states: ['SP', 'RJ', 'MG', 'PR', 'SC', 'RS', 'BA', 'PE', 'DF'],
      served_cities: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Salvador', 'Recife', 'Brasília'],
      age_prices: {
        '00-18': 298.0,
        '19-23': 342.0,
        '24-28': 393.0,
        '29-33': 461.0,
        '34-38': 542.0,
        '39-43': 661.0,
        '44-48': 834.0,
        '49-53': 1058.0,
        '54-58': 1326.0,
        '59+': 1743.0,
      },
      highlights: [
        'Rede D\'Or, BP Mirante e Nove de Julho',
        'Líder nacional em satisfação atuarial',
        'Reembolso para todas as especialidades médicas',
        'Acesso aos laboratórios Fleury e Delboni',
      ],
      priority_tags: ['rede_premium', 'alta_reputacao'],
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 'a1b2c3d4-0003-4000-8000-000000000003',
      operator_name: 'Amil Saúde',
      plan_name: 'Amil Fácil S80 SP/RJ',
      contract_type: 'empresarial',
      accommodation: 'enfermaria',
      copay: 'com_coparticipacao',
      coverage_scope: 'regional',
      has_reimbursement: false,
      served_states: ['SP', 'RJ'],
      served_cities: ['São Paulo', 'Campinas', 'Rio de Janeiro', 'Niterói'],
      age_prices: {
        '00-18': 178.0,
        '19-23': 204.0,
        '24-28': 235.0,
        '29-33': 275.0,
        '34-38': 324.0,
        '39-43': 395.0,
        '44-48': 498.0,
        '49-53': 632.0,
        '54-58': 792.0,
        '59+': 1041.0,
      },
      highlights: [
        'Excelente custo-benefício para cidades estratégicas',
        'Acesso ilimitado ao Amil Espaço Saúde',
        'Telemedicina Amil 24h sem carência',
      ],
      priority_tags: ['economico', 'melhor_preco'],
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ];
};

// Initial network units seed
const getInitialNetworkUnits = (): PlanNetworkUnitDB[] => {
  return [
    {
      id: 'net-1',
      plan_id: 'a1b2c3d4-0001-4000-8000-000000000001',
      operator_name: 'Porto Saúde',
      unit_name: 'Hospital Alemão Oswaldo Cruz',
      unit_type: 'hospital',
      services: ['Pronto-Socorro', 'Internação', 'Maternidade', 'UTI'],
      neighborhood: 'Paraíso',
      city: 'São Paulo',
      state_uf: 'SP',
      created_at: new Date().toISOString(),
    },
    {
      id: 'net-2',
      plan_id: 'a1b2c3d4-0001-4000-8000-000000000001',
      operator_name: 'Porto Saúde',
      unit_name: 'Hospital Copa Star',
      unit_type: 'hospital',
      services: ['Pronto-Socorro', 'Cirurgia Cardíaca', 'Internação VIP'],
      neighborhood: 'Copacabana',
      city: 'Rio de Janeiro',
      state_uf: 'RJ',
      created_at: new Date().toISOString(),
    },
    {
      id: 'net-3',
      plan_id: 'a1b2c3d4-0002-4000-8000-000000000002',
      operator_name: 'Bradesco Saúde',
      unit_name: 'Hospital Nove de Julho',
      unit_type: 'hospital',
      services: ['Pronto-Socorro 24h', 'Centro Cirúrgico Robótico', 'Internação'],
      neighborhood: 'Cerqueira César',
      city: 'São Paulo',
      state_uf: 'SP',
      created_at: new Date().toISOString(),
    },
    {
      id: 'net-4',
      plan_id: 'a1b2c3d4-0002-4000-8000-000000000002',
      operator_name: 'Bradesco Saúde',
      unit_name: 'Hospital Barra D\'Or',
      unit_type: 'hospital',
      services: ['Pronto-Socorro Adulto e Pediátrico', 'Maternidade', 'UTI Neonatal'],
      neighborhood: 'Barra da Tijuca',
      city: 'Rio de Janeiro',
      state_uf: 'RJ',
      created_at: new Date().toISOString(),
    },
  ];
};

// Helper for initial leads seed in local storage
const getInitialLeads = (): Lead[] => {
  return [
    {
      id: 'lead-1',
      name: 'Carlos Eduardo Silva',
      phone: '(11) 98765-4321',
      email: 'carlos.eduardo@empresa.com.br',
      city: 'São Paulo',
      state_uf: 'SP',
      lives_count: 3,
      age_brackets_summary: '34-38 (Titular), 29-33 (Cônjuge), 00-18 (Filho)',
      contract_type: 'empresarial',
      accommodation: 'apartamento',
      copay: 'com_coparticipacao',
      plan_id: 'bradesco-efetivo',
      plan_name: 'Bradesco Saúde Efetivo Plus',
      operator_name: 'Bradesco Saúde',
      estimated_price: 1845,
      price_range_min: 1720,
      price_range_max: 1980,
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'planos-empresariais-sp',
      status: 'novo',
      notes: 'Cliente solicitou cotação via simulador com acomodação em apartamento e coparticipação.',
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'lead-2',
      name: 'Mariana Duarte Mendes',
      phone: '(21) 99123-4567',
      email: 'mariana.duarte@consultoria.com.br',
      city: 'Rio de Janeiro',
      state_uf: 'RJ',
      lives_count: 2,
      age_brackets_summary: '29-33 (Titular), 00-18 (Dependente)',
      contract_type: 'empresarial',
      accommodation: 'apartamento',
      copay: 'sem_coparticipacao',
      plan_id: 'amil-s750',
      plan_name: 'Amil S750 Nacional',
      operator_name: 'Amil Saúde',
      estimated_price: 2420,
      price_range_min: 2280,
      price_range_max: 2560,
      utm_source: 'instagram',
      utm_medium: 'stories',
      status: 'em_atendimento',
      notes: 'Interessada na rede Barra D\'Or e Quinta D\'Or. Aguardando validação de CNPJ MEI.',
      created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    },
    {
      id: 'lead-3',
      name: 'Rodrigo Fontes de Alencar',
      phone: '(31) 98844-1122',
      email: 'rodrigo.fontes@gmail.com',
      city: 'Belo Horizonte',
      state_uf: 'MG',
      lives_count: 1,
      age_brackets_summary: '44-48 (Titular)',
      contract_type: 'individual',
      accommodation: 'enfermaria',
      copay: 'com_coparticipacao',
      plan_id: 'sulamerica-direto',
      plan_name: 'SulAmérica Direto',
      operator_name: 'SulAmérica',
      estimated_price: 615,
      price_range_min: 580,
      price_range_max: 650,
      utm_source: 'organico',
      status: 'proposta_enviada',
      notes: 'Proposta oficial enviada por e-mail com tabela da região metropolitana de BH.',
      created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
  ];
};

// -------------------------------------------------------------
// LEADS API
// -------------------------------------------------------------
export async function saveLead(leadData: Omit<Lead, 'id' | 'created_at'>): Promise<Lead> {
  const newLead: Lead = {
    ...leadData,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `lead-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      // Para usuários públicos/anônimos, não encadear .select() no insert
      // pois a tabela 'leads' tem RLS protegida (apenas admins podem dar SELECT).
      const { error } = await supabase.from('leads').insert([newLead]);
      if (!error) {
        // Salva também no cache local para visualização instantânea
        try {
          const existingStr = localStorage.getItem(STORAGE_KEYS.LEADS);
          const leads: Lead[] = existingStr ? JSON.parse(existingStr) : getInitialLeads();
          localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify([newLead, ...leads]));
        } catch (_) {}
        return newLead;
      }
      console.warn('Erro ao salvar no Supabase, usando fallback local:', error);
    } catch (err) {
      console.warn('Exceção ao chamar Supabase, usando fallback local:', err);
    }
  }

  // Local storage fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.LEADS);
    const leads: Lead[] = existingStr ? JSON.parse(existingStr) : getInitialLeads();
    const updated = [newLead, ...leads];
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(updated));
  } catch (err) {
    console.error('Falha ao salvar no localStorage:', err);
  }

  return newLead;
}

export async function fetchLeads(): Promise<Lead[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as Lead[];
      }
      console.warn('Erro ao buscar leads do Supabase, retornando cache local:', error);
    } catch (err) {
      console.warn('Falha na requisição de leads:', err);
    }
  }

  // Local storage fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.LEADS);
    if (existingStr) {
      return JSON.parse(existingStr);
    }
    const initial = getInitialLeads();
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(initial));
    return initial;
  } catch (err) {
    return getInitialLeads();
  }
}

export async function updateLeadStatus(id: string, status: LeadStatus, notes?: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const updatePayload: Record<string, any> = { status };
      if (notes !== undefined) updatePayload.notes = notes;
      const { error } = await supabase.from('leads').update(updatePayload).eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.warn('Falha ao atualizar no Supabase:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.LEADS);
    const leads: Lead[] = existingStr ? JSON.parse(existingStr) : getInitialLeads();
    const updated = leads.map((l) => (l.id === id ? { ...l, status, notes: notes !== undefined ? notes : l.notes } : l));
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(updated));
    return true;
  } catch (err) {
    return false;
  }
}

export async function deleteLead(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('leads').delete().eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.warn('Falha ao deletar no Supabase:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.LEADS);
    if (existingStr) {
      const leads: Lead[] = JSON.parse(existingStr);
      const filtered = leads.filter((l) => l.id !== id);
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(filtered));
      return true;
    }
  } catch (err) {
    console.error('Erro ao deletar lead localmente:', err);
  }
  return false;
}

// -------------------------------------------------------------
// HEALTH PLANS API (public.health_plans)
// -------------------------------------------------------------
export async function fetchHealthPlans(onlyActive: boolean = true): Promise<HealthPlanDB[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      let query = supabase.from('health_plans').select('*').order('created_at', { ascending: false });
      if (onlyActive) {
        query = query.eq('is_active', true);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data as HealthPlanDB[];
      }
    } catch (err) {
      console.warn('Falha ao buscar planos de saúde do Supabase:', err);
    }
  }

  // Local storage fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.HEALTH_PLANS);
    let plans: HealthPlanDB[] = existingStr ? JSON.parse(existingStr) : getInitialHealthPlans();
    if (!existingStr) {
      localStorage.setItem(STORAGE_KEYS.HEALTH_PLANS, JSON.stringify(getInitialHealthPlans()));
    }
    if (onlyActive) {
      plans = plans.filter((p) => p.is_active);
    }
    return plans;
  } catch (err) {
    return getInitialHealthPlans();
  }
}

export async function saveHealthPlan(
  planData: Partial<HealthPlanDB> & { operator_name: string; plan_name: string; age_prices: Record<string, number> }
): Promise<HealthPlanDB> {
  const isEditing = Boolean(planData.id);
  const now = new Date().toISOString();

  const plan: HealthPlanDB = {
    id: planData.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `plan-${Date.now()}`),
    operator_name: planData.operator_name,
    plan_name: planData.plan_name,
    contract_type: planData.contract_type || 'empresarial',
    accommodation: planData.accommodation || 'apartamento',
    copay: planData.copay || 'com_coparticipacao',
    coverage_scope: planData.coverage_scope || 'nacional',
    has_reimbursement: planData.has_reimbursement ?? true,
    served_states: planData.served_states || ['SP', 'RJ'],
    served_cities: planData.served_cities || [],
    age_prices: planData.age_prices,
    highlights: planData.highlights || ['Ampla cobertura regional e nacional', 'Telemedicina 24h'],
    priority_tags: planData.priority_tags || ['custo_beneficio'],
    is_active: planData.is_active ?? true,
    created_at: planData.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      if (isEditing) {
        const { data, error } = await supabase.from('health_plans').update(plan).eq('id', plan.id).select().single();
        if (!error && data) return data as HealthPlanDB;
      } else {
        const { data, error } = await supabase.from('health_plans').insert([plan]).select().single();
        if (!error && data) return data as HealthPlanDB;
      }
    } catch (err) {
      console.warn('Erro ao salvar plano no Supabase, salvando localmente:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.HEALTH_PLANS);
    const plans: HealthPlanDB[] = existingStr ? JSON.parse(existingStr) : getInitialHealthPlans();
    const index = plans.findIndex((p) => p.id === plan.id);
    let updated: HealthPlanDB[];
    if (index >= 0) {
      updated = [...plans];
      updated[index] = plan;
    } else {
      updated = [plan, ...plans];
    }
    localStorage.setItem(STORAGE_KEYS.HEALTH_PLANS, JSON.stringify(updated));
  } catch (err) {
    console.error('Erro ao salvar plano localmente:', err);
  }

  return plan;
}

export async function deleteHealthPlan(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('health_plans').delete().eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.warn('Falha ao excluir plano no Supabase:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.HEALTH_PLANS);
    if (existingStr) {
      const plans: HealthPlanDB[] = JSON.parse(existingStr);
      const filtered = plans.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEYS.HEALTH_PLANS, JSON.stringify(filtered));
      return true;
    }
  } catch (err) {}
  return false;
}

// -------------------------------------------------------------
// PLAN NETWORK UNITS API (public.plan_network_units)
// -------------------------------------------------------------
export async function fetchNetworkUnits(city?: string, stateUf?: string): Promise<PlanNetworkUnitDB[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      let query = supabase.from('plan_network_units').select('*').order('unit_name', { ascending: true });
      if (city) query = query.ilike('city', `%${city}%`);
      if (stateUf) query = query.eq('state_uf', stateUf);
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data as PlanNetworkUnitDB[];
      }
    } catch (err) {
      console.warn('Falha ao buscar rede credenciada do Supabase:', err);
    }
  }

  // Local storage fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.NETWORK_UNITS);
    let units: PlanNetworkUnitDB[] = existingStr ? JSON.parse(existingStr) : getInitialNetworkUnits();
    if (!existingStr) {
      localStorage.setItem(STORAGE_KEYS.NETWORK_UNITS, JSON.stringify(getInitialNetworkUnits()));
    }
    if (stateUf) units = units.filter((u) => u.state_uf === stateUf);
    if (city) units = units.filter((u) => u.city.toLowerCase().includes(city.toLowerCase()));
    return units;
  } catch (err) {
    return getInitialNetworkUnits();
  }
}

export async function saveNetworkUnit(
  unitData: Partial<PlanNetworkUnitDB> & { operator_name: string; unit_name: string; city: string; state_uf: string }
): Promise<PlanNetworkUnitDB> {
  const isEditing = Boolean(unitData.id);
  const unit: PlanNetworkUnitDB = {
    id: unitData.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `unit-${Date.now()}`),
    plan_id: unitData.plan_id,
    operator_name: unitData.operator_name,
    unit_name: unitData.unit_name,
    unit_type: unitData.unit_type || 'hospital',
    services: unitData.services || ['Pronto-Socorro', 'Internação'],
    neighborhood: unitData.neighborhood,
    city: unitData.city,
    state_uf: unitData.state_uf,
    created_at: unitData.created_at || new Date().toISOString(),
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      if (isEditing) {
        const { data, error } = await supabase.from('plan_network_units').update(unit).eq('id', unit.id).select().single();
        if (!error && data) return data as PlanNetworkUnitDB;
      } else {
        const { data, error } = await supabase.from('plan_network_units').insert([unit]).select().single();
        if (!error && data) return data as PlanNetworkUnitDB;
      }
    } catch (err) {
      console.warn('Erro ao salvar unidade no Supabase, salvando localmente:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.NETWORK_UNITS);
    const units: PlanNetworkUnitDB[] = existingStr ? JSON.parse(existingStr) : getInitialNetworkUnits();
    const index = units.findIndex((u) => u.id === unit.id);
    let updated: PlanNetworkUnitDB[];
    if (index >= 0) {
      updated = [...units];
      updated[index] = unit;
    } else {
      updated = [unit, ...units];
    }
    localStorage.setItem(STORAGE_KEYS.NETWORK_UNITS, JSON.stringify(updated));
  } catch (err) {}

  return unit;
}

export async function deleteNetworkUnit(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('plan_network_units').delete().eq('id', id);
      if (!error) return true;
    } catch (err) {}
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.NETWORK_UNITS);
    if (existingStr) {
      const units: PlanNetworkUnitDB[] = JSON.parse(existingStr);
      const filtered = units.filter((u) => u.id !== id);
      localStorage.setItem(STORAGE_KEYS.NETWORK_UNITS, JSON.stringify(filtered));
      return true;
    }
  } catch (err) {}
  return false;
}

// -------------------------------------------------------------
// BLOG POSTS API
// Helper to filter out legacy mock/fake articles from local cache
const isRealPost = (p: BlogPost): boolean => {
  if (!p || !p.id) return false;
  // Discard mock IDs from initial mock data
  if (p.id.startsWith('post-') && ['post-1', 'post-2', 'post-3', 'post-4'].includes(p.id)) {
    return false;
  }
  // Discard mock titles
  if (p.title && p.title.includes('Como Reduzir a Mensalidade em até 35% com CNPJ')) {
    return false;
  }
  return true;
};

// -------------------------------------------------------------
// HELPER UTILITIES: UUID & SLUG
// -------------------------------------------------------------
export function isValidUuid(str?: string | null): boolean {
  if (!str) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str.trim());
}

export function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .substring(0, 280);
}

export interface SaveBlogPostResult {
  success: boolean;
  post: BlogPost;
  persistedInDatabase: boolean;
  savedAsDraftFallback?: boolean;
  savedLocallyOnly?: boolean;
  fieldsOmittedFromDb?: string[];
  slugAdjusted?: boolean;
  error?: {
    status?: number;
    code?: string;
    message: string;
    details?: string;
    hint?: string;
  };
  noticeMessage?: string;
}

export interface RecoveryDraft {
  id?: string;
  slug?: string;
  timestamp: string;
  post: BlogPost;
  reason?: string;
  error?: {
    status?: number;
    code?: string;
    message: string;
    details?: string;
    hint?: string;
  };
}

export function saveLocalDraft(post: BlogPost, reason?: string, error?: any): void {
  const draft: RecoveryDraft = {
    id: post.id,
    slug: post.slug,
    timestamp: new Date().toISOString(),
    post,
    reason,
    error,
  };
  try {
    if (post.id) {
      localStorage.setItem(`comparesaude_post_draft_${post.id}`, JSON.stringify(draft));
    }
    if (post.slug) {
      localStorage.setItem(`comparesaude_post_draft_${post.slug}`, JSON.stringify(draft));
    }
    localStorage.setItem(STORAGE_KEYS.RECOVERY_DRAFT, JSON.stringify(draft));
  } catch (err) {
    console.error('Erro ao salvar rascunho local:', err);
  }
}

export function getLocalDraft(identifier?: string | null): RecoveryDraft | null {
  try {
    if (identifier) {
      const byId = localStorage.getItem(`comparesaude_post_draft_${identifier}`);
      if (byId) {
        const parsed = JSON.parse(byId);
        if (parsed?.post?.title) return parsed as RecoveryDraft;
      }
    }
    const globalRaw = localStorage.getItem(STORAGE_KEYS.RECOVERY_DRAFT);
    if (globalRaw) {
      const parsed = JSON.parse(globalRaw);
      if (parsed?.post?.title) return parsed as RecoveryDraft;
    }
  } catch (err) {
    console.warn('Erro ao carregar rascunho local:', err);
  }
  return null;
}

export function clearLocalDraft(identifier?: string | null): void {
  try {
    if (identifier) {
      localStorage.removeItem(`comparesaude_post_draft_${identifier}`);
    }
    localStorage.removeItem(STORAGE_KEYS.RECOVERY_DRAFT);
  } catch (_) {}
}

export function getRecoveryDraft(): RecoveryDraft | null {
  return getLocalDraft();
}

export function clearRecoveryDraft(): void {
  clearLocalDraft();
}

export function saveRecoveryDraft(draft: RecoveryDraft): void {
  saveLocalDraft(draft.post, draft.reason, draft.error);
}

// -------------------------------------------------------------
// BLOG POSTS (Single source of truth in Supabase `blog_posts`)
// -------------------------------------------------------------
export async function fetchBlogPosts(onlyPublished: boolean = true): Promise<BlogPost[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      let query = supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
      if (onlyPublished) {
        query = query.eq('status', 'published');
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        // Successfully retrieved from Supabase
        try {
          localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(data));
        } catch (_) {}
        return data as BlogPost[];
      }
      if (error) {
        console.warn('Erro ao buscar posts do Supabase:', error.message || error);
      }
    } catch (err) {
      console.warn('Falha ao buscar posts do Supabase:', err);
    }
  }

  // Local storage fallback (offline only, never mock posts)
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.POSTS);
    if (existingStr) {
      const parsed: BlogPost[] = JSON.parse(existingStr);
      let posts = Array.isArray(parsed) ? parsed.filter(isRealPost) : [];
      if (onlyPublished) {
        posts = posts.filter((p) => p.status === 'published');
      }
      return posts;
    }
  } catch (err) {
    console.warn('Erro ao ler posts do cache local:', err);
  }

  return [];
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', normalizedSlug)
        .maybeSingle();

      if (!error && data) {
        return data as BlogPost;
      }
      if (error) {
        console.warn('Erro ao buscar post por slug no Supabase:', error.message || error);
      }
    } catch (err) {
      console.warn('Falha ao buscar post por slug no Supabase:', err);
    }
  }

  // Offline fallback (cache only, verifying real posts)
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.POSTS);
    if (existingStr) {
      const posts: BlogPost[] = JSON.parse(existingStr);
      const found = posts.filter(isRealPost).find((p) => p.slug?.toLowerCase() === normalizedSlug);
      return found || null;
    }
  } catch (_) {}

  return null;
}

export async function saveBlogPost(
  postData: Partial<BlogPost> & { title: string; content: string }
): Promise<SaveBlogPostResult> {
  const isEditing = Boolean(postData.id && isValidUuid(postData.id));
  const now = new Date().toISOString();

  // Normalize slug and prevent excessive length
  const rawSlug = postData.slug?.trim() || postData.title;
  let cleanSlug = normalizeSlug(rawSlug);
  if (!cleanSlug) {
    cleanSlug = `artigo-${Date.now().toString().slice(-6)}`;
  }

  // Ensure ID is a valid Postgres UUID (avoids 400 invalid input syntax for type uuid)
  const postId = isValidUuid(postData.id)
    ? (postData.id as string)
    : (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : '00000000-0000-4000-8000-000000000000'.replace(/0/g, () => (Math.random() * 16 | 0).toString(16)));

  // Sanitize field lengths to prevent Postgres VARCHAR overflow errors (HTTP 400)
  const post: BlogPost = {
    id: postId,
    title: (postData.title || '').trim().substring(0, 290),
    slug: cleanSlug,
    excerpt: (postData.excerpt || postData.content.substring(0, 160) + '...').trim(),
    content: postData.content,
    category: (postData.category || 'Regras ANS').trim().substring(0, 95),
    tags: Array.isArray(postData.tags) && postData.tags.length > 0 ? postData.tags : ['Planos de Saúde', 'ANS'],
    cover_image:
      postData.cover_image?.trim() ||
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    author_name: (postData.author_name || 'Equipe Editorial ComparaSaúde').trim().substring(0, 145),
    author_role: (postData.author_role || 'Especialista em Saúde Suplementar').trim().substring(0, 145),
    read_time: (
      postData.read_time || `${Math.max(3, Math.ceil(postData.content.split(' ').length / 200))} min de leitura`
    ).trim().substring(0, 45),
    status: postData.status === 'published' ? 'published' : 'draft',
    meta_title: (postData.meta_title || `${postData.title} | ComparaSaúde Brasil`).trim().substring(0, 250),
    meta_description: (postData.meta_description || postData.excerpt || '').trim().substring(0, 295),
    focus_keyword: (postData.focus_keyword || '').trim().substring(0, 145),
    views_count: typeof postData.views_count === 'number' ? postData.views_count : 0,
    created_at: postData.created_at || now,
    updated_at: now,
  };

  const parseError = (err: any) => ({
    status: err?.status || err?.statusCode || (err?.code === '23505' ? 409 : 400),
    code: err?.code ? String(err.code) : undefined,
    message: err?.message || 'Erro desconhecido ao salvar no banco de dados',
    details: err?.details || undefined,
    hint: err?.hint || undefined,
  });

  const formatErrorReadable = (parsed: ReturnType<typeof parseError>) => {
    const parts = [parsed.message];
    if (parsed.details) parts.push(`Detalhes: ${parsed.details}`);
    if (parsed.hint) parts.push(`Dica: ${parsed.hint}`);
    if (parsed.code) parts.push(`Código: ${parsed.code}`);
    return parts.join(' | ');
  };

  // Helper function to execute Supabase upsert/insert
  const executeDbSave = async (payload: Partial<BlogPost>, editing: boolean) => {
    if (!isSupabaseConfigured() || !supabase) {
      const err = new Error('Supabase não configurado ou desconectado');
      (err as any).status = 503;
      (err as any).code = 'OFFLINE';
      throw err;
    }
    if (editing) {
      const { data, error, status } = await supabase
        .from('blog_posts')
        .update(payload)
        .eq('id', payload.id)
        .select()
        .maybeSingle();
      if (error) {
        (error as any).status = status || (error as any).status;
        throw error;
      }
      return data as BlogPost;
    } else {
      const { data, error, status } = await supabase
        .from('blog_posts')
        .insert([payload])
        .select()
        .maybeSingle();
      if (error) {
        (error as any).status = status || (error as any).status;
        throw error;
      }
      return data as BlogPost;
    }
  };

  // ATTEMPT 1: Primary attempt with requested status and full payload
  if (isSupabaseConfigured() && supabase) {
    try {
      const savedData = await executeDbSave(post, isEditing);
      if (savedData) {
        updateLocalPostCache(savedData);
        // Only clear local draft on clean, non-fallback success
        clearLocalDraft(post.id);
        clearLocalDraft(post.slug);
        return {
          success: true,
          post: savedData,
          persistedInDatabase: true,
        };
      }
    } catch (primaryErr: any) {
      const parsedPrimaryError = parseError(primaryErr);
      console.error('Erro detalhado ao persistir post no Supabase (Tentativa Principal):', {
        error: primaryErr,
        parsed: parsedPrimaryError,
        payload: post,
      });

      // ALWAYS guarantee local draft persistence immediately
      saveLocalDraft(post, formatErrorReadable(parsedPrimaryError), parsedPrimaryError);

      const isSlugConflict =
        parsedPrimaryError.code === '23505' ||
        (parsedPrimaryError.message && parsedPrimaryError.message.toLowerCase().includes('slug')) ||
        (parsedPrimaryError.details && parsedPrimaryError.details.toLowerCase().includes('slug'));

      // ATTEMPT 2: If slug conflict, automatically adjust slug and fallback to draft in DB
      if (isSlugConflict) {
        const candidateSlug = `${cleanSlug.substring(0, 240)}-rascunho-${Date.now().toString().slice(-4)}`;
        const adjustedPost: BlogPost = {
          ...post,
          slug: candidateSlug,
          status: 'draft',
          updated_at: new Date().toISOString(),
        };

        try {
          const savedAdjusted = await executeDbSave(adjustedPost, isEditing);
          if (savedAdjusted) {
            updateLocalPostCache(savedAdjusted);
            saveLocalDraft(savedAdjusted, `Slug ajustado após erro 23505 (${parsedPrimaryError.details || 'chave duplicada'})`, parsedPrimaryError);
            return {
              success: true,
              post: savedAdjusted,
              persistedInDatabase: true,
              savedAsDraftFallback: true,
              slugAdjusted: true,
              error: parsedPrimaryError,
              noticeMessage: `Erro retornado pelo Supabase: ${formatErrorReadable(parsedPrimaryError)}. O texto continua na tela e foi salvo em rascunho com o slug ajustado "${candidateSlug}" para você não perder nada.`,
            };
          }
        } catch (slugRetryErr: any) {
          console.error('Falha na tentativa com slug ajustado:', slugRetryErr);
        }
      }

      // ATTEMPT 3: If original target was 'published', fallback to saving as 'draft' in database
      if (post.status === 'published') {
        const draftFallbackPost: BlogPost = {
          ...post,
          status: 'draft',
          updated_at: new Date().toISOString(),
        };

        try {
          const savedDraft = await executeDbSave(draftFallbackPost, isEditing);
          if (savedDraft) {
            updateLocalPostCache(savedDraft);
            saveLocalDraft(savedDraft, `Publicação recusada (${formatErrorReadable(parsedPrimaryError)}), salvo como rascunho no banco`, parsedPrimaryError);
            return {
              success: true,
              post: savedDraft,
              persistedInDatabase: true,
              savedAsDraftFallback: true,
              error: parsedPrimaryError,
              noticeMessage: `Erro retornado pelo Supabase: ${formatErrorReadable(parsedPrimaryError)}. O texto continua na tela e foi salvo em rascunho para você não perder nada.`,
            };
          }
        } catch (draftErr: any) {
          console.error('Falha no fallback de rascunho completo:', draftErr);
        }
      }

      // ATTEMPT 4: Essential columns fallback in database (strips secondary/meta fields that might cause 400)
      try {
        const essentialPayload = {
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          category: post.category,
          cover_image: post.cover_image,
          author_name: post.author_name,
          status: 'draft',
          updated_at: new Date().toISOString(),
        };

        const savedEssential = await executeDbSave(essentialPayload as any, isEditing);
        if (savedEssential) {
          const merged = { ...post, ...savedEssential, status: 'draft' as const };
          updateLocalPostCache(merged);
          saveLocalDraft(merged, `Campos secundários omitidos no banco, salvo com dados essenciais`, parsedPrimaryError);
          return {
            success: true,
            post: merged,
            persistedInDatabase: true,
            savedAsDraftFallback: true,
            fieldsOmittedFromDb: ['meta_title', 'meta_description', 'focus_keyword', 'tags', 'author_role', 'read_time'],
            error: parsedPrimaryError,
            noticeMessage: `Erro retornado pelo Supabase: ${formatErrorReadable(parsedPrimaryError)}. O texto continua na tela e foi salvo em rascunho com os campos essenciais para você não perder nada.`,
          };
        }
      } catch (essentialErr: any) {
        console.error('Falha no fallback de colunas essenciais:', essentialErr);
      }

      // ATTEMPT 5: Local recovery draft snapshot (ensures ZERO data loss even on total DB/network failure)
      const recoveryPost: BlogPost = { ...post, status: 'draft' };
      saveLocalDraft(recoveryPost, formatErrorReadable(parsedPrimaryError), parsedPrimaryError);
      updateLocalPostCache(recoveryPost);

      return {
        success: true,
        post: recoveryPost,
        persistedInDatabase: false,
        savedLocallyOnly: true,
        savedAsDraftFallback: true,
        error: parsedPrimaryError,
        noticeMessage: `Erro retornado pelo Supabase: ${formatErrorReadable(parsedPrimaryError)}. O texto continua na tela e foi salvo em rascunho para você não perder nada.`,
      };
    }
  }

  // ATTEMPT 6: Supabase not configured -> Local storage persistence
  const offlinePost: BlogPost = { ...post, status: postData.status || 'draft' };
  updateLocalPostCache(offlinePost);
  return {
    success: true,
    post: offlinePost,
    persistedInDatabase: false,
    savedLocallyOnly: true,
    noticeMessage: 'Artigo salvo localmente (modo offline / sem conexão com Supabase).',
  };
}

function updateLocalPostCache(post: BlogPost) {
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.POSTS);
    const posts: BlogPost[] = existingStr ? JSON.parse(existingStr).filter(isRealPost) : [];
    const index = posts.findIndex((p) => p.id === post.id);
    let updated: BlogPost[];
    if (index >= 0) {
      updated = [...posts];
      updated[index] = post;
    } else {
      updated = [post, ...posts];
    }
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(updated));
  } catch (err) {
    console.error('Erro ao atualizar cache local de posts:', err);
  }
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('blog_posts').delete().eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.warn('Falha ao excluir post no Supabase:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.POSTS);
    if (existingStr) {
      const posts: BlogPost[] = JSON.parse(existingStr);
      const filtered = posts.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(filtered));
      return true;
    }
  } catch (err) {
    console.error('Erro ao deletar post localmente:', err);
  }
  return false;
}

// Upload file to Supabase storage or return Object URL / base64 fallback
export async function uploadBlogCoverImage(file: File): Promise<string> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `covers/${fileName}`;

      const { data, error } = await supabase.storage.from('blog-covers').upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

      if (!error && data) {
        const { data: publicUrlData } = supabase.storage.from('blog-covers').getPublicUrl(filePath);
        if (publicUrlData?.publicUrl) {
          return publicUrlData.publicUrl;
        }
      }
      console.warn('Falha no upload do Supabase Storage, usando conversão local:', error);
    } catch (err) {
      console.warn('Exceção ao subir imagem no Supabase Storage:', err);
    }
  }

  // Local fallback: convert to base64 Data URL so user can preview/save immediately
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// -------------------------------------------------------------
// AUTHENTICATION HELPER (EXCLUSIVE VIA SUPABASE AUTH)
// -------------------------------------------------------------
export async function adminLogin(
  email: string,
  pass: string
): Promise<{ success: boolean; user?: AdminUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (!isSupabaseConfigured() || !supabase) {
    return {
      success: false,
      error: 'Serviço de autenticação não configurado no Supabase.',
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: pass,
    });

    if (error || !data?.user) {
      return {
        success: false,
        error: 'E-mail ou senha inválidos.',
      };
    }

    const adminUser: AdminUser = {
      email: data.user.email || cleanEmail,
      role: 'admin',
    };
    return { success: true, user: adminUser };
  } catch (err) {
    return {
      success: false,
      error: 'E-mail ou senha inválidos.',
    };
  }
}

export async function adminLogout(): Promise<void> {
  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Erro ao encerrar sessão Supabase:', err);
    }
  }
  localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}

export async function getAdminSession(): Promise<AdminUser | null> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data?.session?.user) {
        return {
          email: data.session.user.email || '',
          role: 'admin',
        };
      }
    } catch (err) {
      console.error('Erro ao verificar sessão Supabase:', err);
    }
  }
  return null;
}
