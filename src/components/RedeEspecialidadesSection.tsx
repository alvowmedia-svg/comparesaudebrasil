import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Ambulance,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Filter,
  FlaskConical,
  HeartPulse,
  Info,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import { detectLocationByGps } from '../utils/locationService';
import {
  getCitiesForRegionGroup,
  NETWORK_OPERATORS_DATA,
  NetworkUnit,
  normalizeText,
  OperatorNetworkDataset,
  REGION_GROUP_LABELS,
  RegionGroupKey,
  SPECIALTY_CATALOG,
  SPECIALTY_FILTER_ORDER,
  SpecialtyKey,
} from '../data/redeReferenciadaData';

interface RedeEspecialidadesSectionProps {
  /** Cidade/UF já detectadas globalmente (usado apenas como sugestão inicial se corresponder à rede) */
  initialCity?: string;
  initialState?: string;
}

type SpecialtyFilterValue = 'ALL' | 'EMERGENCIAS' | SpecialtyKey;

const SCROLL_RETURN_KEY = 'csb_scroll_to_rede_after_oauth';

function translateAuthError(message: string): string {
  const lower = (message || '').toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos. Verifique os dados ou crie sua conta gratuita.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada e spam.';
  }
  if (lower.includes('user already registered')) {
    return 'Este e-mail já está cadastrado. Mude para a aba "Entrar" para fazer login.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha precisa ter pelo menos 6 caracteres.';
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'O login com Google ainda precisa ser ativado no painel do Supabase. Enquanto isso, você pode entrar normalmente com E-mail e Senha abaixo.';
  }
  return message || 'Não foi possível concluir a autenticação. Tente novamente.';
}

/**
 * Tenta mapear uma cidade/UF detectada para o grupo regional e cidade exata da operadora.
 */
function matchLocationToOperator(
  operator: OperatorNetworkDataset,
  cityName: string,
  stateUf: string
): {
  regionGroup: RegionGroupKey;
  city: string;
  matchedExact: boolean;
  label: string;
} {
  const normCity = normalizeText(cityName);
  const normUf = (stateUf || '').trim().toUpperCase();

  if (normCity === 'niteroi') {
    return { regionGroup: 'niteroi', city: 'Niterói', matchedExact: true, label: 'Niterói - RJ' };
  }
  if (normCity === 'rio de janeiro') {
    return {
      regionGroup: 'rio_de_janeiro',
      city: 'Rio de Janeiro',
      matchedExact: true,
      label: 'Rio de Janeiro - RJ',
    };
  }
  if (normCity === 'sao goncalo') {
    return {
      regionGroup: 'sao_goncalo',
      city: 'São Gonçalo',
      matchedExact: true,
      label: 'São Gonçalo - RJ',
    };
  }

  // Verifica se a cidade existe nas demais cidades do RJ
  const rjCities = getCitiesForRegionGroup(operator, 'demais_rj');
  const foundRj = rjCities.find((item) => normalizeText(item.city) === normCity);
  if (foundRj) {
    return {
      regionGroup: 'demais_rj',
      city: foundRj.city,
      matchedExact: true,
      label: `${foundRj.city} - RJ`,
    };
  }

  // Verifica se a cidade existe em outros estados
  const otherCities = getCitiesForRegionGroup(operator, 'outros_estados');
  const foundOtherByCity = otherCities.find((item) => normalizeText(item.city) === normCity);
  if (foundOtherByCity) {
    return {
      regionGroup: 'outros_estados',
      city: foundOtherByCity.city,
      matchedExact: true,
      label: `${foundOtherByCity.city} - ${foundOtherByCity.state}`,
    };
  }

  // Verifica se o estado existe em outros estados
  if (normUf && normUf !== 'RJ') {
    const foundByState = otherCities.find((item) => item.state === normUf);
    if (foundByState) {
      return {
        regionGroup: 'outros_estados',
        city: foundByState.city,
        matchedExact: false,
        label: `${cityName || normUf} (exibindo unidade de referência em ${foundByState.city} - ${foundByState.state})`,
      };
    }
    return {
      regionGroup: 'outros_estados',
      city: 'all',
      matchedExact: false,
      label: `${cityName || normUf} (Urgência/Emergência Nacional + unidades de outros estados)`,
    };
  }

  if (normUf === 'RJ') {
    return {
      regionGroup: 'demais_rj',
      city: 'all',
      matchedExact: false,
      label: `${cityName || 'Rio de Janeiro'} - RJ (exibindo cidades do estado do RJ)`,
    };
  }

  return {
    regionGroup: 'niteroi',
    city: 'Niterói',
    matchedExact: false,
    label: 'Niterói - RJ',
  };
}

