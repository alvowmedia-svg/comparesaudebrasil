import React, { useState } from 'react';
import { HealthPlanDB } from '../../types/database';
import { saveHealthPlan, deleteHealthPlan } from '../../services/supabase';
import {
  Layers,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Edit2,
  ShieldCheck,
  Building,
  DollarSign,
  X,
  Save,
} from 'lucide-react';

interface HealthPlansManagerProps {
  plans: HealthPlanDB[];
  onRefreshPlans: () => void;
}

export const HealthPlansManager: React.FC<HealthPlansManagerProps> = ({
  plans,
  onRefreshPlans,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<HealthPlanDB | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Edit / Form state
  const [operatorName, setOperatorName] = useState('');
  const [planName, setPlanName] = useState('');
  const [contractType, setContractType] = useState<'empresarial' | 'individual' | 'adesao'>('empresarial');
  const [accommodation, setAccommodation] = useState<'apartamento' | 'enfermaria'>('apartamento');
  const [copay, setCopay] = useState<'com_coparticipacao' | 'sem_coparticipacao'>('com_coparticipacao');
  const [coverageScope, setCoverageScope] = useState<'regional' | 'estadual' | 'nacional'>('nacional');
  const [hasReimbursement, setHasReimbursement] = useState(true);
  const [servedStatesStr, setServedStatesStr] = useState('SP, RJ, MG');
  const [highlightsStr, setHighlightsStr] = useState('Ampla cobertura hospitalar, Telemedicina 24h');
  const [isActive, setIsActive] = useState(true);

  // 10 ANS brackets JSONB prices state
  const [agePrices, setAgePrices] = useState<Record<string, number>>({
    '00-18': 250,
    '19-23': 288,
    '24-28': 330,
    '29-33': 388,
    '34-38': 455,
    '39-43': 555,
    '44-48': 700,
    '49-53': 888,
    '54-58': 1112,
    '59+': 1462,
  });

  const handleOpenCreate = () => {
    setSelectedPlan(null);
    setOperatorName('Porto Saúde');
    setPlanName('');
    setContractType('empresarial');
    setAccommodation('apartamento');
    setCopay('com_coparticipacao');
    setCoverageScope('nacional');
    setHasReimbursement(true);
    setServedStatesStr('SP, RJ, MG');
    setHighlightsStr('Atendimento de excelência, Telemedicina 24h');
    setIsActive(true);
    setAgePrices({
      '00-18': 250,
      '19-23': 288,
      '24-28': 330,
      '29-33': 388,
      '34-38': 455,
      '39-43': 555,
      '44-48': 700,
      '49-53': 888,
      '54-58': 1112,
      '59+': 1462,
    });
    setIsEditing(true);
  };

  const handleOpenEdit = (plan: HealthPlanDB) => {
    setSelectedPlan(plan);
    setOperatorName(plan.operator_name);
    setPlanName(plan.plan_name);
    setContractType(plan.contract_type);
    setAccommodation(plan.accommodation);
    setCopay(plan.copay);
    setCoverageScope(plan.coverage_scope);
    setHasReimbursement(plan.has_reimbursement);
    setServedStatesStr(plan.served_states.join(', '));
    setHighlightsStr(plan.highlights.join(', '));
    setIsActive(plan.is_active);
    setAgePrices(plan.age_prices);
    setIsEditing(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operatorName || !planName) {
      alert('Preencha os campos obrigatórios da operadora e nome do plano.');
      return;
    }

    const servedStates = servedStatesStr.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    const highlights = highlightsStr.split(',').map((h) => h.trim()).filter(Boolean);

    await saveHealthPlan({
      id: selectedPlan?.id,
      operator_name: operatorName,
      plan_name: planName,
      contract_type: contractType,
      accommodation: accommodation,
      copay: copay,
      coverage_scope: coverageScope,
      has_reimbursement: hasReimbursement,
      served_states: servedStates,
      age_prices: agePrices,
      highlights: highlights,
      is_active: isActive,
    });

    setIsEditing(false);
    onRefreshPlans();
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Deseja remover o plano "${name}"?`)) {
      await deleteHealthPlan(id);
      onRefreshPlans();
    }
  };

  const filteredPlans = plans.filter((p) => {
    const s = searchTerm.toLowerCase();
    return (
      p.plan_name.toLowerCase().includes(s) ||
      p.operator_name.toLowerCase().includes(s) ||
      p.served_states.some((st) => st.toLowerCase().includes(s))
    );
  });

  const ageBrackets = [
    '00-18',
    '19-23',
    '24-28',
    '29-33',
    '34-38',
    '39-43',
    '44-48',
    '49-53',
    '54-58',
    '59+',
  ];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome do plano, operadora ou estado (UF)..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Novo Plano</span>
        </button>
      </div>

      {/* Grid of Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between hover:border-teal-300 transition-all"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">
                    {plan.operator_name}
                  </div>
                  <h3 className="text-base font-bold font-display text-slate-900">
                    {plan.plan_name}
                  </h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    plan.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {plan.is_active ? 'Ativo' : 'Inativo'}
                </span>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                <span className="px-2 py-0.5 bg-slate-100 rounded uppercase font-semibold">
                  {plan.contract_type}
                </span>
                <span className="px-2 py-0.5 bg-slate-100 rounded capitalize">
                  {plan.accommodation}
                </span>
                <span className="px-2 py-0.5 bg-slate-100 rounded">
                  {plan.copay === 'com_coparticipacao' ? 'Com Copart.' : 'Sem Copart.'}
                </span>
                <span className="px-2 py-0.5 bg-slate-100 rounded capitalize">
                  {plan.coverage_scope}
                </span>
              </div>

              {/* States */}
              <div className="text-xs text-slate-500">
                <span className="font-semibold text-slate-700">UFs Atendidas:</span>{' '}
                {plan.served_states.join(', ')}
              </div>

              {/* 10 ANS Price preview */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                  <span>Tabela das 10 Faixas ANS (JSONB):</span>
                  <span className="text-teal-700 font-mono">
                    R$ {(plan.age_prices['00-18'] || 0).toFixed(0)} - R$ {(plan.age_prices['59+'] || 0).toFixed(0)}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1 text-[10px] text-center font-mono">
                  {ageBrackets.map((brk) => (
                    <div key={brk} className="p-1 bg-white rounded border border-slate-200/80">
                      <div className="text-slate-400 text-[9px]">{brk}</div>
                      <div className="font-bold text-slate-800">
                        R${(plan.age_prices[brk] || 0).toFixed(0)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleOpenEdit(plan)}
                className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Editar Valores</span>
              </button>

              <button
                onClick={() => handleDelete(plan.id, plan.plan_name)}
                className="text-xs font-semibold text-rose-500 hover:text-rose-700 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-display text-slate-900">
                  {selectedPlan ? 'Editar Plano de Saúde' : 'Cadastrar Novo Plano no Supabase'}
                </h3>
                <p className="text-xs text-slate-500">
                  Configure operadora, dados contratuais e tabela oficial de preços em JSONB
                </p>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Operadora (Ex: Porto Saúde, Bradesco, Amil)
                  </label>
                  <input
                    type="text"
                    required
                    value={operatorName}
                    onChange={(e) => setOperatorName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nome Comercial do Plano
                  </label>
                  <input
                    type="text"
                    required
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Modalidade</label>
                  <select
                    value={contractType}
                    onChange={(e) => setContractType(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    <option value="empresarial">Empresarial</option>
                    <option value="individual">Individual</option>
                    <option value="adesao">Adesão</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Acomodação</label>
                  <select
                    value={accommodation}
                    onChange={(e) => setAccommodation(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    <option value="apartamento">Apartamento</option>
                    <option value="enfermaria">Enfermaria</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Coparticipação</label>
                  <select
                    value={copay}
                    onChange={(e) => setCopay(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    <option value="com_coparticipacao">Com Coparticipação</option>
                    <option value="sem_coparticipacao">Sem Coparticipação</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Abrangência</label>
                  <select
                    value={coverageScope}
                    onChange={(e) => setCoverageScope(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  >
                    <option value="nacional">Nacional</option>
                    <option value="estadual">Estadual</option>
                    <option value="regional">Regional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Estados Atendidos (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={servedStatesStr}
                  onChange={(e) => setServedStatesStr(e.target.value)}
                  placeholder="SP, RJ, MG, PR, DF"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono"
                />
              </div>

              {/* 10 ANS Age brackets pricing configuration */}
              <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-teal-950 text-xs">
                    Tabela de Mensalidades por Faixa Etária ANS (R$ em JSONB)
                  </div>
                  <div className="text-[11px] text-teal-800">10 faixas regulamentadas</div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {ageBrackets.map((bracket) => (
                    <div key={bracket} className="p-2 bg-white rounded-xl border border-teal-200/80">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Faixa {bracket}
                      </label>
                      <div className="flex items-center gap-1 font-mono text-xs">
                        <span className="text-slate-400">R$</span>
                        <input
                          type="number"
                          step="1"
                          required
                          value={agePrices[bracket] ?? 0}
                          onChange={(e) =>
                            setAgePrices({ ...agePrices, [bracket]: Number(e.target.value) })
                          }
                          className="w-full font-bold text-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Highlights */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Diferenciais / Highlights (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={highlightsStr}
                  onChange={(e) => setHighlightsStr(e.target.value)}
                  placeholder="Ex: Reembolso 48h, Telemedicina Einstein, Sala VIP..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={hasReimbursement}
                    onChange={(e) => setHasReimbursement(e.target.checked)}
                    className="accent-teal-600 rounded"
                  />
                  <span>Possui Reembolso Fora da Rede</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-teal-600 rounded"
                  />
                  <span>Plano Ativo para Cotação</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Plano</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
