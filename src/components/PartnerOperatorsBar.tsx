import React from 'react';

interface PartnerOperatorsBarProps {
  onSelectOperator?: (operatorKey: string) => void;
}

interface OperatorItem {
  id: string;
  name: string;
  alt: string;
  logoUrl: string;
  regAns: string;
  scaleClass?: string;
}

export const PartnerOperatorsBar: React.FC<PartnerOperatorsBarProps> = ({ onSelectOperator }) => {
  const operators: OperatorItem[] = [
    {
      id: 'amil',
      name: 'Amil',
      alt: 'Amil',
      logoUrl: '/logos/logo-amil.jpg',
      regAns: 'ANS nº 326305',
      scaleClass: 'max-h-8 sm:max-h-10 scale-95',
    },
    {
      id: 'bradesco',
      name: 'Bradesco Saúde',
      alt: 'Bradesco Saúde',
      logoUrl: '/logos/logo-bradesco.jpg',
      regAns: 'ANS nº 005711',
      scaleClass: 'max-h-9 sm:max-h-11',
    },
    {
      id: 'hapvida',
      name: 'Hapvida Saúde e Odontologia',
      alt: 'Hapvida Saúde e Odontologia',
      logoUrl: '/logos/logo-hapvida.jpg',
      regAns: 'ANS nº 368253',
      scaleClass: 'max-h-9 sm:max-h-11',
    },
    {
      id: 'medsenior',
      name: 'MedSênior',
      alt: 'MedSênior',
      logoUrl: '/logos/logo-medsenior.jpg',
      regAns: 'ANS nº 419141',
      scaleClass: 'max-h-9 sm:max-h-11',
    },
    {
      id: 'portoseguro',
      name: 'Porto Saúde',
      alt: 'Porto Saúde',
      logoUrl: '/logos/logo-porto-saude.jpg',
      regAns: 'ANS nº 000582',
      scaleClass: 'max-h-9 sm:max-h-11',
    },
    {
      id: 'sulamerica',
      name: 'SulAmérica Saúde',
      alt: 'SulAmérica Saúde',
      logoUrl: '/logos/thumb_sulamerica.png',
      regAns: 'ANS nº 006246',
      scaleClass: 'max-h-9 sm:max-h-11',
    },
  ];

  // Quadruple sequence to guarantee seamless loop on any screen width
  const marqueeItems = [...operators, ...operators, ...operators, ...operators];

  const handleClick = (operatorId: string) => {
    if (onSelectOperator) {
      onSelectOperator(operatorId);
    } else {
      const el = document.getElementById('simulador');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full bg-slate-50/90 border-y border-slate-200/80 py-5 sm:py-7 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3.5 sm:mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <h2 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
              Operadoras e Seguradoras Parceiras
            </h2>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500">
            Estimativas oficiais e ampla rede credenciada regulamentadas pela ANS
          </p>
        </div>
      </div>

      {/* Marquee Wrapper with side fade masks */}
      <div className="relative w-full overflow-hidden py-1">
        {/* Left Fade Gradient Mask */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent z-10" />

        {/* Right Fade Gradient Mask */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent z-10" />

        {/* Moving Track */}
        <div className="animate-marquee-scroll flex items-center gap-3.5 sm:gap-5 w-max select-none">
          {marqueeItems.map((op, index) => (
            <div
              key={`${op.id}-${index}`}
              onClick={() => handleClick(op.id)}
              className="group shrink-0 cursor-pointer bg-white hover:bg-slate-50/90 py-2.5 px-4 sm:px-6 rounded-2xl border border-slate-200/90 hover:border-teal-400 shadow-2xs hover:shadow-md transition-all flex items-center justify-center min-w-[170px] sm:min-w-[210px] h-[72px] sm:h-[82px] active:scale-[0.98]"
              title={`Ver planos e coberturas da ${op.name}`}
            >
              <img
                src={op.logoUrl}
                alt={op.alt}
                loading="lazy"
                decoding="async"
                className={`w-auto max-w-[140px] sm:max-w-[170px] object-contain transition-transform duration-200 group-hover:scale-105 pointer-events-none ${op.scaleClass || 'max-h-9 sm:max-h-11'}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
