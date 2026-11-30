import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  User,
  Users,
  Check,
  ArrowRight,
  ArrowLeft,
  Shield,
  MapPin,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  Crosshair,
  Loader2,
  Lock,
  PhoneCall,
  Calendar,
  HeartHandshake,
  Download,
  FileText,
} from 'lucide-react';
import {
  AccommodationType,
  Beneficiary,
  CalculatedPlanQuote,
  ContractType,
  CopayType,
  CoverageArea,
  QuoteInput,
} from '../types/healthPlan';
import { BRAZILIAN_STATES, HEALTH_PLANS_DATABASE } from '../data/healthPlans';
import {
  calculateAllPlanQuotes,
  calculateSinglePlanQuote,
  getAnsAgeBracket,
} from '../utils/pricingEngine';
import {
  detectLocationByGps,
  detectLocationByIp,
  fetchIbgeCitiesByUf,
} from '../utils/locationService';
import { saveLead } from '../services/supabase';
import { downloadQuotePdf } from '../utils/pdfGenerator';

// Sugestões simples de parentesco para quem nunca teve plano
export const FRIENDLY_RELATIONSHIPS = [
  'Titular (Eu)',
  'Cônjuge / Esposo(a)',
  'Filho(a)',
  'Pai ou Mãe',
  'Irmão / Irmã',
  'Enteado(a)',
  'Outro familiar',
];

interface RelationshipFieldProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
}

const RelationshipField: React.FC<RelationshipFieldProps> = ({ id, value, onChange }) => {
  const normalizedValue = useMemo(() => {
    if (!value || value === 'Titular' || value === 'titular') return 'Titular (Eu)';
    if (value.includes('Cônjuge') || value.includes('Esposo') || value === 'conjuge') return 'Cônjuge / Esposo(a)';
    if (value.includes('Filho') || value === 'filho') return 'Filho(a)';
    if (value.includes('Pai') || value.includes('Mãe') || value === 'pais') return 'Pai ou Mãe';
    if (value.includes('Irmão') || value.includes('Irmã')) return 'Irmão / Irmã';
    return value;
  }, [value]);

  const isPreset = FRIENDLY_RELATIONSHIPS.includes(normalizedValue);
  const [isCustomMode, setIsCustomMode] = useState(!isPreset && Boolean(value));

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold text-slate-700 block">
          Parentesco
        </label>
        <button
          type="button"
          onClick={() => setIsCustomMode(!isCustomMode)}
          className="text-[11px] font-medium text-teal-700 hover:text-teal-900 transition-colors"
        >
          {isCustomMode ? 'Ver opções comuns' : 'Outro vínculo ✏️'}
        </button>
      </div>

      {isCustomMode ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ex: Sobrinho, Sócio, Tia..."
          className="w-full px-3 py-2.5 bg-white border border-teal-500 ring-1 ring-teal-200 rounded-xl text-xs text-slate-900 focus:outline-none min-h-[44px]"
        />
      ) : (
        <select
          value={isPreset ? normalizedValue : 'custom_entry'}
          onChange={(e) => {
            if (e.target.value === 'custom_entry') {
              setIsCustomMode(true);
            } else {
              onChange(e.target.value);
            }
          }}
          className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
        >
          {FRIENDLY_RELATIONSHIPS.map((rel) => (
            <option key={rel} value={rel}>
              {rel}
            </option>
          ))}
          <option value="custom_entry">✏️ Outro (digitar livremente...)</option>
        </select>
      )}
    </div>
  );
};

export type WizardPriority = 'menor_preco' | 'conforto' | 'sem_copart' | 'nacional';

interface QuoteWizardProps {
  currentInput: QuoteInput;
  onUpdateInput: (newInput: QuoteInput) => void;
  onSimulate?: () => void;
}

