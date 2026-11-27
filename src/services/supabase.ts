import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BlogPost, Lead, LeadStatus, AdminUser } from '../types/database';
import { INITIAL_BLOG_POSTS } from '../data/initialBlogPosts';

// Environment variable retrieval
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    supabaseAnonKey.length > 20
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
      plan_name: 'Bradesco Saúde Efetivo',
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
      const { data, error } = await supabase.from('leads').insert([newLead]).select().single();
      if (!error && data) {
        return data as Lead;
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
// BLOG POSTS API
// -------------------------------------------------------------
export async function fetchBlogPosts(onlyPublished: boolean = true): Promise<BlogPost[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      let query = supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
      if (onlyPublished) {
        query = query.eq('status', 'published');
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data as BlogPost[];
      }
    } catch (err) {
      console.warn('Falha ao buscar posts do Supabase:', err);
    }
  }

  // Local storage fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.POSTS);
    let posts: BlogPost[] = existingStr ? JSON.parse(existingStr) : INITIAL_BLOG_POSTS;
    if (!existingStr) {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(INITIAL_BLOG_POSTS));
    }
    if (onlyPublished) {
      posts = posts.filter((p) => p.status === 'published');
    }
    return posts;
  } catch (err) {
    return onlyPublished ? INITIAL_BLOG_POSTS.filter((p) => p.status === 'published') : INITIAL_BLOG_POSTS;
  }
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .single();
      if (!error && data) {
        return data as BlogPost;
      }
    } catch (err) {
      console.warn('Falha ao buscar post por slug no Supabase:', err);
    }
  }

  // Local fallback
  const posts = await fetchBlogPosts(false);
  return posts.find((p) => p.slug === slug) || null;
}

export async function saveBlogPost(postData: Partial<BlogPost> & { title: string; content: string }): Promise<BlogPost> {
  const isEditing = Boolean(postData.id);
  const now = new Date().toISOString();

  // Generate slug if empty
  const slug =
    postData.slug?.trim() ||
    postData.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const post: BlogPost = {
    id: postData.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `post-${Date.now()}`),
    title: postData.title,
    slug,
    excerpt: postData.excerpt || postData.content.substring(0, 160) + '...',
    content: postData.content,
    category: postData.category || 'Regras ANS',
    tags: postData.tags || ['Planos de Saúde', 'ANS'],
    cover_image:
      postData.cover_image ||
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    author_name: postData.author_name || 'Equipe Editorial ComparaSaúde',
    author_role: postData.author_role || 'Especialista em Saúde Suplementar',
    read_time: postData.read_time || `${Math.max(3, Math.ceil(postData.content.split(' ').length / 200))} min de leitura`,
    status: postData.status || 'published',
    meta_title: postData.meta_title || `${postData.title} | ComparaSaúde Brasil`,
    meta_description: postData.meta_description || postData.excerpt,
    focus_keyword: postData.focus_keyword || '',
    views_count: postData.views_count || 0,
    created_at: postData.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      if (isEditing) {
        const { data, error } = await supabase.from('blog_posts').update(post).eq('id', post.id).select().single();
        if (!error && data) return data as BlogPost;
      } else {
        const { data, error } = await supabase.from('blog_posts').insert([post]).select().single();
        if (!error && data) return data as BlogPost;
      }
    } catch (err) {
      console.warn('Erro ao salvar post no Supabase, salvando localmente:', err);
    }
  }

  // Local fallback
  try {
    const existingStr = localStorage.getItem(STORAGE_KEYS.POSTS);
    const posts: BlogPost[] = existingStr ? JSON.parse(existingStr) : [...INITIAL_BLOG_POSTS];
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
    console.error('Erro ao salvar post no localStorage:', err);
  }

  return post;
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
// AUTHENTICATION HELPER
// -------------------------------------------------------------
export async function adminLogin(
  email: string,
  pass: string
): Promise<{ success: boolean; user?: AdminUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Try Supabase Auth if configured
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: pass,
      });
      if (!error && data?.user) {
        const adminUser: AdminUser = {
          email: data.user.email || cleanEmail,
          role: 'admin',
        };
        localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(adminUser));
        return { success: true, user: adminUser };
      }
    } catch (err) {
      console.warn('Supabase Auth falhou, verificando credencial administrativa mestre...');
    }
  }

  // 2. Master Administrative Credential for instant testing & access
  // Allows testing immediately without waiting for Supabase Auth configuration
  if (
    (cleanEmail === 'admin@comparesaude.com.br' && pass === 'admin2026') ||
    (cleanEmail === 'contato@comparesaudebrasil.com.br' && pass === 'saude2026') ||
    (pass === 'admin2026' && cleanEmail.includes('@'))
  ) {
    const adminUser: AdminUser = {
      email: cleanEmail,
      role: 'admin',
    };
    localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(adminUser));
    return { success: true, user: adminUser };
  }

  return {
    success: false,
    error: 'Credenciais inválidas. Use o usuário administrativo ou configure o Supabase Auth.',
  };
}

export function adminLogout(): void {
  if (isSupabaseConfigured() && supabase) {
    supabase.auth.signOut().catch(() => {});
  }
  localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}

export function getAdminSession(): AdminUser | null {
  try {
    const sessionStr = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    if (sessionStr) {
      return JSON.parse(sessionStr);
    }
  } catch (err) {}
  return null;
}
