export type LeadStatus =
  | 'novo'
  | 'em_atendimento'
  | 'proposta_enviada'
  | 'fechado'
  | 'perdido';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state_uf: string;
  lives_count: number;
  age_brackets_summary?: string;
  contract_type: 'empresarial' | 'individual' | 'adesao';
  accommodation: 'enfermaria' | 'apartamento';
  copay: 'com_coparticipacao' | 'sem_coparticipacao';
  plan_id?: string;
  plan_name?: string;
  operator_name?: string;
  estimated_price?: number;
  price_range_min?: number;
  price_range_max?: number;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  status: LeadStatus;
  notes?: string;
  created_at: string;
}

export type PostStatus = 'published' | 'draft';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  cover_image: string;
  author_name: string;
  author_role: string;
  read_time: string;
  status: PostStatus;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  views_count?: number;
  created_at: string;
  updated_at?: string;
}

export interface AdminUser {
  email: string;
  role: 'admin' | 'editor';
}

export interface HealthPlanDB {
  id: string;
  operator_name: string;
  plan_name: string;
  contract_type: 'empresarial' | 'adesao' | 'individual';
  accommodation: 'enfermaria' | 'apartamento';
  copay: 'com_coparticipacao' | 'sem_coparticipacao';
  coverage_scope: 'regional' | 'estadual' | 'nacional';
  has_reimbursement: boolean;
  served_states: string[];
  served_cities: string[];
  age_prices: Record<string, number>; // {"00-18": 250.00, "19-23": 310.00, ..., "59+": 1490.00}
  highlights: string[];
  priority_tags: string[];
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PlanNetworkUnitDB {
  id: string;
  plan_id?: string;
  operator_name: string;
  unit_name: string;
  unit_type: 'hospital' | 'clinica' | 'laboratorio';
  services: string[];
  neighborhood?: string;
  city: string;
  state_uf: string;
  created_at?: string;
}
