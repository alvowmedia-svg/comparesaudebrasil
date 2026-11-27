import React from 'react';
import { Activity, ShieldCheck, Lock, BookOpen } from 'lucide-react';

interface FooterProps {
  onOpenPrivacyPolicy?: () => void;
  onGoToBlog?: () => void;
  onGoToAdmin?: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacyPolicy,
  onGoToBlog,
  onGoToAdmin,
  onNavigateSection,
}) => {
  const handleSectionClick = (sectionId: string) => {
    if (onNavigateSection) {
      onNavigateSection(sectionId);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 text-center md:text-left items-center md:items-start">
          {/* Brand */}
          <div className="space-y-2 flex flex-col items-center md:items-start">
            <div className="text-white font-bold font-display text-lg flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                <Activity className="w-4 h-4 text-white" />
              </span>
              <span>ComparaSaúde Brasil</span>
            </div>
            <p className="text-slate-400 text-xs max-w-sm">
              Plataforma independente de inteligência comparativa, análise atuarial e cotação de planos de saúde no Brasil.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center md:justify-start gap-1 sm:gap-4 text-xs text-slate-300">
            <button
              onClick={() => handleSectionClick('simulador')}
              className="hover:text-white transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px]"
            >
              Simulador de Cotação
            </button>
            <button
              onClick={() => handleSectionClick('comparador')}
              className="hover:text-white transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px]"
            >
              Tabela Comparativa
            </button>
            <button
              onClick={() => handleSectionClick('hospitais')}
              className="hover:text-white transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px]"
            >
              Rede Hospitalar
            </button>
            <button
              onClick={() => handleSectionClick('regras-ans')}
              className="hover:text-white transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px]"
            >
              Regras & Carências ANS
            </button>
            {onGoToBlog && (
              <button
                onClick={onGoToBlog}
                className="hover:text-white transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px] text-teal-400 font-semibold"
              >
                Blog & Guias
              </button>
            )}
            <button
              onClick={() => handleSectionClick('faq')}
              className="hover:text-white transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px]"
            >
              Perguntas Frequentes
            </button>
            {onOpenPrivacyPolicy && (
              <button
                onClick={onOpenPrivacyPolicy}
                className="hover:text-teal-400 transition-colors py-2.5 px-2 inline-flex items-center min-h-[44px] underline font-medium"
              >
                Privacidade & LGPD
              </button>
            )}
            {onGoToAdmin && (
              <button
                onClick={onGoToAdmin}
                className="hover:text-white text-slate-500 transition-colors py-2.5 px-2 inline-flex items-center gap-1 min-h-[44px]"
              >
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>

        {/* Regulatory Disclaimer */}
        <div className="pt-6 border-t border-slate-800 text-[11px] leading-relaxed text-slate-400 space-y-2 text-center md:text-left">
          <p>
            <strong className="text-slate-300">Aviso Regulatório e Legal (ANS e LGPD):</strong> O ComparaSaúde Brasil atua como um simulador consultivo e analítico independente de saúde suplementar. Todas as estimativas de preço apresentadas são calculadas com rigor a partir de parâmetros estatísticos, tabelas de referência de mercado e as 10 faixas etárias estipuladas pela Agência Nacional de Saúde Suplementar (ANS) sob a Resolução Normativa RN nº 563 e Lei Federal nº 9.656/1998. Os valores finais e contratação dependem da aprovação cadastral, validação de elegibilidade documental (CPF ou CNPJ ativo), vigência da tabela regional e declaração de saúde. O tratamento de dados pessoais segue estritamente a Lei Federal nº 13.709/2018 (LGPD).
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-3 text-slate-400">
            <span>ANS - Agência Nacional de Saúde Suplementar</span>
            <span aria-hidden="true">·</span>
            <span>Índice IDSS Atualizado</span>
            <span aria-hidden="true">·</span>
            <span>Diretrizes de Utilização (DUT)</span>
            <span aria-hidden="true">·</span>
            <span>Conformidade LGPD (Lei 13.709/2018)</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 text-[11px] text-slate-500 text-center sm:text-left">
          <div>
            © {new Date().getFullYear()} ComparaSaúde Brasil. Todos os direitos reservados.
          </div>
          <div className="flex items-center gap-2">
            <span>Desenvolvido com foco em alta performance e conformidade atuarial.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
