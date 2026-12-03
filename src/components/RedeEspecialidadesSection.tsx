import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Ambulance,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FlaskConical,
  HeartPulse,
  Info,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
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
  RegionGroupKey,
  SPECIALTY_CATALOG,
  SPECIALTY_FILTER_ORDER,
  SpecialtyKey,
} from '../data/redeReferenciadaData';

interface RedeEspecialidadesSectionProps {
  /** Cidade/UF detectadas no app (usado apenas como sugestão opcional) */
  initialCity?: string;
  initialState?: string;
}

type QuizStep = 1 | 2 | 3 | 4;
type SpecialtyFilterValue = 'ALL' | 'EMERGENCIAS' | SpecialtyKey;

interface LocationOption {
  id: string;
  label: string;
  subtitle: string;
  regionGroup: RegionGroupKey | 'all';
  city: string; // 'all' ou nome exato da cidade
  keywords: string;
}

const SCROLL_RETURN_KEY = 'csb_scroll_to_rede_after_oauth';

/**
 * Mapa auxiliar apenas para associar bairros comuns digitados pelo usuário
 * às cidades já presentes no documento oficial (sem inventar unidades).
 */
const KNOWN_NEIGHBORHOOD_TO_CITY: Record<
  string,
  { regionGroup: RegionGroupKey; city: string; display: string }
