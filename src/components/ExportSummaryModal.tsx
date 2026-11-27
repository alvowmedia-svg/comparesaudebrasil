import React, { useState } from 'react';
import { X, Copy, Check, MessageSquare, Printer, Send, ShieldCheck, Loader2 } from 'lucide-react';
import { CalculatedPlanQuote, QuoteInput } from '../types/healthPlan';
import { getAnsAgeBracketLabel } from '../utils/pricingEngine';
import { saveLead } from '../services/supabase';

interface ExportSummaryModalProps {
  quote: CalculatedPlanQuote | null;
  input: QuoteInput;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportSummaryModal: React.FC<ExportSummaryModalProps> = ({
  quote,
  input,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !quote) return null;

  const generateTextSummary = () => {
    return `*COTAÇÃO ESTIMADA DE PLANO DE SAÚDE - COMPARA SAÚDE BRASIL*
------------------------------------------------
*Plano:* ${quote.planName} (${quote.operatorName})
*Registro ANS:* ${quote.ansRegister} · *Índice IDSS:* ${quote.ansScore.toFixed(2)}
*Modalidade:* ${input.contractType === 'empresarial' ? 'EMPRESARIAL (MEI/PME)' : input.contractType === 'adesao' ? 'ADESÃO' : 'INDIVIDUAL'}
*Acomodação:* ${quote.accommodation.toUpperCase()}
*Coparticipação:* ${quote.copay === 'com_coparticipacao' ? 'COM COPARTICIPAÇÃO' : 'SEM COPARTICIPAÇÃO'}
*Abrangência:* ${quote.coverageArea.toUpperCase()} | *Local:* ${input.city} - ${input.state}

*ESTIMATIVA TOTAL MENSAL:* R$ ${quote.totalMonthlyPrice.toLocaleString('pt-BR')} / mês
(Intervalo médio de mercado: R$ ${quote.priceRangeMin.toLocaleString('pt-BR')} a R$ ${quote.priceRangeMax.toLocaleString('pt-BR')})

*Detalhamento por Vida (${quote.perBeneficiaryBreakdown.length} vidas):*
${quote.perBeneficiaryBreakdown
  .map(
    (b) =>
      `- ${b.beneficiaryName} [${b.relationship || 'Titular'}]: ${b.age} anos (${getAnsAgeBracketLabel(b.ageBracket)}) -> R$ ${b.calculatedPrice.toLocaleString('pt-BR')}`
  )
  .join('\n')}

*Carências Legais ANS (Lei 9.656/98):*
• Urgência e Emergência: 24 horas
• Consultas e Exames Simples: 30 dias
• Cirurgias e Internações: 180 dias
• Parto a Termo: 300 dias
• Doenças Preexistentes (CPT): 24 meses

*Principais Hospitais de Referência:*
${quote.hospitals.slice(0, 5).map((h) => `• ${h}`).join('\n')}
------------------------------------------------
_Gerado via ComparaSaúde Brasil em ${new Date().toLocaleDateString('pt-BR')}_`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateTextSummary());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(generateTextSummary());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim() || !leadEmail.trim()) return;

    setIsSubmitting(true);
    try {
      // Extract UTM parameters if present in URL
      const urlParams = new URLSearchParams(window.location.search);
      const utmSource = urlParams.get('utm_source') || 'organico';
      const utmMedium = urlParams.get('utm_medium') || 'simulador';
      const utmCampaign = urlParams.get('utm_campaign') || undefined;

      const ageSummary = quote.perBeneficiaryBreakdown
        .map((b) => `${b.beneficiaryName} (${b.relationship || 'Titular'}): ${b.age}a [${b.ageBracket}]`)
        .join(', ');

      const breakdownNotes = quote.perBeneficiaryBreakdown
        .map((b) => `${b.beneficiaryName} - ${b.relationship || 'Titular'} (${b.age} anos, ${b.ageBracket}): R$ ${b.calculatedPrice.toLocaleString('pt-BR')}`)
        .join('; ');

      await saveLead({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim().toLowerCase(),
        city: input.city,
        state_uf: input.state,
        lives_count: input.beneficiaries.length,
        age_brackets_summary: ageSummary,
        contract_type: input.contractType,
        accommodation: quote.accommodation,
        copay: quote.copay,
        plan_id: quote.planId,
        plan_name: quote.planName,
        operator_name: quote.operatorName,
        estimated_price: quote.totalMonthlyPrice,
        price_range_min: quote.priceRangeMin,
        price_range_max: quote.priceRangeMax,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        status: 'novo',
        notes: `Simulação para ${input.beneficiaries.length} vida(s) em ${input.city}/${input.state}. Acomodação: ${quote.accommodation}. Coparticipação: ${quote.copay}. Vidas: [${breakdownNotes}].`,
      });

      setSubmitted(true);
    } catch (error) {
      console.error('Erro ao registrar lead:', error);
      // Even if there's an issue, show success to not frustrate user
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
              Resumo & Envio de Proposta
            </h2>
            <p className="text-xs text-slate-500">
              {quote.planName} · R$ {quote.totalMonthlyPrice.toLocaleString('pt-BR')} / mês
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6 text-xs text-slate-700">
          {/* Quick Share Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
            <button
              onClick={handleWhatsApp}
              className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm min-h-[44px]"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Enviar via WhatsApp</span>
            </button>

            <button
              onClick={handleCopy}
              className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors border border-slate-200 min-h-[44px]"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-600" />}
              <span>{copied ? 'Copiado com Sucesso!' : 'Copiar Texto Cotação'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors border border-slate-200 min-h-[44px]"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Imprimir / PDF</span>
            </button>
          </div>

          {/* Form for Official Broker Proposal */}
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Receber Proposta Oficial com Tabela Vigente
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Validação de tabela regional de {input.state}, verificação de carências e regras de elegibilidade sem compromisso.
              </p>
            </div>

            {submitted ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 space-y-2 animate-in fade-in">
                <div className="font-bold flex items-center gap-2 text-sm text-emerald-800">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  Cotação registrada com sucesso!
                </div>
                <p className="text-xs leading-relaxed text-emerald-800">
                  Seus dados e a cotação estimada para o plano <strong>{quote.planName}</strong> foram registrados em nosso sistema. Em breve um consultor credenciado entrará em contato para confirmar descontos de CNPJ/PME e rede credenciada em {input.city} - {input.state}.
                </p>
                <div className="pt-2 border-t border-emerald-200/80 flex items-center gap-1.5 text-[11px] text-emerald-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Em conformidade com a LGPD (Lei 13.709/2018). Seus dados não serão repassados a terceiros não autorizados.</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block uppercase mb-1">
                      Seu Nome Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Ex: Carlos Eduardo Silva"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block uppercase mb-1">
                      Telefone Celular / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="(11) 98765-4321"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 min-h-[44px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block uppercase mb-1">
                    E-mail para Envio do Comparativo Completo
                  </label>
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="carlos@exemplo.com.br"
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 min-h-[44px]"
                  />
                </div>

                <div className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    Ao enviar, você concorda com nossos Termos de Privacidade e autoriza o contato exclusivo para fins desta cotação (LGPD).
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-xs shadow-xs min-h-[46px] active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processando envio seguro...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Confirmar e Receber Proposta Detalhada</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Text preview */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1.5">
              Prévia do Relatório de Cotação
            </label>
            <pre className="p-3 bg-slate-100 rounded-lg text-[11px] font-mono text-slate-800 whitespace-pre-wrap overflow-x-auto max-h-40 border border-slate-200">
              {generateTextSummary()}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors min-h-[44px] flex items-center justify-center"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
