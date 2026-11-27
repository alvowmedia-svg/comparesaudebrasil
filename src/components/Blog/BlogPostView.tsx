import React, { useState } from 'react';
import { BlogPost } from '../../types/database';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Sparkles,
  BookOpen,
  User,
  ShieldCheck,
  Tag,
} from 'lucide-react';

interface BlogPostViewProps {
  post: BlogPost;
  allPosts: BlogPost[];
  onBackToBlog: () => void;
  onSelectPost: (post: BlogPost) => void;
  onGoToSimulator: () => void;
}

export const BlogPostView: React.FC<BlogPostViewProps> = ({
  post,
  allPosts,
  onBackToBlog,
  onSelectPost,
  onGoToSimulator,
}) => {
  const [copied, setCopied] = useState(false);

  const relatedPosts = allPosts
    .filter((p) => p.id !== post.id && (p.category === post.category || p.status === 'published'))
    .slice(0, 3);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`Confira este artigo: ${post.title}\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  // Simple Markdown-to-HTML parser for rich blog rendering without heavy third-party dependencies
  const renderFormattedContent = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let listBuffer: string[] = [];
    let inTable = false;
    let tableBuffer: string[] = [];

    const flushList = () => {
      if (listBuffer.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc pl-6 space-y-2 text-slate-700 my-4 text-sm sm:text-base leading-relaxed">
            {listBuffer.map((item, idx) => (
              <li key={idx} dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
            ))}
          </ul>
        );
        listBuffer = [];
      }
    };

    const flushTable = () => {
      if (tableBuffer.length > 0) {
        const rows = tableBuffer.map((r) =>
          r
            .split('|')
            .map((c) => c.trim())
            .filter((c, i, arr) => i > 0 && i < arr.length - 1)
        );
        if (rows.length >= 2) {
          const header = rows[0];
          const dataRows = rows.slice(2); // Skip separator row
          elements.push(
            <div key={`table-${elements.length}`} className="w-full max-w-full overflow-x-auto my-6 border border-slate-200 rounded-xl shadow-xs">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                  <tr>
                    {header.map((cell, idx) => (
                      <th key={idx} className="p-3 sm:p-4">{cell}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {dataRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-3 sm:p-4 text-slate-700" dangerouslySetInnerHTML={{ __html: formatInline(cell) }} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        tableBuffer = [];
        inTable = false;
      }
    };

    const formatInline = (text: string): string => {
      return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code class="bg-slate-100 text-teal-800 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-teal-700 underline font-semibold hover:text-teal-900" target="_blank" rel="noopener noreferrer">$1</a>');
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      // Check table
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flushList();
        inTable = true;
        tableBuffer.push(trimmed);
        return;
      } else if (inTable) {
        flushTable();
      }

      // Check list
      if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
        listBuffer.push(trimmed.substring(2));
        return;
      } else if (trimmed.match(/^\d+\.\s/)) {
        listBuffer.push(trimmed.replace(/^\d+\.\s/, ''));
        return;
      } else {
        flushList();
      }

      // Check blockquote / tip box
      if (trimmed.startsWith('> 💡') || trimmed.startsWith('> ⚠️') || trimmed.startsWith('> ')) {
        const isWarning = trimmed.includes('⚠️');
        const text = trimmed.replace(/^>\s*(💡|⚠️)?\s*/, '');
        elements.push(
          <div
            key={index}
            className={`my-6 p-4 sm:p-5 rounded-2xl border flex items-start gap-3 text-xs sm:text-sm leading-relaxed ${
              isWarning
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-teal-50 border-teal-200 text-teal-950'
            }`}
          >
            <ShieldCheck className={`w-5 h-5 shrink-0 mt-0.5 ${isWarning ? 'text-amber-600' : 'text-teal-600'}`} />
            <div dangerouslySetInnerHTML={{ __html: formatInline(text) }} />
          </div>
        );
        return;
      }

      // Check headings
      if (trimmed.startsWith('### ')) {
        elements.push(
          <h3
            key={index}
            className="text-lg sm:text-xl font-bold font-display text-slate-900 mt-8 mb-3"
            dangerouslySetInnerHTML={{ __html: formatInline(trimmed.substring(4)) }}
          />
        );
        return;
      }

      if (trimmed.startsWith('## ')) {
        elements.push(
          <h2
            key={index}
            className="text-xl sm:text-2xl font-bold font-display text-slate-900 mt-10 mb-4 pt-4 border-t border-slate-100"
            dangerouslySetInnerHTML={{ __html: formatInline(trimmed.substring(3)) }}
          />
        );
        return;
      }

      if (trimmed === '---') {
        elements.push(<hr key={index} className="my-8 border-slate-200" />);
        return;
      }

      if (trimmed.length > 0) {
        elements.push(
          <p
            key={index}
            className="text-slate-700 my-4 text-sm sm:text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }}
          />
        );
      }
    });

    flushList();
    flushTable();

    return elements;
  };

  return (
    <article className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBackToBlog}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o Blog</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShareWhatsApp}
            title="Compartilhar no WhatsApp"
            className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
          <button
            onClick={handleCopyLink}
            title="Copiar link"
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Article Header */}
      <header className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold rounded-lg uppercase tracking-wider">
            {post.category}
          </span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-teal-600" />
            {post.read_time}
          </span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(post.created_at).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-display text-slate-900 tracking-tight leading-tight">
          {post.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
          {post.excerpt}
        </p>

        {/* Author Byline */}
        <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
          <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            {post.author_name.charAt(0)}
          </div>
          <div>
            <div className="text-xs sm:text-sm font-bold text-slate-900">{post.author_name}</div>
            <div className="text-[11px] text-slate-500">{post.author_role}</div>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      <div className="relative rounded-3xl overflow-hidden shadow-md bg-slate-900 max-h-[460px]">
        <img
          src={post.cover_image}
          alt={post.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Article Body */}
      <div className="prose prose-slate max-w-none">
        {renderFormattedContent(post.content)}
      </div>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="pt-6 border-t border-slate-200 flex items-center gap-2 flex-wrap">
          <Tag className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-600">Tags relacionadas:</span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium text-slate-700 transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Author Bio Card */}
      <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
        <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold text-xl shrink-0 shadow-sm">
          {post.author_name.charAt(0)}
        </div>
        <div className="space-y-1">
          <div className="text-xs font-semibold text-teal-700 uppercase tracking-wider">Autor do Artigo</div>
          <h4 className="text-sm font-bold text-slate-900">{post.author_name}</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            {post.author_role}. Especialista dedicado à análise atuarial e descomplicada de planos de saúde no Brasil, acompanhando resoluções da ANS e direitos do consumidor.
          </p>
        </div>
      </div>

      {/* Interactive Simulator CTA Box */}
      <div className="p-6 sm:p-8 bg-slate-900 text-white rounded-3xl border border-slate-800 text-center space-y-4 shadow-xl">
        <div className="inline-flex items-center gap-1.5 text-xs text-teal-400 font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>Simulador Inteligente ANS</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
          Simule Agora Seu Plano de Saúde
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          Descubra na prática quanto custaria um plano com cobertura nos melhores hospitais para a sua idade e para a sua família.
        </p>
        <button
          onClick={onGoToSimulator}
          className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95"
        >
          Ir para o Simulador de Preços
        </button>
      </div>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-slate-200">
          <h3 className="text-lg font-bold font-display text-slate-900">
            Artigos Relacionados
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedPosts.map((rel) => (
              <div
                key={rel.id}
                onClick={() => {
                  onSelectPost(rel);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group cursor-pointer bg-white p-4 rounded-xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition-all space-y-2"
              >
                <div className="text-[10px] font-bold text-teal-700 uppercase">{rel.category}</div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2">
                  {rel.title}
                </h4>
                <div className="text-[10px] text-slate-400">{rel.read_time}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
