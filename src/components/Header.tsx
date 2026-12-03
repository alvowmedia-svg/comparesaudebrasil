import React from 'react';
import { Activity, BookOpen, Lock } from 'lucide-react';

interface HeaderProps {
  onStartQuote?: () => void;
  onOpenAdvisor?: () => void;
  activeSection: string;
  currentView?: 'home' | 'blog' | 'blog-post' | 'admin';
  onNavigateView?: (view: 'home' | 'blog' | 'admin') => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAdvisor,
  activeSection,
  currentView = 'home',
  onNavigateView,
}) => {
  const handleNavClick = (sectionId: string) => {
    const triggerSectionFocus = () => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (sectionId === 'rede-especialidades') {
        window.dispatchEvent(new Event('open-rede-especialidades'));
      }
    };

    if (currentView !== 'home' && onNavigateView) {
      onNavigateView('home');
      setTimeout(triggerSectionFocus, 120);
      return;
    }

    triggerSectionFocus();
  };

  const handleBlogClick = () => {
    if (onNavigateView) {
      onNavigateView('blog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAdminClick = () => {
    if (onNavigateView) {
      onNavigateView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-colors w-full max-w-full">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Wordmark */}
          <button
            onClick={() => onNavigateView && onNavigateView('home')}
            className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-slate-900 font-display flex items-center gap-2 sm:gap-2.5 shrink-0 text-left active:scale-[0.99] transition-transform"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            </span>
            <span className="whitespace-nowrap">
              ComparaSaúde <span className="text-teal-700">Brasil</span>
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center justify-center gap-1 lg:gap-2 text-xs lg:text-sm font-medium text-slate-600"
          >
            <button
              onClick={() => handleNavClick('comparador')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                currentView === 'home' && activeSection === 'comparador'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:text-teal-600 hover:bg-slate-50'
              }`}
            >
              Planos
            </button>
            <button
              onClick={() => handleNavClick('rede-especialidades')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                currentView === 'home' && activeSection === 'rede-especialidades'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:text-teal-600 hover:bg-slate-50'
              }`}
            >
              Descubra onde seu plano atende
            </button>
            <button
              onClick={() => handleNavClick('regras-ans')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                currentView === 'home' && activeSection === 'regras-ans'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:text-teal-600 hover:bg-slate-50'
              }`}
            >
              Regras ANS
            </button>
            <button
              onClick={handleBlogClick}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                currentView === 'blog' || currentView === 'blog-post'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:text-teal-600 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Blog</span>
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                currentView === 'home' && activeSection === 'faq'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:text-teal-600 hover:bg-slate-50'
              }`}
            >
              Dúvidas
            </button>
          </nav>

          {/* Actions: Discreet Admin Lock */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleAdminClick}
              title="Acesso Administrativo"
              aria-label="Acesso Administrativo"
              className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center active:scale-[0.95]"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar (Planos, Hospitais, Regras ANS, Blog, Dúvidas) - No cutoffs */}
        <div className="md:hidden border-t border-slate-100 py-2 overflow-x-auto no-scrollbar w-full">
          <nav
            aria-label="Navegação mobile"
            className="flex items-center justify-start gap-1 text-xs font-medium text-slate-600 px-0.5"
          >
            <button
              onClick={() => handleNavClick('comparador')}
              className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                currentView === 'home' && activeSection === 'comparador'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              Planos
            </button>
            <button
              onClick={() => handleNavClick('rede-especialidades')}
              className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                currentView === 'home' && activeSection === 'rede-especialidades'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              Descubra onde seu plano atende
            </button>
            <button
              onClick={() => handleNavClick('regras-ans')}
              className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                currentView === 'home' && activeSection === 'regras-ans'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              Regras ANS
            </button>
            <button
              onClick={handleBlogClick}
              className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors flex items-center gap-1 ${
                currentView === 'blog' || currentView === 'blog-post'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>Blog</span>
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                currentView === 'home' && activeSection === 'faq'
                  ? 'bg-teal-50 text-teal-700 font-semibold'
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              Dúvidas
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
