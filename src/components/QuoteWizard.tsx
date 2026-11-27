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
  Search,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Trash2,
  Crosshair,
  Loader2,
  Hospital,
  Heart,
  DollarSign,
  Award,
  Clock,
  Layers,
  Send,
  HelpCircle,
} from 'lucide-react';
import {
  AccommodationType,
  Beneficiary,
  CalculatedPlanQuote,
  ContractType,
  CopayType,
  CoverageArea,
  DetectedLocation,
  QuoteInput,
} from '../types/healthPlan';
import { BRAZILIAN_STATES, HEALTH_PLANS_DATABASE, REFERENCE_HOSPITALS } from '../data/healthPlans';
import {
  calculateSinglePlanQuote,
  getAnsAgeBracket,
  getAnsAgeBracketLabel,
  ANS_BRACKET_FACTORS,
} from '../utils/pricingEngine';
import { detectLocationByGps } from '../utils/locationService';
import { saveLead, fetchHealthPlans, fetchNetworkUnits } from '../services/supabase';

export const COMMON_RELATIONSHIPS = [
  'Titular',
  'Cônjuge / Companheiro(a)',
  'Filho(a)',
  'Enteado(a)',
  'Pai / Mãe',
  'Irmão / Irmã',
  'Sócio(a)',
  'Colaborador(a)',
  'Outro dependente',
];

interface RelationshipFieldProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
}