> = {
  icarai: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  inga: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  itaipu: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  alameda: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  fonseca: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  'santa rosa': { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  'sao francisco': { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  camboinhas: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  piratininga: { regionGroup: 'niteroi', city: 'Niterói', display: 'Niterói - RJ' },
  alcantara: { regionGroup: 'sao_goncalo', city: 'São Gonçalo', display: 'São Gonçalo - RJ' },
  botafogo: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  copacabana: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  ipanema: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  leblon: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  gavea: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  laranjeiras: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  barra: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  'barra da tijuca': { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  tijuca: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  grajau: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  meier: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  jacarepagua: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  taquara: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  bangu: { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  'campo grande': { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  'ilha do governador': { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
  'santa cruz': { regionGroup: 'rio_de_janeiro', city: 'Rio de Janeiro', display: 'Rio de Janeiro - RJ' },
};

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
    return 'O login com Google ainda precisa ser ativado no painel do Supabase. Você pode entrar normalmente com E-mail e Senha abaixo.';
  }
  return message || 'Não foi possível concluir a autenticação. Tente novamente.';
}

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

  if (normUf && normUf !== 'RJ') {
    const foundByState = otherCities.find((item) => item.state === normUf);
    if (foundByState) {
      return {
        regionGroup: 'outros_estados',
        city: foundByState.city,
        matchedExact: false,
        label: `${foundByState.city} - ${foundByState.state}`,
      };
    }
    return {
      regionGroup: 'outros_estados',
      city: 'all',
      matchedExact: false,
      label: 'Outros Estados (Brasil)',
    };
  }

  if (normUf === 'RJ') {
    return {
      regionGroup: 'demais_rj',
      city: 'all',
      matchedExact: false,
      label: 'Demais Cidades do RJ',
    };
  }

  return {
    regionGroup: 'niteroi',
    city: 'Niterói',
    matchedExact: false,
    label: 'Niterói - RJ',
  };
}

export const RedeEspecialidadesSection: React.FC<RedeEspecialidadesSectionProps> = () => {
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

  // ---------------- QUIZ STEP STATE ----------------
  const [step, setStep] = useState<QuizStep>(1);
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>(
    NETWORK_OPERATORS_DATA[0].id
  );
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    NETWORK_OPERATORS_DATA[0].plans[0].id
  );
  const [regionGroup, setRegionGroup] = useState<RegionGroupKey | 'all'>('niteroi');
  const [selectedCity, setSelectedCity] = useState<string>('Niterói');
  const [locationLabel, setLocationLabel] = useState<string>('Niterói - RJ');
  const [locationInput, setLocationInput] = useState<string>('');
  const [neighborhoodFilter, setNeighborhoodFilter] = useState<string>('');

  // ---------------- STEP 4 VIEW & FILTER STATE ----------------
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyFilterValue>('ALL');
  const [showSpecialtyPanel, setShowSpecialtyPanel] = useState<boolean>(false);
  const [unitSearchTerm, setUnitSearchTerm] = useState<string>('');

  // ---------------- GEOLOCATION STATE ----------------
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationNotice, setLocationNotice] = useState<{
    type: 'success' | 'info' | 'warning';
    text: string;
  } | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const selectedOperator = useMemo(
    () =>
      NETWORK_OPERATORS_DATA.find((op) => op.id === selectedOperatorId) ||
      NETWORK_OPERATORS_DATA[0],
    [selectedOperatorId]
  );

  const selectedPlanObj = useMemo(
    () => selectedOperator.plans.find((p) => p.id === selectedPlanId) || selectedOperator.plans[0],
    [selectedOperator, selectedPlanId]
  );

  const scrollToSectionTop = () => {
    setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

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
      const loggedUser = session?.user ?? null;
      setUser(loggedUser);
      setAuthLoading(false);

      if (loggedUser) {
        setStep(1);
        try {
          if (sessionStorage.getItem(SCROLL_RETURN_KEY) === '1') {
            sessionStorage.removeItem(SCROLL_RETURN_KEY);
            scrollToSectionTop();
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

  // Lista completa de localidades disponíveis na operadora selecionada (para digitação livre + sugestões)
  const allLocationOptions = useMemo<LocationOption[]>(() => {
    const options: LocationOption[] = [
      {
        id: 'group-niteroi',
        label: 'Niterói - RJ',
        subtitle: 'Hospitais, emergências e laboratórios em Niterói',
        regionGroup: 'niteroi',
        city: 'Niterói',
        keywords: 'niteroi rj icarai inga itaipu alameda fonseca santa rosa sao francisco',
      },
      {
        id: 'group-rj',
        label: 'Rio de Janeiro (Capital) - RJ',
        subtitle: 'Hospitais, emergências, clínicas e exames na Capital',
        regionGroup: 'rio_de_janeiro',
        city: 'Rio de Janeiro',
        keywords:
          'rio de janeiro capital rj botafogo copacabana ipanema leblon barra tijuca grajau jacarepagua bangu meier gavea laranjeiras ilha do governador',
      },
      {
        id: 'group-sg',
        label: 'São Gonçalo - RJ',
        subtitle: 'Hospitais, emergências e laboratórios em São Gonçalo',
        regionGroup: 'sao_goncalo',
        city: 'São Gonçalo',
        keywords: 'sao goncalo rj alcantara',
      },
      {
        id: 'group-demais-rj',
        label: 'Demais Cidades do RJ',
        subtitle: 'Baixada, Região Serrana, Sul Fluminense, Lagos e Norte',
        regionGroup: 'demais_rj',
        city: 'all',
        keywords: 'demais cidades rj interior baixada serrana lagos estado rio de janeiro',
      },
      {
        id: 'group-outros-estados',
        label: 'Outros Estados (Brasil)',
        subtitle: 'Urgência/Emergência Nacional + hospitais de referência fora do RJ',
        regionGroup: 'outros_estados',
        city: 'all',
        keywords: 'outros estados brasil nacional viagem emergencia',
      },
      {
        id: 'group-all',
        label: 'Todas as Regiões do Documento',
        subtitle: 'Visualizar toda a rede disponível para o seu plano',
        regionGroup: 'all',
        city: 'all',
        keywords: 'todas regioes tudo brasil completo',
      },
    ];

    // Cidades específicas das Demais Cidades do RJ
    const demaisRjCities = getCitiesForRegionGroup(selectedOperator, 'demais_rj');
    for (const item of demaisRjCities) {
      options.push({
        id: `city-rj-${normalizeText(item.city)}`,
        label: `${item.city} - ${item.state}`,
        subtitle: 'Estado do Rio de Janeiro',
        regionGroup: 'demais_rj',
        city: item.city,
        keywords: `${normalizeText(item.city)} rj rio de janeiro`,
      });
    }

    // Cidades específicas de Outros Estados
    const otherStateCities = getCitiesForRegionGroup(selectedOperator, 'outros_estados');
    for (const item of otherStateCities) {
      options.push({
        id: `city-br-${normalizeText(item.city)}-${item.state}`,
        label: `${item.city} - ${item.state}`,
        subtitle: 'Urgência/Emergência Nacional (Outros Estados)',
        regionGroup: 'outros_estados',
        city: item.city,
        keywords: `${normalizeText(item.city)} ${item.state.toLowerCase()} outros estados brasil`,
      });
    }

    return options;
  }, [selectedOperator]);

  // Filtra sugestões enquanto o usuário digita na Etapa 3
  const filteredLocationSuggestions = useMemo(() => {
    const q = normalizeText(locationInput);
    if (!q) {
      // Sem texto digitado: exibe apenas os 6 atalhos principais limpos
      return allLocationOptions.slice(0, 6);
    }

    // Busca correspondências exatas ou parciais em cidade, UF ou keywords/bairros
    const matches = allLocationOptions.filter(
      (opt) => normalizeText(opt.label).includes(q) || opt.keywords.includes(q)
    );

    // Também verifica se o termo digitado aparece no nome de alguma unidade do plano (ex.: "Icaraí", "Taquara", "Pasteur")
    if (matches.length === 0) {
      const unitMatchedCities = new Set<string>();
      for (const u of selectedOperator.units) {
        if (!u.plans.includes(selectedPlanId)) continue;
        if (normalizeText(u.name).includes(q)) {
          u.cities.forEach((c) => unitMatchedCities.add(normalizeText(c)));
        }
      }
      if (unitMatchedCities.size > 0) {
        return allLocationOptions.filter(
          (opt) => opt.city !== 'all' && unitMatchedCities.has(normalizeText(opt.city))
        );
      }
    }

    return matches.slice(0, 8);
  }, [locationInput, allLocationOptions, selectedOperator, selectedPlanId]);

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
          setStep(1);
          scrollToSectionTop();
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
          setStep(1);
          scrollToSectionTop();
        } else {
          setAuthInfo(
            'Cadastro criado! Confirme o link enviado ao seu e-mail e faça login para continuar.'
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
    setStep(1);
    setLocationNotice(null);
    setLocationInput('');
    setNeighborhoodFilter('');
    setUnitSearchTerm('');
    setSelectedSpecialty('ALL');
    setShowSpecialtyPanel(false);
  };

  // ---------------- QUIZ NAVIGATION HANDLERS ----------------
  const handleChooseOperator = (operatorId: string) => {
    const op =
      NETWORK_OPERATORS_DATA.find((o) => o.id === operatorId) || NETWORK_OPERATORS_DATA[0];
    setSelectedOperatorId(op.id);
    if (!op.plans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(op.plans[0]?.id || '');
    }
    setStep(2);
    scrollToSectionTop();
  };

  const handleChoosePlan = (planId: string) => {
    setSelectedPlanId(planId);
    setLocationNotice(null);
    setStep(3);
    scrollToSectionTop();
  };

  const advanceToResults = (
    nextRegionGroup: RegionGroupKey | 'all',
    nextCity: string,
    nextLabel: string,
    nextNeighborhoodFilter = ''
  ) => {
    setRegionGroup(nextRegionGroup);
    setSelectedCity(nextCity);
    setLocationLabel(nextLabel);
    setNeighborhoodFilter(nextNeighborhoodFilter);
    setSelectedSpecialty('ALL');
    setShowSpecialtyPanel(false);
    setUnitSearchTerm('');
    setStep(4);
    scrollToSectionTop();
  };

  const handleChooseLocationOption = (opt: LocationOption) => {
    setLocationInput(opt.label);
    setLocationNotice(null);
    advanceToResults(opt.regionGroup, opt.city, opt.label, '');
  };

  const handleFreeTextLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = locationInput.trim();
    if (!raw) return;

    const q = normalizeText(raw);

    // 1. Verifica se é exatamente uma cidade/opção da lista
    const exactOption = allLocationOptions.find(
      (opt) =>
        normalizeText(opt.label) === q ||
        (opt.city !== 'all' && normalizeText(opt.city) === q)
    );
    if (exactOption) {
      handleChooseLocationOption(exactOption);
      return;
    }

    // 2. Verifica se é um bairro conhecido mapeado para uma cidade da base
    const matchedNeighborhoodKey = Object.keys(KNOWN_NEIGHBORHOOD_TO_CITY).find(
      (key) => q === key || q.includes(key)
    );
    if (matchedNeighborhoodKey) {
      const target = KNOWN_NEIGHBORHOOD_TO_CITY[matchedNeighborhoodKey];
      advanceToResults(target.regionGroup, target.city, `${raw} (${target.display})`, '');
      return;
    }

    // 3. Se houver correspondência nas sugestões filtradas, usa a primeira correspondência
    if (filteredLocationSuggestions.length > 0) {
      const first = filteredLocationSuggestions[0];
      handleChooseLocationOption(first);
      return;
    }

    // 4. Caso contrário, busca em toda a base do plano usando o termo digitado
    advanceToResults('all', 'all', `Busca por "${raw}"`, raw);
  };

  const handleDetectLocationGps = async () => {
    if (isDetectingLocation) return;
    setIsDetectingLocation(true);
    setLocationNotice({
      type: 'info',
      text: 'Identificando sua localização pelo navegador...',
    });

    try {
      const detected = await detectLocationByGps();
      const matched = matchLocationToOperator(selectedOperator, detected.city, detected.state);

      if (matched.matchedExact) {
        setLocationInput(matched.label);
        setLocationNotice({
          type: 'success',
          text: `Localização identificada: ${matched.label}.`,
        });
        advanceToResults(matched.regionGroup, matched.city, matched.label, '');
      } else {
        setLocationInput(`${detected.city} - ${detected.state}`);
        setLocationNotice({
          type: 'info',
          text: `Detectamos ${detected.city} - ${detected.state}. Exibindo opções compatíveis (${matched.label}) — ou digite outra cidade se preferir.`,
        });
        advanceToResults(
          matched.regionGroup,
          matched.city,
          `${detected.city} - ${detected.state} (${matched.label})`,
          ''
        );
      }
    } catch (err: any) {
      setLocationNotice({
        type: 'warning',
        text:
          err?.message ||
          'Não foi possível acessar o GPS. Digite sua cidade, bairro ou escolha uma sugestão abaixo.',
      });
    } finally {
      setIsDetectingLocation(false);
    }
  };

  const handleBackStep = () => {
    setLocationNotice(null);
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
    scrollToSectionTop();
  };

  // ---------------- STEP 4 DATA FILTERING ----------------
  const unitsInRegionAndPlan = useMemo(() => {
    const nbQuery = normalizeText(neighborhoodFilter);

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

      if (nbQuery) {
        const inName = normalizeText(unit.name).includes(nbQuery);
        const inCity = unit.cities.some((c) => normalizeText(c).includes(nbQuery));
        const inState = normalizeText(unit.state) === nbQuery;
        if (!inName && !inCity && !inState) return false;
      }

      return true;
    });
  }, [selectedOperator, selectedPlanId, regionGroup, selectedCity, neighborhoodFilter]);

  const unmarkedUnitsInRegion = useMemo(() => {
    if (regionGroup !== 'rio_de_janeiro' && regionGroup !== 'all') return [];
    if (selectedCity !== 'all' && normalizeText(selectedCity) !== 'rio de janeiro') return [];
    if (selectedSpecialty === 'LABORATORIO') return [];

    return selectedOperator.units.filter((unit) => {
      if (!unit.isUnmarkedInPdf) return false;
      if (unitSearchTerm.trim()) {
        const q = normalizeText(unitSearchTerm);
        if (!normalizeText(unit.name).includes(q)) return false;
      }
      return true;
    });
  }, [selectedOperator, regionGroup, selectedCity, selectedSpecialty, unitSearchTerm]);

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

  const filteredUnits = useMemo(() => {
    const query = normalizeText(unitSearchTerm);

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

    return list.sort((a, b) => {
      if (a.category !== 'laboratorio' && b.category === 'laboratorio') return -1;
      if (a.category === 'laboratorio' && b.category === 'laboratorio') {
        return a.name.localeCompare(b.name, 'pt-BR');
      }
      if (a.hasEmergency !== b.hasEmergency) return a.hasEmergency ? -1 : 1;
      if (b.specialties.length !== a.specialties.length) {
        return b.specialties.length - a.specialties.length;
      }
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  }, [unitsInRegionAndPlan, selectedSpecialty, unitSearchTerm]);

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

  const progressPercent = step * 25;

  return (
    <section
      id="rede-especialidades"
      ref={sectionRef}
      className="py-10 sm:py-14 bg-slate-50/70 rounded-3xl border border-slate-200/80 w-full max-w-full overflow-hidden"
    >
      <div
        className={`mx-auto px-4 sm:px-6 transition-all duration-300 ${
          user && step === 4 ? 'max-w-5xl' : 'max-w-2xl'
        }`}
      >
        {/* CARD PRINCIPAL DO ASSISTENTE / QUIZ */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          {/* TOPO CLEAN: CARREGANDO */}
          {authLoading && (
            <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
              <p className="text-sm font-medium">Preparando consulta de rede...</p>
            </div>
          )}

          {/* ================================================================
              ETAPA 0 — LOGIN PRIMEIRO (CLEAN, FOCADO E DIRETO AO PONTO)
          ================================================================ */}
          {!authLoading && !user && (
            <div className="p-6 sm:p-10 space-y-6">
              <div className="text-center space-y-2.5 max-w-md mx-auto">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
                  <HeartPulse className="w-3.5 h-3.5 text-teal-600" />
                  <span>Consulta de Rede Credenciada e Emergências</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 tracking-tight">
                  Descubra onde seu plano atende
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Entre em segundos para consultar hospitais, prontos-socorros, especialidades e
                  exames da sua região em linguagem simples.
                </p>
              </div>

              <div className="max-w-md mx-auto space-y-4">
                {/* Botão Entrar com Google */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={googleSubmitting || authSubmitting}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white hover:bg-slate-50 border border-slate-300 rounded-2xl text-sm font-semibold text-slate-800 shadow-2xs transition-all min-h-[48px] disabled:opacity-60"
                >
                  {googleSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                  ) : (
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

                <div className="relative flex items-center justify-center py-1">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                    ou com e-mail e senha
                  </span>
                  <div className="border-t border-slate-200 w-full" />
                </div>

                {/* Abas Entrar / Criar conta */}
                <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                      setAuthInfo(null);
                    }}
                    className={`py-2 rounded-lg transition-all ${
                      authMode === 'login'
                        ? 'bg-white text-slate-900 shadow-2xs'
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
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Criar conta gratuita
                  </button>
                </div>

                {authError && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{authError}</span>
                  </div>
                )}

                {authInfo && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
                    <span>{authInfo}</span>
                  </div>
                )}

                <form onSubmit={handleEmailAuth} className="space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="rede-quiz-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      E-mail
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        ref={emailInputRef}
                        id="rede-quiz-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="voce@exemplo.com"
                        className="w-full pl-10 pr-3.5 py-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="rede-quiz-password"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Senha
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        id="rede-quiz-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={authMode === 'signup' ? 'Mínimo de 6 caracteres' : '••••••••'}
                        className="w-full pl-10 pr-10 py-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                        aria-label={showPassword ? 'Ocultar senha' : 'Ver senha'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authSubmitting || googleSubmitting}
                    className="w-full py-3.5 px-4 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-2xl shadow-xs transition-colors flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60"
                  >
                    {authSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Entrando...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {authMode === 'login'
                            ? 'Entrar e iniciar consulta'
                            : 'Criar conta e iniciar consulta'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <p className="text-[11px] text-center text-slate-400 pt-1">
                  Dados oficiais de rede credenciada · Gratuito e sem compromisso.
                </p>
              </div>
            </div>
          )}

          {/* ================================================================
              FLUXO AUTENTICADO — QUIZ PASSO A PASSO (1 ETAPA POR VEZ)
          ================================================================ */}
          {!authLoading && user && (
            <>
              {/* Barra Superior de Progresso + Usuário */}
              <div className="px-5 sm:px-8 pt-5 pb-4 border-b border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={handleBackStep}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Voltar</span>
                      </button>
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      Etapa {step} de 4
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                      <span className="max-w-[180px] truncate">
                        {user.user_metadata?.full_name || user.email}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors"
                      title="Sair da conta"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sair</span>
                    </button>
                  </div>
                </div>

                {/* Barra de progresso limpa */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* CONTEÚDO DA ETAPA ATIVA */}
              <div className="p-6 sm:p-9">
                {/* ----------------------------------------------------------
                    ETAPA 1 — ESCOLHA DA OPERADORA
                ---------------------------------------------------------- */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                        Qual é a operadora do seu plano?
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Selecione a operadora para avançar. Nossa consulta é modular e pronta para
                        receber novas operadoras.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {NETWORK_OPERATORS_DATA.map((op) => {
                        const isSelected = op.id === selectedOperatorId;
                        return (
                          <button
                            key={op.id}
                            type="button"
                            onClick={() => handleChooseOperator(op.id)}
                            className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center justify-between gap-4 group ${
                              isSelected
                                ? 'bg-teal-50/50 border-teal-500 ring-1 ring-teal-500/30'
                                : 'bg-white border-slate-200 hover:border-teal-400 hover:bg-slate-50/60'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-base sm:text-lg font-bold text-slate-900">
                                  {op.name}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-semibold">
                                  {op.ansRegister}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {op.documentReference} · {op.plans.length} linhas de planos
                                disponíveis
                              </p>
                            </div>

                            <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                              <ChevronRight className="w-5 h-5" />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                      <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>
                        Todas as informações são fiéis ao documento oficial da operadora, sem
                        siglas técnicas soltas.
                      </span>
                    </div>
                  </div>
                )}

                {/* ----------------------------------------------------------
                    ETAPA 2 — ESCOLHA DO PLANO DA OPERADORA
                ---------------------------------------------------------- */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{selectedOperator.name}</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                        Qual é o seu plano?
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Toque no seu plano para ver exatamente os hospitais, emergências e exames
                        cobertos.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {selectedOperator.plans.map((plan) => {
                        const isSelected = plan.id === selectedPlanId;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => handleChoosePlan(plan.id)}
                            className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-3 group ${
                              isSelected
                                ? 'bg-teal-50/50 border-teal-500 ring-1 ring-teal-500/30'
                                : 'bg-white border-slate-200 hover:border-teal-400 hover:bg-slate-50/70'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="text-base font-bold text-slate-900 leading-snug">
                                {plan.label}
                              </div>
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {plan.tierDescription}
                              </p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ----------------------------------------------------------
                    ETAPA 3 — LOCALIZAÇÃO (DETECTAR + DIGITAR LIVREMENTE)
                ---------------------------------------------------------- */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-teal-800">
                        <span className="bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
                          {selectedOperator.name}
                        </span>
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
                          {selectedPlanObj.label}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                        Onde você precisa de atendimento?
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Use sua localização automática ou digite livremente sua cidade, bairro ou
                        região.
                      </p>
                    </div>

                    {/* Ação 1: Botão de Detecção Automática (GPS) */}
                    <button
                      type="button"
                      onClick={handleDetectLocationGps}
                      disabled={isDetectingLocation}
                      className="w-full py-3.5 px-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2.5 min-h-[50px] disabled:opacity-60"
                    >
                      {isDetectingLocation ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Detectando sua localização...</span>
                        </>
                      ) : (
                        <>
                          <Navigation className="w-4 h-4" />
                          <span>Detectar minha localização automaticamente</span>
                        </>
                      )}
                    </button>

                    {locationNotice && (
                      <div
                        className={`flex items-start gap-2.5 p-3.5 rounded-xl text-xs leading-relaxed border ${
                          locationNotice.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : locationNotice.type === 'warning'
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : 'bg-blue-50 border-blue-200 text-blue-900'
                        }`}
                      >
                        <Info className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{locationNotice.text}</span>
                      </div>
                    )}

                    {/* Divisor */}
                    <div className="relative flex items-center justify-center">
                      <div className="border-t border-slate-200 w-full" />
                      <span className="bg-white px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                        ou digite cidade, bairro ou região
                      </span>
                      <div className="border-t border-slate-200 w-full" />
                    </div>

                    {/* Ação 2: Campo de texto livre com filtro/sugestões */}
                    <form onSubmit={handleFreeTextLocationSubmit} className="space-y-3">
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={locationInput}
                          onChange={(e) => setLocationInput(e.target.value)}
                          placeholder="Ex.: Niterói, Icaraí, Rio de Janeiro, São Gonçalo, Petrópolis..."
                          className="w-full pl-10 pr-10 py-3 text-sm bg-white border border-slate-300 rounded-2xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[48px]"
                        />
                        {locationInput && (
                          <button
                            type="button"
                            onClick={() => setLocationInput('')}
                            className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                            aria-label="Limpar campo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {locationInput.trim() && (
                        <button
                          type="submit"
                          className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 min-h-[46px]"
                        >
                          <span>Buscar rede em &ldquo;{locationInput.trim()}&rdquo;</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </form>

                    {/* Sugestões rápidas filtradas dinamicamente */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold text-slate-500">
                        {locationInput.trim()
                          ? 'Localidades encontradas:'
                          : 'Escolha rápida de região:'}
                      </div>

                      {filteredLocationSuggestions.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {filteredLocationSuggestions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleChooseLocationOption(opt)}
                              className="text-left p-3.5 rounded-2xl border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 transition-all flex items-center justify-between gap-2.5 group"
                            >
                              <div className="space-y-0.5">
                                <div className="text-sm font-bold text-slate-900 leading-snug">
                                  {opt.label}
                                </div>
                                <div className="text-xs text-slate-500 leading-snug">
                                  {opt.subtitle}
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 shrink-0" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                          Nenhuma cidade exata com esse nome na lista rápida. Clique em{' '}
                          <strong>Buscar rede</strong> acima para pesquisar em toda a base do seu
                          plano.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* ----------------------------------------------------------
                    ETAPA 4 — RESULTADOS ("VER TUDO" OU ESPECIALIDADE)
                ---------------------------------------------------------- */}
                {step === 4 && (
                  <div className="space-y-6">
                    {/* Cabeçalho resumido da escolha + atalhos para trocar */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 font-semibold hover:bg-teal-100 transition-colors"
                          >
                            {selectedOperator.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 transition-colors"
                          >
                            {selectedPlanObj.label}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStep(3)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 transition-colors"
                          >
                            <MapPin className="w-3 h-3 text-teal-600" />
                            <span>{locationLabel}</span>
                          </button>
                        </div>

                        <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                          Rede disponível para você
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          Encontramos{' '}
                          <strong className="text-slate-900">
                            {hospitalAndClinicUnits.length} hospital(is)/clínica(s)
                          </strong>
                          {emergencyUnitsCount > 0 && (
                            <>
                              {' '}
                              (
                              <strong className="text-rose-700">
                                {emergencyUnitsCount} com Pronto-Socorro / Emergência
                              </strong>
                              )
                            </>
                          )}{' '}
                          e{' '}
                          <strong className="text-indigo-700">
                            {labUnits.length} laboratório(s) de exames
                          </strong>
                          .
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-teal-400 text-xs font-semibold text-slate-700 hover:text-teal-800 transition-colors shrink-0 self-start"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Trocar cidade</span>
                      </button>
                    </div>

                    {/* ESCOLHA CLARA: VER TUDO OU FILTRAR POR ESPECIALIDADE */}
                    <div className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Botão 1: VER TUDO */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSpecialty('ALL');
                            setShowSpecialtyPanel(false);
                          }}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                            selectedSpecialty === 'ALL' && !showSpecialtyPanel
                              ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Layers className="w-4 h-4 shrink-0" />
                            <div>
                              <div className="text-sm font-bold leading-tight">Ver Tudo</div>
                              <div
                                className={`text-[11px] mt-0.5 ${
                                  selectedSpecialty === 'ALL' && !showSpecialtyPanel
                                    ? 'text-slate-300'
                                    : 'text-slate-500'
                                }`}
                              >
                                Hospitais, emergências e exames
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-xs font-bold shrink-0 ${
                              selectedSpecialty === 'ALL' && !showSpecialtyPanel
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {specialtyCounts.ALL || 0}
                          </span>
                        </button>

                        {/* Botão 2: SOMENTE EMERGÊNCIAS */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSpecialty('EMERGENCIAS');
                            setShowSpecialtyPanel(false);
                          }}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                            selectedSpecialty === 'EMERGENCIAS'
                              ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                              : 'bg-rose-50/60 border-rose-200 text-rose-900 hover:bg-rose-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Ambulance className="w-4 h-4 shrink-0" />
                            <div>
                              <div className="text-sm font-bold leading-tight">Pronto-Socorro</div>
                              <div
                                className={`text-[11px] mt-0.5 ${
                                  selectedSpecialty === 'EMERGENCIAS'
                                    ? 'text-rose-100'
                                    : 'text-rose-700'
                                }`}
                              >
                                Somente emergências
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-xs font-bold shrink-0 ${
                              selectedSpecialty === 'EMERGENCIAS'
                                ? 'bg-white/20 text-white'
                                : 'bg-white text-rose-700'
                            }`}
                          >
                            {specialtyCounts.EMERGENCIAS || 0}
                          </span>
                        </button>

                        {/* Botão 3: FILTRAR POR ESPECIALIDADE */}
                        <button
                          type="button"
                          onClick={() => setShowSpecialtyPanel((prev) => !prev)}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                            showSpecialtyPanel ||
                            (selectedSpecialty !== 'ALL' && selectedSpecialty !== 'EMERGENCIAS')
                              ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Stethoscope className="w-4 h-4 shrink-0" />
                            <div>
                              <div className="text-sm font-bold leading-tight">Especialidade</div>
                              <div
                                className={`text-[11px] mt-0.5 ${
                                  showSpecialtyPanel ||
                                  (selectedSpecialty !== 'ALL' &&
                                    selectedSpecialty !== 'EMERGENCIAS')
                                    ? 'text-teal-100'
                                    : 'text-slate-500'
                                }`}
                              >
                                {selectedSpecialty !== 'ALL' && selectedSpecialty !== 'EMERGENCIAS'
                                  ? SPECIALTY_CATALOG[selectedSpecialty].filterLabel
                                  : 'Escolher tipo de atendimento'}
                              </div>
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 transition-transform ${
                              showSpecialtyPanel ? 'rotate-90' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Painel limpo de escolha de especialidade em linguagem simples */}
                      {(showSpecialtyPanel ||
                        (selectedSpecialty !== 'ALL' && selectedSpecialty !== 'EMERGENCIAS')) && (
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-700">
                              Escolha uma especialidade ou tipo de exame:
                            </span>
                            {selectedSpecialty !== 'ALL' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSpecialty('ALL');
                                  setShowSpecialtyPanel(false);
                                }}
                                className="text-xs font-semibold text-teal-700 hover:underline"
                              >
                                Limpar e Ver Tudo
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {SPECIALTY_FILTER_ORDER.map((specKey) => {
                              const count = specialtyCounts[specKey] || 0;
                              const def = SPECIALTY_CATALOG[specKey];
                              const active = selectedSpecialty === specKey;

                              if (count === 0 && !active) return null;

                              return (
                                <button
                                  key={specKey}
                                  type="button"
                                  onClick={() => setSelectedSpecialty(specKey)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                                    active
                                      ? def.isEmergency
                                        ? 'bg-rose-600 border-rose-600 text-white'
                                        : 'bg-teal-600 border-teal-600 text-white'
                                      : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400'
                                  }`}
                                >
                                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                                  <span>{def.filterLabel}</span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${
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
                      )}

                      {/* Campo sutil de busca rápida dentro dos resultados */}
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={unitSearchTerm}
                          onChange={(e) => setUnitSearchTerm(e.target.value)}
                          placeholder="Filtrar resultados por nome de hospital, clínica ou laboratório..."
                          className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        {unitSearchTerm && (
                          <button
                            type="button"
                            onClick={() => setUnitSearchTerm('')}
                            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                            aria-label="Limpar filtro"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Aviso de Urgência e Emergência Nacional quando aplicável */}
                    {(regionGroup === 'outros_estados' || regionGroup === 'all') && (
                      <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 text-xs sm:text-sm leading-relaxed">
                        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{selectedOperator.nationalEmergencyNotice}</span>
                      </div>
                    )}

                    {/* BLOCO 1: HOSPITAIS, PRONTOS-SOCORROS E CLÍNICAS */}
                    {hospitalAndClinicUnits.length > 0 && (
                      <div className="space-y-3.5">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                          <Stethoscope className="w-4 h-4 text-teal-600" />
                          <span>
                            Hospitais, Prontos-Socorros e Clínicas ({hospitalAndClinicUnits.length})
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {hospitalAndClinicUnits.map((unit) => {
                            const services = getLaypersonServices(unit);
                            return (
                              <article
                                key={unit.id}
                                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-teal-300 transition-colors"
                              >
                                <div className="space-y-3">
                                  <div className="flex flex-col gap-2">
                                    <div className="flex items-start justify-between gap-2">
                                      <h4 className="text-base font-bold text-slate-900 leading-snug">
                                        {unit.name}
                                      </h4>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>
                                          {unit.city} - {unit.state}
                                        </span>
                                      </span>

                                      {unit.hasEmergency ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold">
                                          <Ambulance className="w-3 h-3" />
                                          <span>Pronto-Socorro / Emergência</span>
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                                          <Building2 className="w-3 h-3 text-slate-500" />
                                          <span>Internação / Especializado</span>
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Serviços em linguagem simples (sem siglas soltas e sem corte) */}
                                  <div className="flex flex-wrap gap-1.5">
                                    {services.map((srv, idx) => (
                                      <span
                                        key={`${unit.id}-srv-${idx}`}
                                        className={`inline-block px-2.5 py-1 rounded-lg text-xs font-medium leading-snug border ${
                                          srv.isEmergency
                                            ? 'bg-rose-50 border-rose-200 text-rose-900'
                                            : 'bg-teal-50/70 border-teal-200/80 text-teal-900'
                                        }`}
                                      >
                                        {srv.label}
                                      </span>
                                    ))}
                                  </div>

                                  {unit.note && (
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                      {unit.note}
                                    </p>
                                  )}
                                </div>

                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                                  <span className="text-[11px] font-medium text-slate-500">
                                    Planos cobertos:
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {unit.plans.map((planCode) => (
                                      <span
                                        key={planCode}
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                          planCode === selectedPlanId
                                            ? 'bg-teal-600 text-white'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}
                                      >
                                        {planCode}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* BLOCO 2: LABORATÓRIOS E EXAMES */}
                    {labUnits.length > 0 && (
                      <div className="space-y-3.5 pt-2">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                          <FlaskConical className="w-4 h-4 text-indigo-600" />
                          <span>
                            Laboratórios — Exames de Sangue, Imagem e Diagnósticos (
                            {labUnits.length})
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {labUnits.map((lab) => (
                            <article
                              key={lab.id}
                              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-2">
                                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                  {lab.name}
                                </h4>
                                <p className="text-xs font-medium text-indigo-800 leading-snug">
                                  Exames de Sangue, Imagem e Diagnósticos
                                </p>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  <strong>Cidades:</strong> {lab.cities.join(', ')} ({lab.state})
                                </p>
                              </div>

                              <div className="pt-2.5 border-t border-slate-200/70 space-y-2">
                                {lab.note && (
                                  <div className="text-[11px] font-medium text-slate-600 leading-snug">
                                    {lab.note}
                                  </div>
                                )}
                                <div className="flex flex-wrap gap-1">
                                  {lab.plans.map((planCode) => (
                                    <span
                                      key={planCode}
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                        planCode === selectedPlanId
                                          ? 'bg-indigo-600 text-white'
                                          : 'bg-slate-200/70 text-slate-700'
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
                      <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                        <h4 className="text-base font-bold text-slate-900">
                          Nenhuma unidade encontrada para esse filtro
                        </h4>
                        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                          Tente clicar em <strong>Ver Tudo</strong> ou escolher outra cidade ou
                          plano.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSpecialty('ALL');
                              setShowSpecialtyPanel(false);
                              setUnitSearchTerm('');
                            }}
                            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
                          >
                            Ver Tudo nesta região
                          </button>
                          <button
                            type="button"
                            onClick={() => setStep(3)}
                            className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                          >
                            Trocar localização
                          </button>
                        </div>
                      </div>
                    )}

                    {/* BLOCO 3: TRANSPARÊNCIA DOCUMENTAL (UNIDADES CITADAS NO PDF SEM MARCAÇÃO ATIVA NO RECORTE) */}
                    {unmarkedUnitsInRegion.length > 0 && (
                      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                          <Info className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            Outras unidades citadas no PDF no Rio de Janeiro (sem marcação ativa no
                            recorte exibido)
                          </span>
                        </div>
                        <p className="text-xs text-amber-900 leading-relaxed">
                          Constam na relação da linha no documento oficial (
                          {selectedOperator.documentReference}), sem marcação ativa nas colunas
                          exibidas — confirme cobertura nos canais da {selectedOperator.name}:
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {unmarkedUnitsInRegion.map((u) => (
                            <span
                              key={u.id}
                              className="px-3 py-1 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-amber-950"
                            >
                              {u.name} ({u.city} - {u.state})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
