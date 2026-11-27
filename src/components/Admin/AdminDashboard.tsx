import React, { useState, useEffect } from 'react';
import { BlogPost, Lead, AdminUser, HealthPlanDB } from '../../types/database';
import {
  fetchLeads,
  fetchBlogPosts,
  fetchHealthPlans,
  adminLogin,
  adminLogout,
  getAdminSession,
  getSupabaseStatus,
  supabase,
} from '../../services/supabase';
import { LeadsManager } from './LeadsManager';
import { AdminBlogManager } from './AdminBlogManager';
import { HealthPlansManager } from './HealthPlansManager';
import {
  Users,
  BookOpen,
  Database,
  Lock,
  LogOut,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Activity,
  Layers,
  Loader2,
} from 'lucide-react';

interface AdminDashboardProps {
  onGoToSite: () => void;
  onPreviewPublicPost: (post: BlogPost) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onGoToSite,
  onPreviewPublicPost,
}) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<'leads' | 'blog' | 'plans' | 'supabase'>('leads');

  // Login form state (strictly empty by default - no hardcoded credentials)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Data state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [plans, setPlans] = useState<HealthPlanDB[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const supabaseStatus = getSupabaseStatus();

  // Validate active session via Supabase Auth and subscribe to state changes
  useEffect(() => {
    let isMounted = true;

    // Check active session on mount
    getAdminSession().then((user) => {
      if (isMounted) {
        setAdminUser(user);
        setIsCheckingAuth(false);
      }
    });

    // Listen for auth state changes (login, logout, token refresh)
    if (supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (isMounted) {
          if (session?.user) {
            setAdminUser({
              email: session.user.email || '',
              role: 'admin',
            });
          } else {
            setAdminUser(null);
          }
        }
      });

      return () => {
        isMounted = false;
        subscription.unsubscribe();
      };
    }
  }, []);

  // Load data when authenticated
  const loadDashboardData = async () => {
    setIsLoadingData(true);
    try {
      const [leadsData, postsData, plansData] = await Promise.all([
        fetchLeads(),
        fetchBlogPosts(false),
        fetchHealthPlans(false),
      ]);
      setLeads(leadsData);
      setPosts(postsData);
      setPlans(plansData);
    } catch (err) {
      console.error('Erro ao carregar dados do painel:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (adminUser) {
      loadDashboardData();
    }
  }, [adminUser]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const result = await adminLogin(loginEmail, loginPassword);
    setIsLoggingIn(false);

    if (result.success && result.user) {
      setAdminUser(result.user);
      setLoginPassword('');
    } else {
      setLoginError(result.error || 'E-mail ou senha inválidos.');
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setAdminUser(null);
    setLoginEmail('');
    setLoginPassword('');
  };

  // Checking initial auth status
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-slate-300">
          <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
          <span className="text-xs text-slate-400">Verificando sessão segura...</span>
        </div>
      </div>
    );
  }

  // If not logged in, render Admin Login screen
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="p-8 text-center bg-slate-50 border-b border-slate-100 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold text-lg mx-auto shadow-md">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold font-display text-slate-900">
              Painel Administrativo
            </h1>
            <p className="text-xs text-slate-500">
              ComparaSaúde Brasil · Acesso Restrito & Cotações
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="p-8 space-y-4">
            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                E-mail Administrativo
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="seu-email@dominio.com.br"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 min-h-[44px]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Senha de Acesso
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-xl text-xs shadow-md transition-colors flex items-center justify-center gap-2 min-h-[46px]"
            >
              <Lock className="w-4 h-4" />
              <span>{isLoggingIn ? 'Autenticando via Supabase...' : 'Entrar no Painel'}</span>
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={onGoToSite}
                className="text-xs text-slate-500 hover:text-slate-800 transition-colors"
              >
                ← Voltar para o Site Público
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Admin Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm tracking-tight text-white flex items-center gap-2">
                <span>ComparaSaúde Admin</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-teal-400 font-mono font-normal">
                  v2.0
                </span>
              </div>
              <div className="text-[10px] text-slate-400 truncate hidden sm:block">
                Logado como: {adminUser.email}
              </div>
            </div>
          </div>

          {/* Quick tab switcher on desktop */}
          <nav className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl text-xs font-semibold overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('leads')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'leads' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Leads ({leads.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('plans')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'plans' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Planos ({plans.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('blog')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'blog' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Blog ({posts.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('supabase')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'supabase' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Supabase</span>
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={onGoToSite}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium transition-colors hidden md:flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ver Site</span>
            </button>
            <button
              onClick={handleLogout}
              title="Sair da conta"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Supabase Status Banner if running locally */}
        {!supabaseStatus.configured && activeTab !== 'supabase' && (
          <div className="mb-6 p-4 bg-teal-50 border border-teal-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-teal-900 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-teal-600 shrink-0" />
              <div>
                <strong>Modo Híbrido Ativo:</strong> Seus leads, planos e artigos estão sendo persistidos com segurança localmente.
                Para sincronização em nuvem e multiusuário, conecte seu Supabase no arquivo <code>.env</code>.
              </div>
            </div>
            <button
              onClick={() => setActiveTab('supabase')}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl whitespace-nowrap text-xs transition-colors shrink-0"
            >
              Ver Instruções Supabase
            </button>
          </div>
        )}

        {/* Tab 1: Leads */}
        {activeTab === 'leads' && (
          <LeadsManager leads={leads} onRefreshLeads={loadDashboardData} />
        )}

        {/* Tab 2: Health Plans */}
        {activeTab === 'plans' && (
          <HealthPlansManager plans={plans} onRefreshPlans={loadDashboardData} />
        )}

        {/* Tab 3: Blog */}
        {activeTab === 'blog' && (
          <AdminBlogManager
            posts={posts}
            onRefreshPosts={loadDashboardData}
            onPreviewPublicPost={onPreviewPublicPost}
          />
        )}

        {/* Tab 4: Supabase Config & Schema */}
        {activeTab === 'supabase' && (
          <div className="space-y-6">
            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                  <Database className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
                    Status da Integração com o Supabase
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tabelas <code>leads</code>, <code>blog_posts</code>, <code>health_plans</code> e <code>plan_network_units</code>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Status da Conexão</div>
                  <div className="flex items-center gap-2">
                    {supabaseStatus.configured ? (
                      <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Conectado ao Supabase
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-bold text-teal-800 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        Pronto para Chaves (Fallback Local Ativo)
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">URL Configurada</div>
                  <div className="font-mono text-xs text-slate-800 truncate">
                    {supabaseStatus.url}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 text-xs text-slate-600 leading-relaxed">
                <h3 className="text-sm font-bold text-slate-900">
                  Como Ativar Seu Banco Supabase em 3 Minutos:
                </h3>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    Acesse seu projeto no <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-teal-700 underline font-semibold">painel do Supabase</a>.
                  </li>
                  <li>
                    Vá até <strong>SQL Editor</strong> e execute o script contido em <code>supabase/schema.sql</code>. Ele cria todas as 4 tabelas relacionais, as 10 faixas em JSONB, as unidades da rede credenciada, políticas de segurança RLS e o bucket <code>blog-covers</code>.
                  </li>
                  <li>
                    Vá em <strong>Project Settings › API</strong> e copie a <strong>Project URL</strong> e a <strong>anon public key</strong>.
                  </li>
                  <li>
                    Insira as variáveis no seu arquivo <code>.env</code> ou nas variáveis de ambiente da Hostinger:
                    <pre className="p-3 bg-slate-900 text-teal-300 font-mono text-xs rounded-xl mt-2 select-all">
{`VITE_SUPABASE_URL="https://seu-id.supabase.co"
VITE_SUPABASE_ANON_KEY="sua-chave-anon-aqui"`}
                    </pre>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