const RelationshipField: React.FC<RelationshipFieldProps> = ({ id, value, onChange }) => {
  const normalizedValue = useMemo(() => {
    if (!value) return 'Titular';
    if (value === 'titular') return 'Titular';
    if (value === 'conjuge') return 'Cônjuge / Companheiro(a)';
    if (value === 'filho') return 'Filho(a)';
    if (value === 'pais') return 'Pai / Mãe';
    if (value === 'outro') return 'Outro dependente';
    return value;
  }, [value]);

  const isPreset = COMMON_RELATIONSHIPS.includes(normalizedValue);
  const [isCustomMode, setIsCustomMode] = useState(!isPreset && Boolean(value));

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[10px] font-semibold text-slate-500 uppercase block">
          Parentesco
        </label>
        <button
          type="button"
          onClick={() => setIsCustomMode(!isCustomMode)}
          className="text-[10px] font-medium text-teal-700 hover:text-teal-900 transition-colors flex items-center gap-0.5"
          title={isCustomMode ? 'Voltar para sugestões' : 'Digitar vínculo personalizado'}
        >
          {isCustomMode ? <span>Sugestões</span> : <span>Personalizar ✏️</span>}
        </button>
      </div>

      {isCustomMode ? (
        <div className="relative">
          <input
            type="text"
            list={`rel-datalist-${id}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ex: Enteado(a), Sócio, Tia..."
            className="w-full px-2.5 py-1.5 bg-white border border-teal-500 ring-1 ring-teal-200 rounded-lg text-xs text-slate-900 focus:outline-none h-10 min-h-[42px]"
          />
          <datalist id={`rel-datalist-${id}`}>
            {COMMON_RELATIONSHIPS.map((rel) => (
              <option key={rel} value={rel} />
            ))}
          </datalist>
        </div>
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
          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 h-10 min-h-[42px]"
        >
          {COMMON_RELATIONSHIPS.map((rel) => (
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

export const QuoteWizard: React.FC<QuoteWizardProps> = ({
  currentInput,
  onUpdateInput,
  onSimulate,
}) => {
  // Current Step: 1, 2, 3 or 4
  const [step, setStep] = useState<number>(1);
  const [selectedPriority, setSelectedPriority] = useState<WizardPriority>('conforto');
  const [showLocationEditor, setShowLocationEditor] = useState<boolean>(false);
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);

  // Step 4 search & WhatsApp lead form
  const [hospitalSearch, setHospitalSearch] = useState<string>('');
  const [leadName, setLeadName] = useState<string>('');
  const [leadPhone, setLeadPhone] = useState<string>('');
  const [leadEmail, setLeadEmail] = useState<string>('');
  const [isSubmittingLead, setIsSubmittingLead] = useState<boolean>(false);
  const [leadSubmitted, setLeadSubmitted] = useState<boolean>(false);
  const [selectedPlanForProposal, setSelectedPlanForProposal] = useState<string | null>(null);
  const [expandedPlanBreakdown, setExpandedPlanBreakdown] = useState<string | null>(null);

  // Smooth scroll helper
  const scrollToSimulator = () => {
    setTimeout(() => {
      const el = document.getElementById('simulador');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const updateField = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) => {
    onUpdateInput({
      ...currentInput,
      [key]: value,
    });
  };

  // Step 1: GPS detection
  const handleGpsDetect = async () => {
    setIsDetectingGps(true);
    setLocationFeedback(null);
    try {
      const loc = await detectLocationByGps();
      onUpdateInput({
        ...currentInput,
        city: loc.city,
        state: loc.state,
        detectedLocation: loc,
      });
      setLocationFeedback(`Localização detectada via GPS: ${loc.city}, ${loc.state}`);
      setTimeout(() => {
        setLocationFeedback(null);
        setShowLocationEditor(false);
      }, 2500);
    } catch (err: any) {
      setLocationFeedback(err.message || 'Não foi possível obter sinal de GPS.');
    } finally {
      setIsDetectingGps(false);
    }
  };

  // Step 1: Select Contract Type and auto-advance
  const handleSelectContractType = (type: ContractType) => {
    updateField('contractType', type);
    setStep(2);
    scrollToSimulator();
  };

  // Step 2: Set Lives count via quick 1-touch selector
  const handleSetLivesCount = (count: number) => {
    const current = currentInput.beneficiaries;
    if (count > current.length) {
      const toAdd = count - current.length;
      const newItems: Beneficiary[] = Array.from({ length: toAdd }).map((_, i) => {
        const idx = current.length + i;
        const defaultRel = idx === 0 ? 'Titular' : idx === 1 ? 'Cônjuge / Companheiro(a)' : 'Filho(a)';
        return {
          id: `ben-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
          name: `Beneficiário ${idx + 1}`,
          relationship: defaultRel,
          age: 30,
          ageBracket: getAnsAgeBracket(30),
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
      const newAge = updates.age !== undefined ? Math.max(0, Math.min(110, updates.age)) : b.age;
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
    const defaultAge = 30;
    const count = currentInput.beneficiaries.length;
    const defaultRel = count === 0 ? 'Titular' : count === 1 ? 'Cônjuge / Companheiro(a)' : 'Filho(a)';
    const newBeneficiary: Beneficiary = {
      id: `ben-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: `Beneficiário ${count + 1}`,
      relationship: defaultRel,
      age: defaultAge,
      ageBracket: getAnsAgeBracket(defaultAge),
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

  // Step 3: Select Priority and auto-advance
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

  // Step 4: Calculate and Rank Plans
  const calculatedQuotes: CalculatedPlanQuote[] = useMemo(() => {
    let quotes = HEALTH_PLANS_DATABASE.map((plan) => calculateSinglePlanQuote(plan, currentInput));

    // Sort according to priority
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

    // Filter by hospital search if user typed anything
    if (hospitalSearch.trim()) {
      const q = hospitalSearch.trim().toLowerCase();
      quotes = quotes.filter((plan) =>
        plan.hospitals.some((h) => h.toLowerCase().includes(q))
      );
    }

    return quotes;
  }, [currentInput, selectedPriority, hospitalSearch]);

  // Step 4: WhatsApp Lead Submission
  const handleSubmitLeadWhatsApp = async (e: React.FormEvent, targetQuote?: CalculatedPlanQuote) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;

    setIsSubmittingLead(true);
    const chosenPlan = targetQuote || calculatedQuotes[0];

    const ageSummary = currentInput.beneficiaries
      .map((b) => `${b.name} (${b.relationship}): ${b.age}a [${b.ageBracket}]`)
      .join(', ');

    const breakdownNotes = currentInput.beneficiaries
      .map((b) => `${b.name} [${b.relationship}] ${b.age} anos (${b.ageBracket})`)
      .join('; ');

    const urlParams = new URLSearchParams(window.location.search);

    try {
      await saveLead({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim().toLowerCase() || 'nao_informado@lead.com',
        city: currentInput.city,
        state_uf: currentInput.state,
        lives_count: currentInput.beneficiaries.length,
        age_brackets_summary: ageSummary,
        contract_type: currentInput.contractType,
        accommodation: currentInput.accommodation,
        copay: currentInput.copay,
        plan_id: chosenPlan?.planId,
        plan_name: chosenPlan?.planName,
        operator_name: chosenPlan?.operatorName,
        estimated_price: chosenPlan?.totalMonthlyPrice,
        price_range_min: chosenPlan?.priceRangeMin,
        price_range_max: chosenPlan?.priceRangeMax,
        utm_source: urlParams.get('utm_source') || 'simulador_step_wizard',
        utm_medium: urlParams.get('utm_medium') || 'whatsapp_lead',
        utm_campaign: urlParams.get('utm_campaign') || undefined,
        status: 'novo',
        notes: `Simulação Passo a Passo: Prioridade ${selectedPriority}. Vidas: ${breakdownNotes}.`,
      });

      setLeadSubmitted(true);

      // Open WhatsApp directly
      const msg = `Olá! Gostaria de receber a proposta oficial do plano *${chosenPlan?.planName}* (${chosenPlan?.operatorName}) para *${currentInput.beneficiaries.length} vida(s)* em *${currentInput.city} - ${currentInput.state}*. Estimativa total: R$ ${chosenPlan?.totalMonthlyPrice.toLocaleString('pt-BR')}/mês. Meu nome é *${leadName.trim()}*.`;
      const encodedMsg = encodeURIComponent(msg);
      window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank');
    } catch (err) {
      console.error('Erro ao registrar lead:', err);
      setLeadSubmitted(true);
    } finally {
      setIsSubmittingLead(false);
    }
  };

  return (
    <div
      id="simulador"
      className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden scroll-mt-20 transition-all"
    >
      {/* Top Thin Progress Bar */}
      <div className="bg-slate-50/80 px-4 sm:px-6 py-3 border-b border-slate-100 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setStep((prev) => Math.max(1, prev - 1));
                scrollToSimulator();
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 font-semibold transition-colors py-1 px-2 rounded-lg hover:bg-slate-200/60"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Simulador Inteligente</span>
            </div>
          )}
        </div>

        {/* Step indicator and progress pill */}
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-slate-700 text-xs">
            Passo <strong className="text-teal-700 font-bold">{step}</strong> de 4
          </span>
          <div className="w-24 sm:w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Wizard Content Area */}
      <div className="p-4 sm:p-8">
        {/* ========================================================= */}
        {/* PASSO 1: MODALIDADE & CIDADE DETECTADA                    */}
        {/* ========================================================= */}
        {step === 1 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            {/* Location Pill Header (Discreet & Editable) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                <span>
                  Cotando para{' '}
                  <strong className="text-slate-900 font-bold">
                    {currentInput.city || 'São Paulo'} - {currentInput.state}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationEditor(!showLocationEditor)}
                className="text-teal-700 hover:text-teal-900 font-semibold underline underline-offset-2"
              >
                {showLocationEditor ? 'Fechar edição' : 'Alterar cidade'}
              </button>
            </div>

            {/* Inline Location Editor if opened */}
            {showLocationEditor && (
              <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-200 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-950">Selecione seu Estado e Cidade:</span>
                  <button
                    type="button"
                    onClick={handleGpsDetect}
                    disabled={isDetectingGps}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-teal-800 border border-teal-300 rounded-xl text-xs font-semibold hover:bg-teal-50"
                  >
                    {isDetectingGps ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Crosshair className="w-3.5 h-3.5 text-teal-600" />
                    )}
                    <span>Detectar GPS</span>
                  </button>
                </div>

                {locationFeedback && (
                  <p className="text-xs text-teal-900 font-medium">{locationFeedback}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">
                      Estado (UF)
                    </label>
                    <select
                      value={currentInput.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 h-10"
                    >
                      {BRAZILIAN_STATES.map((st) => (
                        <option key={st.uf} value={st.uf}>
                          {st.uf} - {st.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={currentInput.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Ex: Niterói"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 h-10"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Single Core Question */}
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 tracking-tight">
                Qual tipo de plano você procura?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Selecione a modalidade para aplicar os descontos regulamentados vigentes.
              </p>
            </div>

            {/* 3 Big Clickable Cards */}
            <div className="grid grid-cols-1 gap-3.5">
              {/* Option 1: Empresarial / MEI */}
              <div
                onClick={() => handleSelectContractType('empresarial')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  currentInput.contractType === 'empresarial'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        Empresarial / MEI
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        -35% OFF
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      Válido para MEI, Eireli, LTDA a partir de 1 ou 2 vidas (titular + dependente).
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all shrink-0" />
              </div>

              {/* Option 2: Individual / Familiar */}
              <div
                onClick={() => handleSelectContractType('individual')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  currentInput.contractType === 'individual'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        Individual / Familiar (CPF)
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                        ANS PF
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      Contratação direta no CPF com reajuste anual regulamentado pela ANS.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all shrink-0" />
              </div>

              {/* Option 3: Coletivo por Adesão */}
              <div
                onClick={() => handleSelectContractType('adesao')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  currentInput.contractType === 'adesao'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        Coletivo por Adesão
                      </span>
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full">
                        -18% OFF
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      Para profissionais vinculados a sindicatos, conselhos (CRM, OAB, CREA) ou estudantes.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PASSO 2: VIDAS & IDADES                                    */}
        {/* ========================================================= */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 tracking-tight">
                Quantas pessoas entrarão no plano?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Toque na quantidade de vidas para gerar os campos automaticamente.
              </p>
            </div>

            {/* Quick 1-Touch Lives Count Selector */}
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
                    className={`py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all border text-center ${
                      isSelected
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm ring-2 ring-teal-200'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{num === 5 ? '5+ vidas' : `${num} vida${num > 1 ? 's' : ''}`}</span>
                  </button>
                );
              })}
            </div>

            {/* Beneficiaries Rows */}
            <div className="space-y-3 pt-2">
              {currentInput.beneficiaries.map((b, idx) => {
                const bracket = getAnsAgeBracket(b.age);
                const bracketFactor = ANS_BRACKET_FACTORS[bracket];

                return (
                  <div
                    key={b.id}
                    className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5 transition-shadow hover:shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-xs text-slate-900">
                          {b.name || `Pessoa ${idx + 1}`}
                        </span>
                        <span className="text-[10px] text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded font-medium">
                          {b.relationship}
                        </span>
                      </div>

                      {currentInput.beneficiaries.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBeneficiary(b.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                          title="Remover vida"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-4">
                        <label className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">
                          Nome
                        </label>
                        <input
                          type="text"
                          value={b.name}
                          onChange={(e) => handleUpdateBeneficiary(b.id, { name: e.target.value })}
                          placeholder="Ex: Carlos, Ana..."
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 h-10 min-h-[40px]"
                        />
                      </div>

                      {/* Parentesco Flexível */}
                      <div className="sm:col-span-4">
                        <RelationshipField
                          id={b.id}
                          value={b.relationship}
                          onChange={(newRel) => handleUpdateBeneficiary(b.id, { relationship: newRel })}
                        />
                      </div>

                      {/* Idade */}
                      <div className="sm:col-span-4">
                        <label className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">
                          Idade: <strong>{b.age} anos</strong> ({getAnsAgeBracketLabel(bracket)})
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateBeneficiary(b.id, { age: Math.max(0, b.age - 1) })
                            }
                            className="w-9 h-9 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 active:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm shrink-0"
                          >
                            <Minus className="w-3.5 h-3.5" />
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
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 text-center h-9"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateBeneficiary(b.id, { age: Math.min(110, b.age + 1) })
                            }
                            className="w-9 h-9 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 active:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Extra Life Button */}
            <button
              type="button"
              onClick={handleAddBeneficiary}
              className="w-full py-2.5 px-4 rounded-xl border border-dashed border-teal-300 text-teal-800 hover:bg-teal-50/50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Mais uma Pessoa</span>
            </button>

            {/* Bottom Continue Action */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStep(3);
                  scrollToSimulator();
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors h-11 active:scale-[0.98]"
              >
                <span>Continuar para Preferências</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PASSO 3: O QUE É PRIORIDADE PARA VOCÊ? (COBERTURA)        */}
        {/* ========================================================= */}
        {step === 3 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 tracking-tight">
                O que é prioridade para você no plano?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Toque em uma opção. Nós calibramos a acomodação e a coparticipação ideais na hora.
              </p>
            </div>

            {/* 4 Smart Priority Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Priority 1: Menor Mensalidade */}
              <div
                onClick={() => handleSelectPriority('menor_preco')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'menor_preco'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Maior Economia
                    </span>
                    <DollarSign className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    Menor mensalidade possível
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Foco em custo reduzido: quarto coletivo (Enfermaria) e pequena coparticipação apenas ao consultar.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 text-[11px] font-semibold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Priority 2: Conforto e Referência */}
              <div
                onClick={() => handleSelectPriority('conforto')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'conforto'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full">
                      Mais Escolhido
                    </span>
                    <Award className="w-5 h-5 text-teal-600" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    Conforto & hospitais de referência
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Quarto privativo individual (Apartamento com acompanhante 24h) e credenciamento de ponta.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 text-[11px] font-semibold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Priority 3: Sem Surpresas */}
              <div
                onClick={() => handleSelectPriority('sem_copart')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'sem_copart'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                      Custo Fixo 100%
                    </span>
                    <Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    Sem surpresas na fatura
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Sem coparticipação: mensalidade fixa total, com custo zero para realizar qualquer consulta ou exame.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 text-[11px] font-semibold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Priority 4: Nacional e Reembolso */}
              <div
                onClick={() => handleSelectPriority('nacional')}
                className={`group cursor-pointer p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between hover:border-teal-500 hover:shadow-md active:scale-[0.99] ${
                  selectedPriority === 'nacional'
                    ? 'border-teal-600 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                      VIP Brasil
                    </span>
                    <Hospital className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    Cobertura nacional & reembolso
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Atendimento em qualquer estado da federação com direito a reembolso para consultas fora da rede.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 text-[11px] font-semibold text-teal-700 flex items-center justify-between">
                  <span>Selecionar & Avançar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PASSO 4: RESULTADO RANQUEADO + BUSCADOR + WHATSAPP CTA     */}
        {/* ========================================================= */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header with summary & reset shortcut */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
                    Planos Calculados para o seu Perfil
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentInput.beneficiaries.length} vida(s) em{' '}
                  <strong>{currentInput.city || 'São Paulo'} - {currentInput.state}</strong> ·{' '}
                  <span className="capitalize">{currentInput.contractType}</span> ·{' '}
                  <span className="capitalize">{currentInput.accommodation}</span>.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
                >
                  Editar Vidas
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
                >
                  Mudar Prioridade
                </button>
              </div>
            </div>

            {/* Buscador Rápido de Rede Credenciada */}
            <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-200/80 space-y-2">
              <label className="text-xs font-bold text-teal-950 flex items-center gap-2">
                <Search className="w-4 h-4 text-teal-700" />
                <span>Buscador Rápido de Rede Credenciada (Hospitais, Clínicas e Laboratórios)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={hospitalSearch}
                  onChange={(e) => setHospitalSearch(e.target.value)}
                  placeholder="Digite o nome do hospital ou laboratório (ex: Einstein, Samaritano, Fleury, São Luiz, Copa D'Or, Pasteur...)"
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-teal-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 h-10"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                {hospitalSearch && (
                  <button
                    type="button"
                    onClick={() => setHospitalSearch('')}
                    className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-700 font-bold"
                  >
                    Limpar
                  </button>
                )}
              </div>
              <p className="text-[11px] text-teal-900/80">
                Filtra na hora os planos que incluem o atendimento ou hospital desejado na sua região.
              </p>
            </div>

            {/* Direct WhatsApp Proposal Fast-Capture Box */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl border border-emerald-800/60 shadow-lg">
              <div className="max-w-xl mx-auto space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                  <MessageSquare className="w-4 h-4" />
                  <span>Envio Oficial sem Custo ou Compromisso</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold font-display text-white">
                  Receber tabela comparativa detalhada no WhatsApp
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Confirmação de carências legais, descontos de CNPJ e rede credenciada completa direto no seu celular.
                </p>

                {leadSubmitted ? (
                  <div className="p-3 bg-emerald-900/80 border border-emerald-600 rounded-xl text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Cotação enviada com sucesso! Uma cópia foi aberta no seu WhatsApp.</span>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => handleSubmitLeadWhatsApp(e)}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1"
                  >
                    <input
                      type="text"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Seu nome"
                      className="px-3 py-2 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400 h-10 min-w-0"
                    />
                    <input
                      type="tel"
                      required
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="WhatsApp: (11) 98765-4321"
                      className="px-3 py-2 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400 h-10 min-w-0"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingLead}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors h-10 flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-[0.98]"
                    >
                      {isSubmittingLead ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Receber no WhatsApp</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* List of Ranked Plans */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Exibindo <strong>{calculatedQuotes.length} planos recomendados</strong> ordenados por{' '}
                  <strong className="text-slate-800">
                    {selectedPriority === 'menor_preco'
                      ? 'Menor Mensalidade'
                      : selectedPriority === 'conforto'
                      ? 'Conforto e Avaliação ANS'
                      : selectedPriority === 'sem_copart'
                      ? 'Sem Coparticipação'
                      : 'Nacional com Reembolso'}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {calculatedQuotes.slice(0, 6).map((quote, idx) => {
                  const isBreakdownOpen = expandedPlanBreakdown === quote.planId;

                  return (
                    <div
                      key={quote.planId}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all bg-white flex flex-col justify-between ${
                        idx === 0
                          ? 'border-teal-600 ring-2 ring-teal-100 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Header card with operator and tag */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-800">
                                {quote.operatorName}
                              </span>
                              <span className="text-[10px] text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded font-mono font-medium">
                                IDSS {quote.ansScore.toFixed(2)}
                              </span>
                              {idx === 0 && (
                                <span className="text-[10px] font-bold text-white bg-teal-600 px-2 py-0.5 rounded-full">
                                  Top Escolha
                                </span>
                              )}
                            </div>
                            <h3 className="font-bold text-base text-slate-900 font-display mt-0.5">
                              {quote.planName}
                            </h3>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                              Total Mensal
                            </span>
                            <span className="text-lg sm:text-xl font-extrabold text-teal-800 font-mono">
                              R$ {quote.totalMonthlyPrice.toLocaleString('pt-BR')}
                            </span>
                          </div>
                        </div>

                        {/* Specs badge row */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md capitalize font-medium">
                            {quote.accommodation}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md font-medium">
                            {quote.copay === 'com_coparticipacao' ? 'Com Copart.' : 'Sem Copart.'}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md capitalize font-medium">
                            {quote.coverageArea}
                          </span>
                          {quote.reimbursementConsultation ? (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md font-medium">
                              Reembolso R$ {quote.reimbursementConsultation}
                            </span>
                          ) : null}
                        </div>

                        {/* Hospitals snippet */}
                        <div className="text-xs text-slate-600 space-y-1 pt-1">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                            Hospitais & Centros em Destaque:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {quote.hospitals.slice(0, 3).map((h) => (
                              <span
                                key={h}
                                className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-md"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Expandable Life-by-Life Breakdown */}
                        {isBreakdownOpen && (
                          <div className="pt-2 border-t border-slate-100 space-y-1.5 animate-in fade-in">
                            <span className="text-[11px] font-bold text-slate-700 block">
                              Detalhamento Vida a Vida:
                            </span>
                            <div className="space-y-1">
                              {quote.perBeneficiaryBreakdown.map((ben) => (
                                <div
                                  key={ben.beneficiaryId}
                                  className="flex items-center justify-between text-xs p-1.5 bg-slate-50 rounded-lg text-slate-700"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-900">{ben.beneficiaryName}</span>
                                    <span className="text-slate-400"> ({ben.relationship}, {ben.age}a)</span>
                                  </div>
                                  <span className="font-mono font-bold text-teal-800">
                                    R$ {ben.calculatedPrice.toLocaleString('pt-BR')}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card bottom actions */}
                      <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPlanBreakdown(isBreakdownOpen ? null : quote.planId)
                          }
                          className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1"
                        >
                          {isBreakdownOpen ? (
                            <>
                              <span>Ocultar detalhes</span>
                              <ChevronUp className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              <span>Ver por pessoa</span>
                              <ChevronDown className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleSubmitLeadWhatsApp(e, quote)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors active:scale-[0.98]"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Pedir no WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
