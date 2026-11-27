import React from 'react';
import { X, ShieldCheck, Lock, FileText, CheckCircle2, UserCheck } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
                Política de Privacidade & Conformidade LGPD
              </h2>
              <p className="text-xs text-slate-500">
                Lei Geral de Proteção de Dados Pessoais (Lei Federal nº 13.709/2018)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl space-y-1">
            <div className="font-bold text-teal-900 text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-teal-700" />
              Compromisso com a Privacidade dos Seus Dados de Saúde
            </div>
            <p className="text-teal-800">
              O ComparaSaúde Brasil preza pela estrita confidencialidade das informações fornecidas para fins de simulação e cotação de planos de saúde. Nunca comercializamos, alugamos ou compartilhamos seus dados com terceiros para fins de spam.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">1. Coleta e Finalidade dos Dados</h3>
            <p>
              Ao utilizar o nosso simulador ou solicitar uma proposta comercial, coletamos dados fornecidos voluntariamente por você:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Dados de Contato:</strong> Nome completo, endereço de e-mail e número de telefone/WhatsApp.</li>
              <li><strong>Dados Demográficos & Atuariais:</strong> Cidade, Estado (UF), faixas etárias dos beneficiários e quantidade de vidas (necessários estritamente para o cálculo das 10 faixas etárias da ANS - RN 563).</li>
              <li><strong>Modalidade de Contratação:</strong> Informação de elegibilidade (MEI, PME ou Pessoa Física).</li>
            </ul>
            <p>
              <strong>Finalidade Exclusiva:</strong> Apresentar estimativas comparativas fidedignas de operadoras e intermediar o contato com corretoras de saúde credenciadas para emissão da proposta formal solicitada pelo usuário.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">2. Base Legal (Art. 7º e 11 da LGPD)</h3>
            <p>
              O tratamento dos seus dados fundamenta-se no <strong>Consentimento do Titular</strong> (Art. 7º, I) manifestado ao enviar o formulário de simulação/proposta, bem como no <strong>Cumprimento de Procedimentos Preliminares relacionados a Contrato</strong> (Art. 7º, V) a pedido do titular.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">3. Direitos do Titular (Art. 18 da LGPD)</h3>
            <p>
              Você, como titular dos dados, tem o direito inalienável de solicitar a qualquer momento:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Confirmação da existência de tratamento</span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Acesso imediato aos seus dados</span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Correção de dados incompletos ou inexatos</span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Exclusão e anonimização dos dados</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">4. Segurança e Armazenamento</h3>
            <p>
              Empregamos protocolos de criptografia TLS/SSL de ponta a ponta, controle estrito de privilégios de acesso e bancos de dados protegidos por políticas RLS (Row Level Security) hospedados no Supabase e infraestrutura em nuvem de alta disponibilidade.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">5. Canal de Atendimento do DPO / Encarregado de Dados</h3>
            <p>
              Para exercer seus direitos de titular ou sanar qualquer dúvida sobre o tratamento de dados pessoais, entre em contato diretamente com o nosso Encarregado de Proteção de Dados (DPO):
            </p>
            <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl space-y-0.5 font-medium">
              <div>Encarregado de Dados: <strong>Comitê de Governança & Privacidade ComparaSaúde</strong></div>
              <div>E-mail oficial: <a href="mailto:privacidade@comparesaudebrasil.com.br" className="text-teal-700 underline font-semibold">privacidade@comparesaudebrasil.com.br</a></div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
          >
            Entendido e Concordo
          </button>
        </div>
      </div>
    </div>
  );
};