export const RedeEspecialidadesSection: React.FC<RedeEspecialidadesSectionProps> = ({
  initialCity,
  initialState,
}) => {
  // ---------------- AUTH STATE ----------------
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  // ---------------- SEARCH & FILTER STATE ----------------
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>(
    NETWORK_OPERATORS_DATA[0].id
  );
  const selectedOperator = useMemo(
    () =>
      NETWORK_OPERATORS_DATA.find((op) => op.id === selectedOperatorId) ||
      NETWORK_OPERATORS_DATA[0],
    [selectedOperatorId]
  );

  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    NETWORK_OPERATORS_DATA[0].plans[0].id
  );
  const [regionGroup, setRegionGroup] = useState<RegionGroupKey | 'all'>('niteroi');
  const [selectedCity, setSelectedCity] = useState<string>('Niterói');
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyFilterValue>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // ---------------- GEOLOCATION STATE ----------------
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationNotice, setLocationNotice] = useState<{
    type: 'success' | 'info' | 'warning';
    text: string;
  } | null>(null);
  const autoDetectTriggeredRef = useRef(false);
  const manualOverrideRef = useRef(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Monitor Supabase Auth session
  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured() || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setUser(data?.session?.user ?? null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setAuthLoading(false);

      // Se voltou do OAuth do Google, rola suavemente para a seção liberada
      if (session?.user) {
        try {
          if (sessionStorage.getItem(SCROLL_RETURN_KEY) === '1') {
            sessionStorage.removeItem(SCROLL_RETURN_KEY);
            setTimeout(() => {
              sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 250);
          }
        } catch {
          // ignore storage errors
        }
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // Sincroniza plano ao trocar de operadora (arquitetura multioperadora)
  useEffect(() => {
    if (!selectedOperator.plans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(selectedOperator.plans[0]?.id || '');
    }
  }, [selectedOperator, selectedPlanId]);

  // Se houver cidade inicial detectada no app e ela casar exatamente com o documento, pré-seleciona
  useEffect(() => {
    if (manualOverrideRef.current || !initialCity) return;
    const matched = matchLocationToOperator(selectedOperator, initialCity, initialState || '');
    if (matched.matchedExact) {
      setRegionGroup(matched.regionGroup);
      setSelectedCity(matched.city);
    }
  }, [initialCity, initialState, selectedOperator]);

  // Tenta geolocalização do navegador automaticamente uma única vez ao liberar o acesso
  const handleDetectLocation = async (isAuto = false) => {
    if (isDetectingLocation) return;
    setIsDetectingLocation(true);
    if (!isAuto) {
      setLocationNotice({
        type: 'info',
        text: 'Identificando sua localização pelo navegador...',
      });
    }

    try {
      const detected = await detectLocationByGps();
      if (isAuto && manualOverrideRef.current) {
        setIsDetectingLocation(false);
        return;
      }

      const matched = matchLocationToOperator(selectedOperator, detected.city, detected.state);
      setRegionGroup(matched.regionGroup);
      setSelectedCity(matched.city);

      if (matched.matchedExact) {
        setLocationNotice({
          type: 'success',
          text: `Localização identificada: ${matched.label}. Exibindo a rede oficial para esta região.`,
        });
      } else {
        setLocationNotice({
          type: 'info',
          text: `Localização detectada: ${matched.label}. Você pode trocar de cidade a qualquer momento nos seletores abaixo.`,
        });
      }
    } catch (err: any) {
      if (!isAuto) {
        setLocationNotice({
          type: 'warning',
          text:
            err?.message ||
            'Não foi possível acessar sua localização. Escolha sua cidade manualmente abaixo.',
        });
      } else {
        setLocationNotice({
          type: 'info',
          text: 'Você pode detectar sua cidade pelo GPS ou escolher manualmente uma região abaixo.',
        });
      }
    } finally {
      setIsDetectingLocation(false);
    }
  };

  useEffect(() => {
    if (user && !autoDetectTriggeredRef.current) {
      autoDetectTriggeredRef.current = true;
      handleDetectLocation(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // ---------------- AUTH HANDLERS ----------------
  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthInfo(null);

    if (!isSupabaseConfigured() || !supabase) {
      setAuthError('Autenticação indisponível: configure as chaves do Supabase neste ambiente.');
      return;
    }

    setGoogleSubmitting(true);
    try {
      try {
        sessionStorage.setItem(SCROLL_RETURN_KEY, '1');
      } catch {
        // ignore
      }

      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        setAuthError(translateAuthError(error.message));
        setGoogleSubmitting(false);
      }
    } catch (err: any) {
      setAuthError(translateAuthError(err?.message || 'Erro ao iniciar login com Google.'));
      setGoogleSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    if (!isSupabaseConfigured() || !supabase) {
      setAuthError('Autenticação indisponível: configure as chaves do Supabase neste ambiente.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setAuthError('Preencha seu e-mail e sua senha para continuar.');
      return;
    }

    if (authMode === 'signup' && password.length < 6) {
      setAuthError('Crie uma senha com pelo menos 6 caracteres.');
      return;
    }

    setAuthSubmitting(true);
    try {
      if (authMode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setAuthError(translateAuthError(error.message));
        } else if (data?.user) {
          setUser(data.user);
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) {
          setAuthError(translateAuthError(error.message));
        } else if (data?.session?.user) {
          setUser(data.session.user);
        } else {
          setAuthInfo(
            'Cadastro criado com sucesso! Confirme o link enviado para o seu e-mail e depois faça login.'
          );
          setAuthMode('login');
        }
      }
    } catch (err: any) {
      setAuthError(translateAuthError(err?.message || 'Falha na autenticação.'));
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    autoDetectTriggeredRef.current = false;
  };

  // ---------------- REGION & FILTER HELPERS ----------------
  const availableCitiesInRegion = useMemo(
    () => getCitiesForRegionGroup(selectedOperator, regionGroup),
    [selectedOperator, regionGroup]
  );

  const handleSelectRegionGroup = (group: RegionGroupKey | 'all') => {
    manualOverrideRef.current = true;
    setRegionGroup(group);
    if (group === 'niteroi') {
      setSelectedCity('Niterói');
    } else if (group === 'rio_de_janeiro') {
      setSelectedCity('Rio de Janeiro');
    } else if (group === 'sao_goncalo') {
      setSelectedCity('São Gonçalo');
    } else {
      setSelectedCity('all');
    }
  };

  // Unidades filtradas por Região + Cidade + Plano (antes do filtro de especialidade, para contadores dos chips)
  const unitsInRegionAndPlan = useMemo(() => {
    return selectedOperator.units.filter((unit) => {
      if (unit.isUnmarkedInPdf) return false;
      if (!unit.plans.includes(selectedPlanId)) return false;

      if (regionGroup !== 'all' && !unit.regionGroups.includes(regionGroup)) {
        return false;
      }

      if (selectedCity !== 'all') {
        const matchCity = unit.cities.some(
          (c) => normalizeText(c) === normalizeText(selectedCity)
        );
        if (!matchCity) return false;
      }

      return true;
    });
  }, [selectedOperator, selectedPlanId, regionGroup, selectedCity]);

  // Unidades citadas no PDF sem marcação ativa nas colunas exibidas no recorte
  const unmarkedUnitsInRegion = useMemo(() => {
    if (regionGroup !== 'rio_de_janeiro' && regionGroup !== 'all') return [];
    if (selectedCity !== 'all' && normalizeText(selectedCity) !== 'rio de janeiro') return [];
    if (selectedSpecialty === 'LABORATORIO') return [];

    return selectedOperator.units.filter((unit) => {
      if (!unit.isUnmarkedInPdf) return false;
      if (searchTerm.trim()) {
        const q = normalizeText(searchTerm);
        if (!normalizeText(unit.name).includes(q)) return false;
      }
      return true;
    });
  }, [selectedOperator, regionGroup, selectedCity, selectedSpecialty, searchTerm]);

  // Contadores por especialidade (para os chips)
  const specialtyCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: unitsInRegionAndPlan.length,
      EMERGENCIAS: unitsInRegionAndPlan.filter((u) => u.hasEmergency).length,
    };

    for (const key of SPECIALTY_FILTER_ORDER) {
      counts[key] = unitsInRegionAndPlan.filter((u) => u.specialties.includes(key)).length;
    }
    return counts;
  }, [unitsInRegionAndPlan]);

  // Resultado final aplicando Especialidade + Busca textual
  const filteredUnits = useMemo(() => {
    const query = normalizeText(searchTerm);

    const list = unitsInRegionAndPlan.filter((unit) => {
      if (selectedSpecialty === 'EMERGENCIAS') {
        if (!unit.hasEmergency) return false;
      } else if (selectedSpecialty !== 'ALL') {
        if (!unit.specialties.includes(selectedSpecialty)) return false;
      }

      if (query) {
        const nameMatch = normalizeText(unit.name).includes(query);
        const cityMatch = unit.cities.some((c) => normalizeText(c).includes(query));
        const specMatch = unit.specialties.some((s) =>
          normalizeText(SPECIALTY_CATALOG[s].fullLabel).includes(query)
        );
        const explicitMatch = (unit.explicitServices || []).some((s) =>
          normalizeText(s).includes(query)
        );
        if (!nameMatch && !cityMatch && !specMatch && !explicitMatch) {
          return false;
        }
      }

      return true;
    });

    // Ordenação: emergências primeiro, depois maior número de serviços, depois ordem alfabética
    return list.sort((a, b) => {
      if (a.category !== 'laboratorio' && b.category === 'laboratorio') return -1;
      if (a.category === 'laboratorio' && b.category !== 'laboratorio') return 1;
      if (a.hasEmergency !== b.hasEmergency) return a.hasEmergency ? -1 : 1;
      if (b.specialties.length !== a.specialties.length) {
        return b.specialties.length - a.specialties.length;
      }
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  }, [unitsInRegionAndPlan, selectedSpecialty, searchTerm]);

  const hospitalAndClinicUnits = useMemo(
    () => filteredUnits.filter((u) => u.category !== 'laboratorio'),
    [filteredUnits]
  );

  const labUnits = useMemo(
    () => filteredUnits.filter((u) => u.category === 'laboratorio'),
    [filteredUnits]
  );

  const emergencyUnitsCount = useMemo(
    () => hospitalAndClinicUnits.filter((u) => u.hasEmergency).length,
    [hospitalAndClinicUnits]
  );

  const selectedPlanObj = useMemo(
    () => selectedOperator.plans.find((p) => p.id === selectedPlanId) || selectedOperator.plans[0],
    [selectedOperator, selectedPlanId]
  );

  const activeRegionDisplayLabel = useMemo(() => {
    if (selectedCity !== 'all') {
      const cityItem = availableCitiesInRegion.find(
        (c) => normalizeText(c.city) === normalizeText(selectedCity)
      );
      return cityItem ? `${cityItem.city} - ${cityItem.state}` : selectedCity;
    }
    if (regionGroup === 'all') return 'Todas as regiões do documento';
    return REGION_GROUP_LABELS[regionGroup];
  }, [regionGroup, selectedCity, availableCitiesInRegion]);

  // Helper para renderizar os serviços traduzidos em linguagem simples de uma unidade
  const getLaypersonServices = (
    unit: NetworkUnit
  ): Array<{ label: string; isEmergency: boolean }> => {
    if (unit.explicitServices && unit.explicitServices.length > 0) {
      return unit.explicitServices.map((label) => ({
        label,
        isEmergency:
          normalizeText(label).includes('pronto-socorro') ||
          normalizeText(label).includes('emergencia'),
      }));
    }
    return unit.specialties.map((key) => ({
      label: SPECIALTY_CATALOG[key].fullLabel,
      isEmergency: SPECIALTY_CATALOG[key].isEmergency,
    }));
  };

  return (
    <section
      id="rede-especialidades"
      ref={sectionRef}
      className="py-12 sm:py-16 bg-white rounded-3xl border border-slate-200/90 shadow-sm w-full max-w-full overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* CABEÇALHO DA SEÇÃO */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-slate-100 pb-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <HeartPulse className="w-3.5 h-3.5 text-teal-600" />
              <span>Buscador Multioperadora de Rede, Emergências e Especialidades</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 tracking-tight">
              Onde meu plano atende e quais hospitais têm Pronto-Socorro?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Consulte hospitais, emergências (adulto, infantil, coração, ortopedia, maternidade e
              especialidades) e laboratórios da sua região — tudo traduzido em{' '}
              <strong className="text-slate-800">linguagem simples e sem siglas confusas</strong>.
              Módulo inicial ativo com a rede oficial da{' '}
              <strong className="text-slate-800">{selectedOperator.name}</strong> (
              {selectedOperator.ansRegister}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-medium text-slate-700">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>Dados oficiais do documento da operadora</span>
            </span>
          </div>
        </div>

        {/* ESTADO 1: CARREGANDO SESSÃO */}
        {authLoading && (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-7 h-7 animate-spin text-teal-600" />
            <p className="text-sm font-medium">Verificando seu acesso...</p>
          </div>
        )}

        {/* ESTADO 2: PORTA DE ENTRADA COM LOGIN (GOOGLE OU E-MAIL E SENHA) */}
        {!authLoading && !user && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Coluna de benefícios / explicação */}
            <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-teal-200 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Acesso gratuito para usuários cadastrados</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold font-display leading-snug">
                  Entre para consultar a rede completa, emergências e exames do seu plano.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Ao entrar com sua conta Google ou E-mail e Senha, você libera na hora a busca
                  detalhada por cidade, operadora, plano e tipo de atendimento.
                </p>

                <ul className="space-y-3 pt-2 text-sm text-slate-100">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Destaque imediato de Pronto-Socorro / Emergência:</strong> saiba
                      exatamente onde há emergência adulto, infantil, ortopedia, cardiologia,
                      ginecologia, olhos e otorrino.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Filtro ALL (Tudo na região) ou por necessidade:</strong> veja todos os
                      hospitais, maternidades, clínicas especializadas e laboratórios de exames em
                      um só lugar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Sem siglas indecifráveis:</strong> traduzimos cada código técnico da
                      operadora para português claro.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Cobertura detalhada:</strong> Niterói, Rio de Janeiro, São Gonçalo,
                      demais cidades do RJ, laboratórios e hospitais em outros estados do Brasil.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="px-2.5 py-1 rounded-lg bg-white/10 font-medium text-white">
                  Operadora ativa: Porto Saúde (P220 · P320 · P420 · P520)
                </span>
                <span className="text-teal-300">
                  Estrutura preparada para novas operadoras em breve
                </span>
              </div>
            </div>

            {/* Coluna de formulário de login */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-center space-y-5">
              <div className="space-y-1">
                <h4 className="text-lg font-bold font-display text-slate-900">
                  {authMode === 'login' ? 'Entrar para consultar' : 'Criar conta gratuita'}
                </h4>
                <p className="text-xs text-slate-500">
                  Use sua conta Google ou acesse com e-mail e senha para desbloquear o buscador.
                </p>
              </div>

              {/* Botão Entrar com Google */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleSubmitting || authSubmitting}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 shadow-xs transition-all min-h-[46px] disabled:opacity-60"
              >
                {googleSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                )}
                <span>{googleSubmitting ? 'Conectando ao Google...' : 'Entrar com Google'}</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-slate-50 px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  ou com e-mail e senha
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              {/* Abas Entrar / Criar conta */}
              <div className="grid grid-cols-2 p-1 bg-slate-200/70 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                    setAuthInfo(null);
                  }}
                  className={`py-2 rounded-lg transition-all ${
                    authMode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError(null);
                    setAuthInfo(null);
                  }}
                  className={`py-2 rounded-lg transition-all ${
                    authMode === 'signup'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Criar conta
                </button>
              </div>

              {authError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{authError}</span>
                </div>
              )}

              {authInfo && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
                  <span>{authInfo}</span>
                </div>
              )}

              <form onSubmit={handleEmailAuth} className="space-y-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="rede-auth-email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Seu e-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      id="rede-auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="rede-auth-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Sua senha
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      id="rede-auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={authMode === 'signup' ? 'Mínimo de 6 caracteres' : '••••••••'}
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Ocultar senha' : 'Ver senha'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting || googleSubmitting}
                  className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 min-h-[46px] disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processando...</span>
                    </>
                  ) : authMode === 'login' ? (
                    <span>Entrar e consultar rede</span>
                  ) : (
                    <span>Criar conta e liberar busca</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ESTADO 3: CONSULTA LIBERADA PARA USUÁRIO LOGADO */}
        {!authLoading && user && (
          <div className="space-y-6">
            {/* Barra do usuário autenticado */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-teal-50/70 border border-teal-200/80 px-4 py-3 rounded-2xl">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-teal-950">
                <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold">Consulta liberada</span>
                  <span className="text-teal-700 ml-1.5">
                    ({user.user_metadata?.full_name || user.email})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors self-start sm:self-auto"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>

            {/* PAINEL DE CONTROLES (OPERADORA + PLANO + REGIÃO + ESPECIALIDADE) */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-6">
              {/* LINHA 1: Operadora e Plano */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Seletor de Operadora (Multioperadora) */}
                <div className="lg:col-span-4 space-y-2">
                  <label
                    htmlFor="rede-operator-select"
                    className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    <Building2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>1. Operadora do Plano</span>
                  </label>
                  <select
                    id="rede-operator-select"
                    value={selectedOperatorId}
                    onChange={(e) => setSelectedOperatorId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
                  >
                    {NETWORK_OPERATORS_DATA.map((op) => (
                      <option key={op.id} value={op.id}>
                        {op.name} ({op.ansRegister})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500">
                    Fonte: {selectedOperator.documentReference}. Arquitetura preparada para novas
                    operadoras.
                  </p>
                </div>

                {/* Seletor de Plano */}
                <div className="lg:col-span-8 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                      <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                      <span>2. Escolha o seu plano da {selectedOperator.name}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {selectedOperator.plans.map((plan) => {
                      const isActive = plan.id === selectedPlanId;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={`px-3 py-2.5 rounded-xl border text-left transition-all min-h-[54px] ${
                            isActive
                              ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40'
                          }`}
                        >
                          <div className="text-xs sm:text-sm font-bold leading-tight">
                            {plan.label}
                          </div>
                          <div
                            className={`text-[10px] mt-0.5 line-clamp-1 ${
                              isActive ? 'text-teal-300' : 'text-slate-500'
                            }`}
                          >
                            {plan.tierDescription}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* LINHA 2: Região / Cidade + Detecção Automática GPS */}
              <div className="pt-5 border-t border-slate-200/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    <span>3. Onde você quer atendimento? (Cidade ou Região)</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      manualOverrideRef.current = false;
                      handleDetectLocation(false);
                    }}
                    disabled={isDetectingLocation}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors shadow-xs disabled:opacity-60 self-start sm:self-auto"
                  >
                    {isDetectingLocation ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isDetectingLocation ? 'Localizando...' : 'Detectar minha cidade (GPS)'}
                    </span>
                  </button>
                </div>

                {locationNotice && (
                  <div
                    className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs border ${
                      locationNotice.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : locationNotice.type === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-blue-50 border-blue-200 text-blue-900'
                    }`}
                  >
                    <span>{locationNotice.text}</span>
                    <button
                      type="button"
                      onClick={() => setLocationNotice(null)}
                      className="opacity-70 hover:opacity-100 shrink-0"
                      aria-label="Fechar aviso"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Botões de Região */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      'niteroi',
                      'rio_de_janeiro',
                      'sao_goncalo',
                      'demais_rj',
                      'outros_estados',
                    ] as RegionGroupKey[]
                  ).map((group) => {
                    const active = regionGroup === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => handleSelectRegionGroup(group)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all min-h-[40px] ${
                          active
                            ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400 hover:text-teal-800'
                        }`}
                      >
                        {REGION_GROUP_LABELS[group]}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => handleSelectRegionGroup('all')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all min-h-[40px] ${
                      regionGroup === 'all'
                        ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400 hover:text-teal-800'
                    }`}
                  >
                    Todas as Regiões
                  </button>
                </div>

                {/* Seletor de Cidade Específica + Busca Textual */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {(regionGroup === 'demais_rj' ||
                    regionGroup === 'outros_estados' ||
                    regionGroup === 'all') && (
                    <div>
                      <label
                        htmlFor="rede-city-select"
                        className="block text-[11px] font-semibold text-slate-600 mb-1"
                      >
                        Filtrar por cidade específica
                      </label>
                      <select
                        id="rede-city-select"
                        value={selectedCity}
                        onChange={(e) => {
                          manualOverrideRef.current = true;
                          setSelectedCity(e.target.value);
                        }}
                        className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[42px]"
                      >
                        <option value="all">
                          Todas as cidades ({availableCitiesInRegion.length} cidades)
                        </option>
                        {availableCitiesInRegion.map((item) => (
                          <option key={`${item.city}-${item.state}`} value={item.city}>
                            {item.city} - {item.state}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div
                    className={
                      regionGroup === 'demais_rj' ||
                      regionGroup === 'outros_estados' ||
                      regionGroup === 'all'
                        ? ''
                        : 'sm:col-span-2'
                    }
                  >
                    <label
                      htmlFor="rede-search-input"
                      className="block text-[11px] font-semibold text-slate-600 mb-1"
                    >
                      Buscar por nome do hospital, clínica, laboratório ou serviço
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        id="rede-search-input"
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Ex.: Hospital Icaraí, Cardiologia, Pediatria, Lafe..."
                        className="w-full pl-9 pr-9 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[42px]"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          onClick={() => setSearchTerm('')}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                          aria-label="Limpar busca"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* LINHA 3: Filtro ALL (Padrão) + Especialidades em linguagem simples */}
              <div className="pt-5 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Filter className="w-3.5 h-3.5 text-teal-600" />
                    <span>4. O que você precisa? (Padrão: ALL — Mostrar Tudo)</span>
                  </span>
                  {selectedSpecialty !== 'ALL' && (
                    <button
                      type="button"
                      onClick={() => setSelectedSpecialty('ALL')}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      Voltar para ALL (Mostrar Tudo)
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {/* Opção Principal: ALL */}
                  <button
                    type="button"
                    onClick={() => setSelectedSpecialty('ALL')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all min-h-[38px] ${
                      selectedSpecialty === 'ALL'
                        ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                        : 'bg-white border-slate-300 text-slate-800 hover:border-slate-500'
                    }`}
                  >
                    <span>ALL — Mostrar Tudo</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                        selectedSpecialty === 'ALL'
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {specialtyCounts.ALL || 0}
                    </span>
                  </button>

                  {/* Atalho de Emergências / Pronto-Socorro */}
                  <button
                    type="button"
                    onClick={() => setSelectedSpecialty('EMERGENCIAS')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all min-h-[38px] ${
                      selectedSpecialty === 'EMERGENCIAS'
                        ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                        : 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                    }`}
                  >
                    <Ambulance className="w-3.5 h-3.5" />
                    <span>Somente Pronto-Socorro / Emergência</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                        selectedSpecialty === 'EMERGENCIAS'
                          ? 'bg-white/20 text-white'
                          : 'bg-white text-rose-700'
                      }`}
                    >
                      {specialtyCounts.EMERGENCIAS || 0}
                    </span>
                  </button>

                  {/* Filtros por Especialidade traduzida */}
                  {SPECIALTY_FILTER_ORDER.map((specKey) => {
                    const count = specialtyCounts[specKey] || 0;
                    const def = SPECIALTY_CATALOG[specKey];
                    const active = selectedSpecialty === specKey;

                    // Mostra sempre as principais ou qualquer uma que tenha unidades na região/plano
                    if (
                      count === 0 &&
                      !['HG', 'PS_AD', 'PS_PED', 'MAT', 'PS_CARDIO', 'PS_ORTO', 'LABORATORIO'].includes(
                        specKey
                      )
                    ) {
                      return null;
                    }

                    return (
                      <button
                        key={specKey}
                        type="button"
                        onClick={() => setSelectedSpecialty(specKey)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all min-h-[38px] ${
                          active
                            ? def.isEmergency
                              ? 'bg-rose-600 border-rose-600 text-white shadow-xs font-semibold'
                              : 'bg-teal-600 border-teal-600 text-white shadow-xs font-semibold'
                            : count === 0
                            ? 'bg-slate-100/70 border-slate-200 text-slate-400 hover:text-slate-600'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400 hover:text-teal-900'
                        }`}
                      >
                        <span>{def.filterLabel}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RESUMO DOS RESULTADOS */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-teal-300 font-semibold uppercase tracking-wider">
                  {selectedOperator.name} · Plano {selectedPlanObj.label} · {activeRegionDisplayLabel}
                </div>
                <p className="text-sm sm:text-base font-medium leading-snug">
                  Encontramos{' '}
                  <strong className="text-white font-bold">
                    {hospitalAndClinicUnits.length} hospital(is)/clínica(s)
                  </strong>{' '}
                  {emergencyUnitsCount > 0 && (
                    <>
                      (sendo{' '}
                      <strong className="text-rose-300 font-bold">
                        {emergencyUnitsCount} com Pronto-Socorro / Emergência
                      </strong>
                      )
                    </>
                  )}{' '}
                  e{' '}
                  <strong className="text-teal-300 font-bold">
                    {labUnits.length} laboratório(s) de exames
                  </strong>
                  .
                </p>
              </div>

              {selectedSpecialty !== 'ALL' && (
                <div className="text-xs bg-white/10 border border-white/15 px-3 py-2 rounded-xl text-slate-200 shrink-0">
                  Filtro ativo:{' '}
                  <strong className="text-white">
                    {selectedSpecialty === 'EMERGENCIAS'
                      ? 'Somente Pronto-Socorro / Emergência'
                      : SPECIALTY_CATALOG[selectedSpecialty].filterLabel}
                  </strong>
                </div>
              )}
            </div>

            {/* AVISO DE URGÊNCIA E EMERGÊNCIA NACIONAL (DESTACADO EM OUTROS ESTADOS) */}
            {(regionGroup === 'outros_estados' || regionGroup === 'all') && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 text-xs sm:text-sm">
                <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-blue-950">
                    Cobertura Nacional de Urgência e Emergência ({selectedOperator.name})
                  </div>
                  <p className="text-blue-900/90 leading-relaxed">
                    {selectedOperator.nationalEmergencyNotice}
                  </p>
                </div>
              </div>
            )}

            {/* BLOCO 1: HOSPITAIS, PRONTOS-SOCORROS E CLÍNICAS ESPECIALIZADAS */}
            {hospitalAndClinicUnits.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-bold font-display text-slate-900 flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-teal-600" />
                    <span>
                      Hospitais, Prontos-Socorros e Clínicas Especializadas (
                      {hospitalAndClinicUnits.length})
                    </span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {hospitalAndClinicUnits.map((unit) => {
                    const services = getLaypersonServices(unit);
                    return (
                      <article
                        key={unit.id}
                        className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all ${
                          unit.hasEmergency
                            ? 'bg-white border-slate-200 hover:border-rose-300 shadow-xs hover:shadow-md'
                            : 'bg-white border-slate-200 hover:border-teal-300 shadow-xs hover:shadow-md'
                        }`}
                      >
                        <div className="space-y-3">
                          {/* Topo do Card: Nome + Selo de Emergência */}
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div>
                              <h4 className="text-base font-bold text-slate-900 leading-snug">
                                {unit.name}
                              </h4>
                              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>
                                  {unit.city} - {unit.state}
                                </span>
                              </div>
                            </div>

                            {unit.hasEmergency ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-bold uppercase tracking-wide shrink-0 self-start shadow-2xs">
                                <Ambulance className="w-3.5 h-3.5" />
                                <span>Pronto-Socorro / Emergência</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold shrink-0 self-start">
                                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                                <span>Internação / Especializado</span>
                              </span>
                            )}
                          </div>

                          {/* O que esta unidade atende (100% traduzido para leigo) */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              O que atende para o plano {selectedPlanObj.code}:
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {services.map((srv, i) => (
                                <span
                                  key={`${unit.id}-srv-${i}`}
                                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${
                                    srv.isEmergency
                                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                                      : 'bg-teal-50/80 border-teal-200/80 text-teal-900'
                                  }`}
                                >
                                  {srv.label}
                                </span>
                              ))}
                            </div>
                          </div>

                          {unit.note && (
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              {unit.note}
                            </p>
                          )}
                        </div>

                        {/* Rodapé: Planos que cobrem esta unidade */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-medium text-slate-500">
                            Planos cobertos:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {unit.plans.map((planCode) => {
                              const isCurrent = planCode === selectedPlanId;
                              return (
                                <span
                                  key={planCode}
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                    isCurrent
                                      ? 'bg-teal-600 text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {planCode}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BLOCO 2: LABORATÓRIOS E EXAMES DE SANGUE, IMAGEM E DIAGNÓSTICOS */}
            {labUnits.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-bold font-display text-slate-900 flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-indigo-600" />
                    <span>
                      Laboratórios — Exames de Sangue, Imagem e Diagnósticos ({labUnits.length})
                    </span>
                  </h3>
                  <span className="text-xs text-slate-500">
                    Unidades de diagnóstico liberadas para o plano {selectedPlanObj.label}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {labUnits.map((lab) => (
                    <article
                      key={lab.id}
                      className="bg-slate-50/80 hover:bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 p-4 flex flex-col justify-between gap-3 transition-all"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {lab.name}
                          </h4>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-bold shrink-0">
                            Exames
                          </span>
                        </div>

                        <p className="text-xs text-indigo-900 font-medium">
                          Exames de Sangue, Imagem e Diagnósticos
                        </p>

                        <div className="flex items-start gap-1.5 text-[11px] text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>
                            <strong>Cidades:</strong> {lab.cities.join(', ')} ({lab.state})
                          </span>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[10px] font-medium text-slate-500">{lab.note}</span>
                        <div className="flex flex-wrap gap-1">
                          {lab.plans.map((planCode) => (
                            <span
                              key={planCode}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                planCode === selectedPlanId
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-200/70 text-slate-600'
                              }`}
                            >
                              {planCode}
                            </span>
                          ))}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* ESTADO VAZIO */}
            {hospitalAndClinicUnits.length === 0 && labUnits.length === 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-white border border-slate-200 text-slate-400 mx-auto flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">
                  Nenhuma unidade encontrada para esta combinação de filtros
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
                  No documento oficial da <strong>{selectedOperator.name}</strong>, não há registros
                  para o filtro escolhido nesta cidade e plano. Tente voltar para{' '}
                  <strong>ALL (Mostrar Tudo)</strong> ou selecionar outro plano/cidade.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSpecialty('ALL');
                      setSearchTerm('');
                    }}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
                  >
                    Mostrar Tudo (ALL) nesta região
                  </button>
                </div>
              </div>
            )}

            {/* BLOCO 3: TRANSPARÊNCIA DOCUMENTAL (UNIDADES CITADAS SEM MARCAÇÃO ATIVA NO RECORTE DO PDF) */}
            {unmarkedUnitsInRegion.length > 0 && (
              <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-950">
                  <Info className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Outras unidades citadas na tabela do PDF no Rio de Janeiro (sem marcação ativa
                    no recorte exibido)
                  </span>
                </div>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  Para total fidelidade ao documento oficial ({selectedOperator.documentReference}),
                  as unidades abaixo constam listadas na relação da linha no PDF, porém sem marcação
                  ativa nas colunas exibidas no recorte — confirme a disponibilidade atualizada
                  antes do atendimento pelos canais oficiais da {selectedOperator.name}:
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {unmarkedUnitsInRegion.map((u) => (
                    <span
                      key={u.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-amber-950"
                    >
                      <span>{u.name}</span>
                      <span className="text-[10px] font-normal text-amber-700">
                        ({u.city} - {u.state})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