// Formatadores de máscara
const formatPhoneMask = (val: string) => {
  const digits = val.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const formatCnpjMask = (val: string) => {
  const digits = val.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
};

export const QuoteWizard: React.FC<QuoteWizardProps> = ({
  currentInput,
  onUpdateInput,
  onSimulate,
}) => {
  // Passos do Wizard: 1, 2, 3 ou 4
  const [step, setStep] = useState<number>(1);
  const [selectedPriority, setSelectedPriority] = useState<WizardPriority>('conforto');
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);

  // Protocolo Único da Cotação (#CSB-xxxx)
  const [protocolCode] = useState<string>(() => {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `#CSB-${num}`;
  });

  // IBGE Cidades e Validação
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState<boolean>(false);
  const [locationValidationWarning, setLocationValidationWarning] = useState<string | null>(null);

  // CNPJ no formulário final
  const [cnpjInput, setCnpjInput] = useState<string>(currentInput.cnpj || '');

  // Dados de contato do Passo 4
  const [leadName, setLeadName] = useState<string>('');
  const [leadPhone, setLeadPhone] = useState<string>('');
  const [leadEmail, setLeadEmail] = useState<string>('');
  const [isSubmittingLead, setIsSubmittingLead] = useState<boolean>(false);
  const [leadSaved, setLeadSaved] = useState<boolean>(false);
  const [savedLeadData, setSavedLeadData] = useState<{ name: string; phone: string } | null>(null);

  // Pré-preenchimento automático de UF e Cidade por IP
  useEffect(() => {
    if (!currentInput.city) {
      detectLocationByIp().then((loc) => {
        if (loc && loc.city && loc.state) {
          onUpdateInput({
            ...currentInput,
            city: loc.city,
            state: loc.state,
            detectedLocation: loc,
          });
        }
      }).catch(() => {});
    }
  }, []);

  // Carrega cidades do IBGE sempre que o Estado (UF) mudar
  useEffect(() => {
    let isMounted = true;
    setIsLoadingCities(true);
    fetchIbgeCitiesByUf(currentInput.state)
      .then((cities) => {
        if (isMounted) {
          setAvailableCities(cities);
          setIsLoadingCities(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoadingCities(false);
      });
    return () => {
      isMounted = false;
    };
  }, [currentInput.state]);

  // Rolagem suave com compensação para cabeçalho fixo no mobile
  const scrollToTarget = (targetId: string, delay: number = 50) => {
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, delay);
  };

  const scrollToSimulator = () => scrollToTarget('simulador', 40);

  const updateField = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) => {
    onUpdateInput({
      ...currentInput,
      [key]: value,
    });
  };

  // Detecção por GPS com avanço automático imediato para "Para quem é o plano?"
  const handleGpsDetect = async () => {
    setIsDetectingGps(true);
    setLocationFeedback(null);
    setLocationValidationWarning(null);
    try {
      const loc = await detectLocationByGps();
      if (loc && loc.city && loc.state) {
        onUpdateInput({
          ...currentInput,
          city: loc.city,
          state: loc.state,
          detectedLocation: loc,
        });
        setLocationFeedback(`Localização detectada: ${loc.city}, ${loc.state} ✓`);

        // Avanço automático imediato no mobile/desktop para a seção do perfil
        scrollToTarget('secao-perfil', 200);

        setTimeout(() => {
          setLocationFeedback(null);
        }, 4000);
      } else {
        setLocationFeedback('Localização incompleta. Por favor, confirme seu Estado e Cidade nos campos abaixo.');
      }
    } catch (err: any) {
      setLocationFeedback(err.message || 'Não conseguimos obter sinal de GPS. Selecione sua UF e Cidade abaixo.');
    } finally {
      setIsDetectingGps(false);
    }
  };

  // Passo 1: Selecionar contratação com validação obrigatória de UF e Cidade
  const handleSelectContractType = (type: ContractType) => {
    if (!currentInput.state?.trim() || !currentInput.city?.trim()) {
      setLocationValidationWarning('Por favor, confirme seu Estado (UF) e Cidade antes de selecionar o plano.');
      scrollToTarget('secao-localizacao', 40);
      return;
    }
    setLocationValidationWarning(null);
    updateField('contractType', type);
    setStep(2);
    scrollToSimulator();
  };

  // Passo 2: Seletor de quantidade de pessoas
  const handleSetLivesCount = (count: number) => {
    const current = currentInput.beneficiaries;
    if (count > current.length) {
      const toAdd = count - current.length;
      const newItems: Beneficiary[] = Array.from({ length: toAdd }).map((_, i) => {
        const idx = current.length + i;
        const defaultRel = idx === 0 ? 'Titular' : idx === 1 ? 'Cônjuge / Esposo(a)' : 'Filho(a)';
        return {
          id: `ben-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
          name: idx === 0 ? 'Titular (Você)' : `Pessoa ${idx + 1}`,
          relationship: defaultRel,
          age: idx === 0 ? 34 : idx === 1 ? 32 : 5,
          ageBracket: getAnsAgeBracket(idx === 0 ? 34 : idx === 1 ? 32 : 5),
        };
      });
      onUpdateInput({
        ...currentInput,
        beneficiaries: [...current, ...newItems],
      });
    } else if (count < current.length) {
      onUpdateInput({
        ...currentInput,
        beneficiaries: current.slice(0, Math.max(1, count)),
      });
    }
  };

  const handleUpdateBeneficiary = (id: string, updates: Partial<Beneficiary>) => {
    const updated = currentInput.beneficiaries.map((b) => {
      if (b.id !== id) return b;
      const newAge = updates.age !== undefined ? Math.max(0, Math.min(105, updates.age)) : b.age;
      return {
        ...b,
        ...updates,
        age: newAge,
        ageBracket: getAnsAgeBracket(newAge),
      };
    });
    onUpdateInput({
      ...currentInput,
      beneficiaries: updated,
    });
  };

  const handleAddBeneficiary = () => {
    const count = currentInput.beneficiaries.length;
    const defaultRel = count === 0 ? 'Titular' : count === 1 ? 'Cônjuge / Esposo(a)' : 'Filho(a)';
    const newBeneficiary: Beneficiary = {
      id: `ben-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: `Pessoa ${count + 1}`,
      relationship: defaultRel,
      age: 30,
      ageBracket: getAnsAgeBracket(30),
    };
    onUpdateInput({
      ...currentInput,
      beneficiaries: [...currentInput.beneficiaries, newBeneficiary],
    });
  };

  const handleRemoveBeneficiary = (id: string) => {
    if (currentInput.beneficiaries.length <= 1) return;
    onUpdateInput({
      ...currentInput,
      beneficiaries: currentInput.beneficiaries.filter((b) => b.id !== id),
    });
  };

  // Passo 3: Preferência simples
  const handleSelectPriority = (priority: WizardPriority) => {
    let accommodation: AccommodationType = currentInput.accommodation;
    let copay: CopayType = currentInput.copay;
    let coverageArea: CoverageArea = currentInput.coverageArea;

    if (priority === 'menor_preco') {
      accommodation = 'enfermaria';
      copay = 'com_coparticipacao';
    } else if (priority === 'conforto') {
      accommodation = 'apartamento';
      copay = 'com_coparticipacao';
    } else if (priority === 'sem_copart') {
      accommodation = 'apartamento';
      copay = 'sem_coparticipacao';
    } else if (priority === 'nacional') {
      accommodation = 'apartamento';
      coverageArea = 'nacional';
    }

    setSelectedPriority(priority);
    onUpdateInput({
      ...currentInput,
      accommodation,
      copay,
      coverageArea,
    });

    setStep(4);
    scrollToSimulator();
    if (onSimulate) onSimulate();
  };

  // Passo 4: Planos calculados
  const calculatedQuotes: CalculatedPlanQuote[] = useMemo(() => {
    let quotes = calculateAllPlanQuotes(HEALTH_PLANS_DATABASE, currentInput);
    if (!quotes || quotes.length === 0) {
      quotes = HEALTH_PLANS_DATABASE.filter(
        (plan) => !plan.minEligibleAge || currentInput.beneficiaries.every((b) => b.age >= plan.minEligibleAge!)
      ).map((plan) => calculateSinglePlanQuote(plan, currentInput));
    }

    if (selectedPriority === 'menor_preco') {
      quotes.sort((a, b) => a.totalMonthlyPrice - b.totalMonthlyPrice);
    } else if (selectedPriority === 'conforto') {
      quotes.sort((a, b) => {
        if (a.accommodation === 'apartamento' && b.accommodation !== 'apartamento') return -1;
        if (b.accommodation === 'apartamento' && a.accommodation !== 'apartamento') return 1;
        return b.ansScore - a.ansScore;
      });
    } else if (selectedPriority === 'sem_copart') {
      quotes.sort((a, b) => {
        if (a.copay === 'sem_coparticipacao' && b.copay !== 'sem_coparticipacao') return -1;
        if (b.copay === 'sem_coparticipacao' && a.copay !== 'sem_coparticipacao') return 1;
        return a.totalMonthlyPrice - b.totalMonthlyPrice;
      });
    } else if (selectedPriority === 'nacional') {
      quotes.sort((a, b) => {
        if (a.coverageArea === 'nacional' && b.coverageArea !== 'nacional') return -1;
        if (b.coverageArea === 'nacional' && a.coverageArea !== 'nacional') return 1;
        return (b.reimbursementConsultation || 0) - (a.reimbursementConsultation || 0);
      });
    }

    return quotes;
  }, [currentInput, selectedPriority]);

  const topQuote = calculatedQuotes[0];

  // Passo 4: Submeter Lead garantidamente no Supabase ANTES do WhatsApp
  const handleSaveLeadFirst = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;

    setIsSubmittingLead(true);

    const livesCount = currentInput.beneficiaries.length;
    const breakdownNotes = currentInput.beneficiaries
      .map((b) => `${b.name || 'Pessoa'} (${b.relationship}, ${b.age} anos)`)
      .join('; ');

    const priorityLabel =
      selectedPriority === 'menor_preco'
        ? 'Economia Máxima'
        : selectedPriority === 'conforto'
        ? 'Quarto Individual & Conforto'
        : selectedPriority === 'sem_copart'
        ? 'Fatura Fixa Sem Coparticipação'
        : 'Nacional Completo';

    if (cnpjInput.trim()) {
      updateField('cnpj', cnpjInput.trim());
    }

    const cleanedCnpj = cnpjInput.trim();
    const modalidadeLabel =
      currentInput.contractType === 'empresarial'
        ? `Empresarial / MEI${cleanedCnpj ? ` (CNPJ: ${cleanedCnpj})` : ' (Sem CNPJ informado na hora)'}`
        : currentInput.contractType === 'individual'
        ? 'Individual / Familiar (CPF)'
        : 'Coletivo por Adesão';

    const urlParams = new URLSearchParams(window.location.search);

    const leadPayload = {
      name: leadName.trim(),
      phone: leadPhone.trim(),
      email: leadEmail.trim().toLowerCase() || 'nao_informado@lead.com',
      city: currentInput.city.trim() || 'São Paulo',
      state_uf: currentInput.state.trim().toUpperCase() || 'SP',
      lives_count: livesCount,
      age_brackets_summary: breakdownNotes,
      contract_type: currentInput.contractType,
      accommodation: currentInput.accommodation,
      copay: currentInput.copay,
      plan_id: topQuote?.planId,
      plan_name: topQuote?.planName,
      operator_name: topQuote?.operatorName,
      estimated_price: topQuote?.totalMonthlyPrice,
      price_range_min: topQuote?.priceRangeMin,
      price_range_max: topQuote?.priceRangeMax,
      utm_source: urlParams.get('utm_source') || 'cotacao_descomplicada',
      utm_medium: urlParams.get('utm_medium') || 'web_wizard',
      utm_campaign: urlParams.get('utm_campaign') || undefined,
      status: 'novo' as const,
      notes: `[Protocolo: ${protocolCode}] Simulação Descomplicada: Modalidade: ${modalidadeLabel}.${cleanedCnpj ? ` CNPJ informado: ${cleanedCnpj}.` : ''} Prioridade: ${priorityLabel}. Pessoas: ${breakdownNotes}.`,
    };

    try {
      await saveLead(leadPayload);

      // Marca como salvo com sucesso!
      setLeadSaved(true);
      setSavedLeadData({ name: leadName.trim(), phone: leadPhone.trim() });

      // Gera e baixa automaticamente o PDF oficial completo da cotação
      try {
        downloadQuotePdf({
          protocolCode,
          date: new Date(),
          name: leadName.trim(),
          phone: leadPhone.trim(),
          email: leadEmail.trim() !== 'nao_informado@lead.com' ? leadEmail.trim() : undefined,
          city: currentInput.city.trim() || 'São Paulo',
          state: currentInput.state.trim().toUpperCase() || 'SP',
          contractType: modalidadeLabel,
          cnpj: cleanedCnpj || undefined,
          priority: priorityLabel,
          beneficiaries: currentInput.beneficiaries,
          plans: calculatedQuotes.slice(0, 4).map((q) => ({
            operatorName: q.operatorName,
            planName: q.planName,
            accommodation: q.accommodation,
            copay: q.copay,
            totalMonthlyPrice: q.totalMonthlyPrice,
          })),
        });
      } catch (pdfErr) {
        console.warn('Erro ao gerar PDF automaticamente:', pdfErr);
      }

      scrollToSimulator();
    } catch (err) {
      console.error('Erro ao salvar lead:', err);
      // Fallback: mesmo se houver erro de rede, marca salvo localmente e permite baixar PDF
      setLeadSaved(true);
      setSavedLeadData({ name: leadName.trim(), phone: leadPhone.trim() });
      try {
        downloadQuotePdf({
          protocolCode,
          date: new Date(),
          name: leadName.trim(),
          phone: leadPhone.trim(),
          email: leadEmail.trim() !== 'nao_informado@lead.com' ? leadEmail.trim() : undefined,
          city: currentInput.city.trim() || 'São Paulo',
          state: currentInput.state.trim().toUpperCase() || 'SP',
          contractType: modalidadeLabel,
          cnpj: cleanedCnpj || undefined,
          priority: priorityLabel,
          beneficiaries: currentInput.beneficiaries,
          plans: calculatedQuotes.slice(0, 4).map((q) => ({
            operatorName: q.operatorName,
            planName: q.planName,
            accommodation: q.accommodation,
            copay: q.copay,
            totalMonthlyPrice: q.totalMonthlyPrice,
          })),
        });
      } catch (_) {}
      scrollToSimulator();
    } finally {
      setIsSubmittingLead(false);
    }
  };

  // Baixar PDF novamente pelo botão
  const handleDownloadPdfAgain = () => {
    const cleanedCnpj = cnpjInput.trim();
    const modalidadeLabel =
      currentInput.contractType === 'empresarial'
        ? `Empresarial / MEI${cleanedCnpj ? ` (CNPJ: ${cleanedCnpj})` : ' (Sem CNPJ informado na hora)'}`
        : currentInput.contractType === 'individual'
        ? 'Individual / Familiar (CPF)'
        : 'Coletivo por Adesão';

    const priorityLabel =
      selectedPriority === 'menor_preco'
        ? 'Economia Máxima'
        : selectedPriority === 'conforto'
        ? 'Quarto Individual & Conforto'
        : selectedPriority === 'sem_copart'
        ? 'Fatura Fixa Sem Coparticipação'
        : 'Nacional Completo';

    downloadQuotePdf({
      protocolCode,
      date: new Date(),
      name: savedLeadData?.name || leadName.trim() || 'Cliente',
      phone: savedLeadData?.phone || leadPhone.trim(),
      email: leadEmail.trim() !== 'nao_informado@lead.com' ? leadEmail.trim() : undefined,
      city: currentInput.city.trim() || 'São Paulo',
      state: currentInput.state.trim().toUpperCase() || 'SP',
      contractType: modalidadeLabel,
      cnpj: cleanedCnpj || undefined,
      priority: priorityLabel,
      beneficiaries: currentInput.beneficiaries,
      plans: calculatedQuotes.slice(0, 4).map((q) => ({
        operatorName: q.operatorName,
        planName: q.planName,
        accommodation: q.accommodation,
        copay: q.copay,
        totalMonthlyPrice: q.totalMonthlyPrice,
      })),
    });
  };

  // Atalho opcional para abrir no WhatsApp com os dados e ID da cotação
  const handleOpenWhatsAppShortcut = (customPlan?: CalculatedPlanQuote) => {
    const chosenPlan = customPlan || topQuote;
    const clientName = savedLeadData?.name || leadName || 'Cliente';
    const cnpjMention =
      currentInput.contractType === 'empresarial'
        ? cnpjInput.trim()
          ? ` com CNPJ/MEI (${cnpjInput.trim()})`
          : ' com opção MEI/Empresarial'
        : '';

    const msg = `Olá! Acabei de fazer a cotação *${protocolCode}* no ComparaSaúde Brasil para *${currentInput.beneficiaries.length} pessoa(s)* em *${currentInput.city} - ${currentInput.state}*${cnpjMention}. Gostaria de receber os detalhes oficiais do plano *${chosenPlan?.planName}* (${chosenPlan?.operatorName}) no valor estimado de R$ ${chosenPlan?.totalMonthlyPrice.toLocaleString('pt-BR')}/mês. Meu nome é *${clientName}*.`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  return (
    <div
      id="simulador"
      className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden scroll-mt-24 sm:scroll-mt-28 transition-all"
    >
      {/* Barra Superior de Progresso e Navegação Simples */}
      <div className="bg-slate-50 px-4 sm:px-6 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setStep((prev) => Math.max(1, prev - 1));
                scrollToSimulator();
              }}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-semibold transition-colors py-1.5 px-3 rounded-xl bg-white border border-slate-200 shadow-2xs hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-800 font-bold">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Simulação Descomplicada</span>
            </div>
          )}
        </div>

        {/* Indicador de Passos */}
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-slate-700 text-xs">
            Passo <strong className="text-teal-700 font-bold">{step}</strong> de 4
          </span>
          <div className="w-20 sm:w-28 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Área Principal dos Passos */}
      <div className="p-4 sm:p-8">
        {/* ========================================================= */}
        {/* PASSO 1: PARA QUEM É O PLANO? (COM CNPJ / MEI DESCOMPLICADO) */}
        {/* ========================================================= */}
        {step === 1 && (
          <div className="max-w-xl mx-auto space-y-6 animate-in fade-in duration-200">
            {/* Bloco de Localização Obrigatório com IBGE */}
            <div
              id="secao-localizacao"
              className="scroll-mt-24 p-4 sm:p-5 bg-teal-50/70 rounded-2xl border border-teal-200/90 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                  <span className="text-xs font-bold text-teal-950 uppercase tracking-wider">
                    1. Onde você vai utilizar o plano? *
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGpsDetect}
                  disabled={isDetectingGps}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-teal-800 border border-teal-300 rounded-xl text-xs font-semibold hover:bg-teal-50 transition-all shadow-2xs active:scale-95 disabled:opacity-75 min-h-[38px]"
                  title="Detectar localização automática"
                >
                  {isDetectingGps ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />
                  ) : (
                    <Crosshair className="w-3.5 h-3.5 text-teal-600" />
                  )}
                  <span>{isDetectingGps ? 'Localizando...' : 'Detectar GPS'}</span>
                </button>
              </div>

              {locationFeedback && (
                <div className="p-2 bg-white/80 border border-teal-300 rounded-xl text-xs text-teal-950 font-medium animate-in fade-in flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{locationFeedback}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                {/* Estado (UF) */}
                <div className="sm:col-span-5">
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Estado (UF) *
                  </label>
                  <select
                    value={currentInput.state}
                    onChange={(e) => {
                      const newUf = e.target.value;
                      updateField('state', newUf);
                      setLocationValidationWarning(null);
                    }}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
                  >
                    {BRAZILIAN_STATES.map((st) => (
                      <option key={st.uf} value={st.uf}>
                        {st.uf} - {st.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cidade com Autocomplete IBGE */}
                <div className="sm:col-span-7">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-700 block">
                      Cidade / Município *
                    </label>
                    {isLoadingCities && (
                      <span className="text-[10px] text-teal-700 flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Carregando municípios...
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      list="ibge-cities-list"
                      required
                      value={currentInput.city}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateField('city', val);
                        setLocationValidationWarning(null);
                        // Se selecionou uma cidade da lista oficial ou digitou nome correspondente
                        if (availableCities.includes(val) && currentInput.state) {
                          scrollToTarget('secao-perfil', 200);
                        }
                      }}
                      onBlur={() => {
                        if (currentInput.city?.trim() && currentInput.state) {
                          scrollToTarget('secao-perfil', 120);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (currentInput.city?.trim() && currentInput.state) {
                            scrollToTarget('secao-perfil', 80);
                          }
                        }
                      }}
                      placeholder="Selecione ou digite sua cidade..."
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
                    />
                    <datalist id="ibge-cities-list">
                      {availableCities.map((cityName) => (
                        <option key={cityName} value={cityName} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* Confirmação e Atalho Visual de Avanço */}
                {currentInput.state && currentInput.city && (
                  <div className="sm:col-span-12 pt-1 flex items-center justify-between text-xs border-t border-teal-200/50">
                    <span className="text-teal-900 font-semibold flex items-center gap-1.5 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>Cotando para: <strong>{currentInput.city} - {currentInput.state}</strong></span>
                    </span>
                    <button
                      type="button"
                      onClick={() => scrollToTarget('secao-perfil', 40)}
                      className="text-teal-800 hover:text-teal-950 font-bold inline-flex items-center gap-1 text-[11px] underline bg-white/70 px-2 py-0.5 rounded-md"
                    >
                      Avançar para o plano ↓
                    </button>
                  </div>
                )}
              </div>

              {locationValidationWarning && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold animate-in fade-in">
                  ⚠️ {locationValidationWarning}
                </div>
              )}
            </div>

            {/* Pergunta Principal em linguagem humana */}
            <div
              id="secao-perfil"
              className="scroll-mt-24 text-center sm:text-left space-y-1.5 pt-2"
            >
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 tracking-tight">
                Para quem é o plano de saúde?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Toque na opção que melhor descreve você para aplicarmos os maiores descontos disponíveis.
              </p>
            </div>

            {/* Cards Grandes e Confortáveis */}
            <div className="space-y-3.5">
              {/* Opção 1: MEI / CNPJ (Seleção rápida em 1 clique) */}
              <div
                onClick={() => handleSelectContractType('empresarial')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                  currentInput.contractType === 'empresarial'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white hover:border-teal-400'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        Tenho MEI ou CNPJ
                      </span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Até 35% mais barato
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Válido para MEI (mesmo recente) ou qualquer empresa. Pode ser só para você ou incluir sua família.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 transition-colors shrink-0" />
              </div>

              {/* Opção 2: CPF (Individual / Familiar) */}
              <div
                onClick={() => handleSelectContractType('individual')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                  currentInput.contractType === 'individual'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white hover:border-teal-400'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-teal-100 group-hover:text-teal-800 transition-colors">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        No meu CPF (Individual ou Família)
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                        Sem precisar de empresa
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Contratação direta no CPF, ideal para quem não tem CNPJ e quer segurança total para si ou familiares.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 transition-colors shrink-0" />
              </div>

              {/* Opção 3: Coletivo por Adesão */}
              <div
                onClick={() => handleSelectContractType('adesao')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                  currentInput.contractType === 'adesao'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white hover:border-teal-400'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-teal-100 group-hover:text-teal-800 transition-colors">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        Por Sindicato, Conselho ou Estudante
                      </span>
                      <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full">
                        Desconto de categoria
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Para profissionais formados, inscritos em entidades de classe (OAB, CREA, etc.) ou estudantes.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 transition-colors shrink-0" />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PASSO 2: QUEM VAI USAR O PLANO? (VIDAS E IDADES SIMPLES)   */}
        {/* ========================================================= */}
        {step === 2 && (
          <div className="max-w-xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center sm:text-left space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 tracking-tight">
                Quantas pessoas vão usar o plano?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Toque na quantidade para preencher rapidinho. Você pode cotar só para você ou colocar dependentes.
              </p>
            </div>

            {/* Seletor de Vidas em 1 Toque com Botões Grandes */}
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((num) => {
                const isSelected =
                  num === 5
                    ? currentInput.beneficiaries.length >= 5
                    : currentInput.beneficiaries.length === num;

                return (
                  <button
                    type="button"
                    key={num}
                    onClick={() => handleSetLivesCount(num)}
                    className={`py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all border text-center min-h-[48px] active:scale-[0.98] ${
                      isSelected
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs ring-2 ring-teal-200'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
                    }`}
                  >
                    <span>{num === 1 ? 'Só eu (1)' : num === 5 ? '5+ vidas' : `${num} vidas`}</span>
                  </button>
                );
              })}
            </div>

            {/* Lista das Pessoas com visual acolhedor */}
            <div className="space-y-3 pt-2">
              {currentInput.beneficiaries.map((b, idx) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-xs sm:text-sm text-slate-900">
                        {idx === 0 ? 'Pessoa 1 (Titular)' : `Pessoa ${idx + 1}`}
                      </span>
                    </div>

                    {currentInput.beneficiaries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveBeneficiary(b.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        title="Remover"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    {/* Nome amigável */}
                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Nome ou apelido
                      </label>
                      <input
                        type="text"
                        value={b.name}
                        onChange={(e) => handleUpdateBeneficiary(b.id, { name: e.target.value })}
                        placeholder="Ex: Carlos, Ana..."
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
                      />
                    </div>

                    {/* Parentesco simples */}
                    <div className="sm:col-span-4">
                      <RelationshipField
                        id={b.id}
                        value={b.relationship}
                        onChange={(newRel) => handleUpdateBeneficiary(b.id, { relationship: newRel })}
                      />
                    </div>

                    {/* Idade simples com botões confortáveis */}
                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Idade ({b.age} anos)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateBeneficiary(b.id, { age: Math.max(0, b.age - 1) })
                          }
                          className="w-11 h-11 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base shrink-0 active:scale-95"
                          title="Diminuir idade"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          max="110"
                          value={b.age}
                          onChange={(e) =>
                            handleUpdateBeneficiary(b.id, {
                              age: parseInt(e.target.value, 10) || 0,
                            })
                          }
                          className="w-full px-2 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 text-center min-h-[44px] focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateBeneficiary(b.id, { age: Math.min(110, b.age + 1) })
                          }
                          className="w-11 h-11 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base shrink-0 active:scale-95"
                          title="Aumentar idade"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Adicionar Mais uma Pessoa */}
            <button
              type="button"
              onClick={handleAddBeneficiary}
              className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-teal-300 text-teal-800 hover:bg-teal-50/60 text-xs font-bold flex items-center justify-center gap-2 transition-colors min-h-[46px]"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Mais uma Pessoa / Dependente</span>
            </button>

            {/* Botão de Avanço */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  const hasInvalidAge = currentInput.beneficiaries.some(
                    (b) => b.age === undefined || isNaN(b.age) || b.age < 0
                  );
                  if (hasInvalidAge) {
                    alert('Por favor, confirme a idade de cada pessoa antes de continuar.');
                    return;
                  }
                  setStep(3);
                  scrollToSimulator();
                }}
                className="w-full py-3.5 px-6 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 min-h-[50px] active:scale-[0.99]"
              >
                <span>Continuar para Preferências</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PASSO 3: O QUE É PRIORIDADE PARA VOCÊ?                     */}
        {/* ========================================================= */}
        {step === 3 && (
          <div className="max-w-xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center sm:text-left space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 tracking-tight">
                O que você mais busca no plano de saúde?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Toque no que é mais importante para você e nós selecionamos as opções certas.
              </p>
            </div>

            {/* 4 Cards Acolhedores e Sem Jargão */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Opção 1: Economia */}
              <div
                onClick={() => handleSelectPriority('menor_preco')}
                className={`group cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'menor_preco'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full inline-block">
                    Mais Econômico
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900">
                    Economizar o máximo na mensalidade
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Foco em valor baixo: quarto compartilhado (enfermaria) para caber com folga no orçamento da família.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Opção 2: Conforto */}
              <div
                onClick={() => handleSelectPriority('conforto')}
                className={`group cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'conforto'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full inline-block">
                    Mais Escolhido
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900">
                    Quarto individual & privacidade
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Quarto privativo (apartamento) com direito a acompanhante 24h e muito mais tranquilidade se precisar internar.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Opção 3: Fatura Fixa */}
              <div
                onClick={() => handleSelectPriority('sem_copart')}
                className={`group cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'sem_copart'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full inline-block">
                    Sem Surpresas
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900">
                    Fatura com valor fixo todo mês
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Sem coparticipação: custo zero ao fazer consultas e exames cobertos, sem cobranças extras na fatura.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Opção 4: Atendimento Nacional */}
              <div
                onClick={() => handleSelectPriority('nacional')}
                className={`group cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'nacional'
                    ? 'border-teal-600 bg-teal-50/40 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full inline-block">
                    Viagens & Brasil
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900">
                    Atendimento no Brasil inteiro
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Liberdade total para viajar e ser atendido em qualquer estado brasileiro nos principais hospitais.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PASSO 4: RESULTADO + SALVAMENTO SUPABASE + ATALHO WHATSAPP */}
        {/* ========================================================= */}
        {step === 4 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            {/* Resumo Acolhedor do que foi preenchido */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm sm:text-base font-bold font-display text-slate-900">
                    Cotação preparada para {currentInput.beneficiaries.length} pessoa(s)
                  </h3>
                  <span className="px-2 py-0.5 bg-teal-50 border border-teal-200 text-teal-800 font-mono font-bold text-xs rounded-md">
                    {protocolCode}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Localidade: <strong>{currentInput.city} - {currentInput.state}</strong> ·{' '}
                  <span className="capitalize">
                    {currentInput.contractType === 'empresarial'
                      ? cnpjInput ? `MEI/CNPJ (${cnpjInput})` : 'Com MEI / CNPJ'
                      : currentInput.contractType === 'adesao'
                      ? 'Por Adesão'
                      : 'No CPF'}
                  </span>{' '}
                  · <span className="capitalize">{currentInput.accommodation}</span>.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="self-start sm:self-auto px-3.5 py-1.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
              >
                Ajustar Vidas
              </button>
            </div>

            {/* FORMULÁRIO PRINCIPAL: SALVAMENTO NO SUPABASE ANTES DO WHATSAPP */}
            {!leadSaved ? (
              <div className="p-5 sm:p-7 bg-white rounded-3xl border-2 border-teal-600 shadow-md space-y-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal-50 border border-teal-200 rounded-lg text-teal-800 text-[11px] font-bold">
                    <HeartHandshake className="w-3.5 h-3.5 text-teal-600" />
                    <span>Estudo Gratuito e Sem Compromisso</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold font-display text-slate-900">
                    Onde devemos enviar o comparativo completo?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Nossos consultores credenciados comparam os preços e a rede de atendimento da sua região e enviam a tabela oficial detalhada no seu WhatsApp.
                  </p>
                </div>

                <form onSubmit={handleSaveLeadFirst} className="space-y-3.5 pt-1">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Seu Nome Completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Ex: Maria Silva"
                      className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[48px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Seu WhatsApp com DDD *
                      </label>
                      <input
                        type="tel"
                        required
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(formatPhoneMask(e.target.value))}
                        placeholder="(11) 98765-4321"
                        className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[48px]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        E-mail <span className="text-slate-400 font-normal">(Opcional)</span>
                      </label>
                      <input
                        type="email"
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        placeholder="seu@email.com"
                        className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[48px]"
                      />
                    </div>
                  </div>

                  {/* CNPJ exclusivo na etapa final quando selecionado Empresarial/MEI */}
                  {currentInput.contractType === 'empresarial' && (
                    <div className="pt-1 animate-in fade-in">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        CNPJ <span className="text-slate-400 font-normal">(opcional — agiliza a validação do desconto empresarial)</span>
                      </label>
                      <input
                        type="text"
                        value={cnpjInput}
                        onChange={(e) => setCnpjInput(formatCnpjMask(e.target.value))}
                        placeholder="00.000.000/0000-00"
                        className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[48px]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmittingLead}
                    className="w-full py-4 px-6 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-800 text-white font-bold text-sm sm:text-base rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 min-h-[52px] active:scale-[0.99]"
                  >
                    {isSubmittingLead ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Salvando sua cotação com segurança...</span>
                      </>
                    ) : (
                      <>
                        <span>Receber Minha Cotação Grátis</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Seus dados estão protegidos pela LGPD e nunca serão compartilhados.</span>
                  </div>
                </form>
              </div>
            ) : (
              /* BLOCO DE CONFIRMAÇÃO (LEAD SALVO NO SUPABASE) + ATALHO DO WHATSAPP + DOWNLOAD PDF */
              <div className="p-6 sm:p-8 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl border-2 border-emerald-500 shadow-xl space-y-5 animate-in fade-in">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                        Cotação Registrada com Sucesso
                      </span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono font-bold text-xs rounded-md">
                        {protocolCode}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-display text-white mt-1">
                      Pronto, {savedLeadData?.name}! Seu estudo foi gerado.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      O arquivo PDF completo com o comparativo foi gerado e baixado automaticamente. Guarde o protocolo <strong>{protocolCode}</strong>.
                    </p>
                  </div>
                </div>

                {/* Bloco de Ações: WhatsApp + Download PDF */}
                <div className="p-4 sm:p-5 bg-white/5 border border-emerald-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Atendimento Imediato & Documento da Cotação</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Você pode conversar agora mesmo com nossa equipe pelo WhatsApp ou baixar uma nova via do documento em PDF:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenWhatsAppShortcut()}
                      className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.99]"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span>Abrir no WhatsApp ({protocolCode})</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPdfAgain}
                      className="w-full py-3.5 px-4 bg-teal-800 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm rounded-xl border border-teal-500/60 shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.99]"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>Baixar Novamente o PDF</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400 text-center pt-1">
                    ✨ <em>Não pode falar no WhatsApp agora? Fique tranquilo! Seus dados já estão salvos e entraremos em contato.</em>
                  </p>
                </div>
              </div>
            )}

            {/* Prévia Limpa dos Planos Recomendados (Sem distrações) */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-bold text-slate-800">
                  Prévia de valores estimados para o seu perfil:
                </span>
                <span className="text-[11px] text-slate-500">
                  Total para as {currentInput.beneficiaries.length} pessoas
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {calculatedQuotes.slice(0, 4).map((quote, idx) => (
                  <div
                    key={quote.planId}
                    className={`p-4 rounded-2xl border transition-all bg-white flex flex-col justify-between ${
                      idx === 0
                        ? 'border-teal-600 ring-2 ring-teal-100 shadow-sm'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">
                          {quote.operatorName}
                        </span>
                        {idx === 0 && (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Mais Indicado
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 leading-snug">
                        {quote.planName}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 pt-1">
                        <span className="px-2 py-0.5 bg-slate-100 rounded-md capitalize font-medium">
                          {quote.accommodation}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-100 rounded-md font-medium">
                          {quote.copay === 'com_coparticipacao' ? 'Com Coparticipação' : 'Sem Coparticipação'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                          Estimativa Mensal
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-teal-800 font-mono">
                          R$ {quote.totalMonthlyPrice.toLocaleString('pt-BR')}
                        </span>
                      </div>

                      {leadSaved && (
                        <button
                          type="button"
                          onClick={() => handleOpenWhatsAppShortcut(quote)}
                          className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-xs rounded-lg transition-colors flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Pedir este</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
