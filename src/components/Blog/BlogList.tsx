import React, { useState, useMemo } from 'react';
import { BlogPost } from '../../types/database';
import { Search, Clock, Calendar, ArrowRight, BookOpen, Tag, Sparkles } from 'lucide-react';

interface BlogListProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  onGoToSimulator: () => void;
}

export const BlogList: React.FC<BlogListProps> = ({ posts, onSelectPost, onGoToSimulator }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['all', ...Array.from(set)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.tags?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCat = selectedCategory === 'all' || post.category === selectedCategory;

      return matchesSearch && matchesCat && post.status === 'published';
    });
  }, [posts, searchTerm, selectedCategory]);

  const featuredPost = filteredPosts[0];
  const regularPosts = filteredPosts.slice(1);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Blog Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-200 rounded-full text-xs font-semibold text-teal-800">
          <BookOpen className="w-3.5 h-3.5 text-teal-600" />
          <span>Central de Inteligência em Saúde Suplementar</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-slate-900 tracking-tight text-balance">
          Artigos, Guias ANS e Análises Atuariais de Planos de Saúde
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-pretty">
          Conteúdo aprofundado, sem jargões desnecessários: aprenda a economizar em planos MEI/PME, descubra como funciona a portabilidade de carências e conheça seus direitos com a ANS.
        </p>

        {/* Search Input */}
        <div className="relative max-w-xl mx-auto pt-2">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por temas (ex: MEI, carência, imposto de renda, coparticipação)..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-2 pt-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat === 'all' ? 'Todos os Assuntos' : cat}
          </button>
        ))}
      </div>

      {/* Featured Hero Post */}
      {featuredPost && (
        <article
          onClick={() => onSelectPost(featuredPost)}
          className="group cursor-pointer bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-auto overflow-hidden bg-slate-900">
            <img
              src={featuredPost.cover_image}
              alt={featuredPost.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent lg:hidden" />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-teal-600 text-white text-[11px] font-bold rounded-lg uppercase tracking-wider shadow-md">
                {featuredPost.category}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(featuredPost.created_at).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1 text-teal-700 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  {featuredPost.read_time}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 group-hover:text-teal-700 transition-colors leading-snug">
                {featuredPost.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                {featuredPost.excerpt}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">{featuredPost.author_name}</div>
                <div className="text-[11px] text-slate-500">{featuredPost.author_role}</div>
              </div>

              <div className="w-9 h-9 rounded-xl bg-teal-50 group-hover:bg-teal-600 text-teal-700 group-hover:text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Grid of Other Articles */}
      {regularPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regularPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => onSelectPost(post)}
              className="group cursor-pointer bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={post.cover_image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-0.5 bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-bold rounded-md uppercase tracking-wider">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span>
                      {new Date(post.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span>·</span>
                    <span className="text-teal-700 font-medium">{post.read_time}</span>
                  </div>

                  <h3 className="text-base font-bold font-display text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2 leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 truncate max-w-[180px]">
                  {post.author_name}
                </span>
                <span className="text-teal-700 font-semibold group-hover:underline inline-flex items-center gap-1">
                  Ler artigo
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : !featuredPost ? (
        <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-teal-600 mx-auto" />
          <h3 className="text-base sm:text-lg font-bold text-slate-800">
            {posts.length === 0 ? 'Nenhum artigo publicado ainda' : 'Nenhum artigo encontrado'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {posts.length === 0
              ? 'Novos artigos e análises sobre planos de saúde estão sendo publicados diretamente pelo nosso painel editorial.'
              : 'Tente buscar por outro termo ou limpe os filtros de categoria.'}
          </p>
          {posts.length > 0 && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 text-xs font-semibold text-teal-700 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors"
            >
              Ver todos os artigos
            </button>
          )}
        </div>
      ) : null}

      {/* Simulator Call To Action Banner */}
      <div className="p-6 sm:p-10 bg-slate-900 text-white rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs text-teal-400 font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>Simulador de Alta Precisão</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
            Quer descobrir o melhor plano para a sua faixa etária?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Compare todas as operadoras de saúde do Brasil com cálculo pelas 10 faixas oficiais da ANS e descontos para CNPJ em poucos segundos.
          </p>
        </div>

        <button
          onClick={onGoToSimulator}
          className="px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-md shrink-0 active:scale-95"
        >
          Iniciar Simulação Gratuita
        </button>
      </div>
    </div>
  );
};
