import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface PartnerOperatorsBarProps {
  onSelectOperator?: (operatorKey: string) => void;
}

export const PartnerOperatorsBar: React.FC<PartnerOperatorsBarProps> = ({ onSelectOperator }) => {
  const operators = [
    {
      id: 'amil',
      name: 'Amil Saúde',
      regAns: 'ANS nº 326305',
      logo: (
        <svg viewBox="0 0 160 44" className="w-full h-8 sm:h-9 object-contain" fill="none">
          <g fill="#002D72">
            <path d="M18.8 28.5c0 1.2.2 2.2.7 3.1h-4.3c-.4-.7-.5-1.5-.6-2.3-1.1 1.6-2.9 2.6-5.1 2.6-3.7 0-6.1-2.6-6.1-6 0-3.8 2.9-5.9 7.3-6.1l4-.2v-.9c0-2-1.3-3.1-3.6-3.1-1.8 0-3.3.7-4.4 1.8l-2.2-2.8c1.9-1.8 4.3-2.7 7.2-2.7 4.9 0 7.4 2.5 7.4 6.8v9.8zm-4.3-5.5l-3.3.2c-2.4.1-3.9 1.1-3.9 2.8 0 1.7 1.3 2.7 3.1 2.7 2.4 0 4.1-1.6 4.1-3.9v-1.8z" />
            <path d="M22.5 12.3h4.3v2.5c1.2-1.8 3.1-2.8 5.4-2.8 2.6 0 4.5 1.3 5.2 3.5 1.3-2.2 3.4-3.5 5.9-3.5 4.1 0 6.6 2.6 6.6 7.4v12.2h-4.3V20.1c0-2.8-1.3-4.2-3.4-4.2-2.1 0-3.7 1.6-3.7 4.3v11.4h-4.3V20.1c0-2.8-1.3-4.2-3.4-4.2-2.1 0-3.7 1.6-3.7 4.3v11.4h-4.6V12.3z" />
            <path d="M53.2 12.3h4.4v19.3h-4.4V12.3z" />
            <path d="M60.8 5h4.4v26.6h-4.4V5z" />
          </g>
          <circle cx="55.4" cy="6.8" r="2.6" fill="#FF671F" />
          <text x="73" y="27" fontFamily="system-ui, -apple-system, sans-serif" fontSize="13" fontWeight="800" fill="#00A3E0" letterSpacing="1.2">
            SAÚDE
          </text>
        </svg>
      ),
    },
    {
      id: 'bradesco',
      name: 'Bradesco Saúde',
      regAns: 'ANS nº 005711',
      logo: (
        <svg viewBox="0 0 170 44" className="w-full h-8 sm:h-9 object-contain" fill="none">
          <g fill="#CC092F">
            <path d="M16 26.5V36h3.5V26.5a7 7 0 0 0-3.5 0z" />
            <path d="M9.5 28.2a12.5 12.5 0 0 1 6.5-6.8v-3.7A16.2 16.2 0 0 0 6 25.5v2.7h3.5z" />
            <circle cx="8" cy="11.5" r="3.2" />
            <path d="M22.5 28.2a12.5 12.5 0 0 0-6.5-6.8v-3.7A16.2 16.2 0 0 1 26 25.5v2.7h-3.5z" />
            <circle cx="24" cy="11.5" r="3.2" />
            <circle cx="16" cy="6" r="3.2" />
          </g>
          <text x="35" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontSize="16" fontWeight="800" fill="#CC092F" letterSpacing="-0.5">
            bradesco
          </text>
          <text x="36" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontSize="11" fontWeight="700" fill="#475569" letterSpacing="1.5">
            SAÚDE
          </text>
        </svg>
      ),
    },
    {
      id: 'sulamerica',
      name: 'SulAmérica',
      regAns: 'ANS nº 006246',
      logo: (
        <svg viewBox="0 0 170 44" className="w-full h-8 sm:h-9 object-contain" fill="none">
          <g fill="#FF6A13">
            <path d="M7 23.5l4.5-4.5 4.5 4.5-4.5 4.5z" />
            <path d="M16 23.5l4.5-4.5 4.5 4.5-4.5 4.5z" />
            <path d="M11.5 28l4.5-4.5 4.5 4.5-4.5 4.5z" />
            <path d="M11.5 19l4.5-4.5 4.5 4.5-4.5 4.5z" />
          </g>
          <text x="31" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontSize="15" fontWeight="800" fill="#002855" letterSpacing="-0.3">
            SulAmérica
          </text>
          <text x="32" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontSize="11" fontWeight="700" fill="#FF6A13" letterSpacing="1.5">
            SAÚDE
          </text>
        </svg>
      ),
    },
    {
      id: 'portoseguro',
      name: 'Porto Saúde',
      regAns: 'ANS nº 000582',
      logo: (
        <svg viewBox="0 0 160 44" className="w-full h-8 sm:h-9 object-contain" fill="none">
          <g>
            <path d="M7 10h9c5.5 0 9.5 3.8 9.5 9s-4 9-9.5 9h-4.5V36H7V10zm4.5 13.5h4.5c2.8 0 5-1.8 5-4.5s-2.2-4.5-5-4.5h-4.5v9z" fill="#004691" />
            <circle cx="20" cy="19" r="3.2" fill="#00A3E0" />
          </g>
          <text x="31" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontSize="16" fontWeight="800" fill="#004691" letterSpacing="-0.5">
            porto
          </text>
          <text x="32" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontSize="11" fontWeight="700" fill="#00A3E0" letterSpacing="1.5">
            SAÚDE
          </text>
        </svg>
      ),
    },
    {
      id: 'assim',
      name: 'Assim Saúde',
      regAns: 'ANS nº 309311',
      logo: (
        <svg viewBox="0 0 160 44" className="w-full h-8 sm:h-9 object-contain" fill="none">
          <g>
            <path d="M12 8c4.5 0 8 3.5 8 8 0 3-1.5 5.5-4 7l7 11h-5l-5.5-9H10v9H6V8h6zm0 13c2.5 0 4.5-2 4.5-4.5S14.5 12 12 12h-2v9h2z" fill="#0B4A8E" />
            <path d="M22 13a7.5 7.5 0 0 1 0 10.5l-2.5-2.5a4 4 0 0 0 0-5.5l2.5-2.5z" fill="#F5A623" />
            <circle cx="25" cy="18" r="2.5" fill="#F5A623" />
          </g>
          <text x="32" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontSize="16" fontWeight="900" fill="#0B4A8E" letterSpacing="0.5">
            ASSIM
          </text>
          <text x="33" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontSize="11" fontWeight="700" fill="#F5A623" letterSpacing="1.5">
            SAÚDE
          </text>
        </svg>
      ),
    },
  ];

  const handleClick = (operatorId: string) => {
    if (onSelectOperator) {
      onSelectOperator(operatorId);
    } else {
      const el = document.getElementById('simulador');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full bg-slate-50 border-b border-slate-200 py-6 sm:py-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4 sm:mb-6 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <h2 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
              Operadoras Parceiras
            </h2>
          </div>
          <p className="text-[11px] text-slate-500">
            Estimativas oficiais das 5 principais operadoras regulamentadas pela ANS
          </p>
        </div>

        {/* 5 Exclusive Partner Logos Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-center">
          {operators.map((op) => (
            <div
              key={op.id}
              onClick={() => handleClick(op.id)}
              className="group cursor-pointer bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 hover:border-teal-400 shadow-xs hover:shadow-md transition-all flex flex-col items-center justify-center gap-1.5 min-h-[76px] sm:min-h-[84px] active:scale-[0.98]"
              title={`Ver planos da ${op.name}`}
            >
              <div className="w-full flex items-center justify-center max-w-[130px] sm:max-w-[145px] transition-transform group-hover:scale-105 duration-200">
                {op.logo}
              </div>
              <span className="text-[10px] text-slate-400 font-mono group-hover:text-teal-700 transition-colors">
                {op.regAns}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
