import React, { useState, useRef } from 'react';
import { BlogPost, PostStatus } from '../../types/database';
import { saveBlogPost, uploadBlogCoverImage } from '../../services/supabase';
import {
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  AlertCircle,
  Eye,
  Edit3,
  Code,
  Save,
  ArrowLeft,
  Upload,
  Check,
  Search,
  Sparkles,
} from 'lucide-react';

interface AdminPostEditorProps {
  initialPost?: BlogPost | null;
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export const AdminPostEditor: React.FC<AdminPostEditorProps> = ({
  initialPost,
  onSaveSuccess,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [isSlugAuto, setIsSlugAuto] = useState(!initialPost);
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [content, setContent] = useState(initialPost?.content || '');
  const [category, setCategory] = useState(initialPost?.category || 'Regras ANS');
  const [tagsString, setTagsString] = useState(initialPost?.tags?.join(', ') || 'Planos de Saúde, ANS');
  const [coverImage, setCoverImage] = useState(
    initialPost?.cover_image ||
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80'
  );
  const [authorName, setAuthorName] = useState(initialPost?.author_name || 'Dr. Roberto Magalhães');
  const [authorRole, setAuthorRole] = useState(
    initialPost?.author_role || 'Especialista em Direito à Saúde & Regulação ANS'
  );
  const [status, setStatus] = useState<PostStatus>(initialPost?.status || 'published');
  const [metaTitle, setMetaTitle] = useState(initialPost?.meta_title || '');
  const [metaDescription, setMetaDescription] = useState(initialPost?.meta_description || '');
  const [focusKeyword, setFocusKeyword] = useState(initialPost?.focus_keyword || '');

  // UI state
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'html'>('editor');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-generate slug from title if enabled
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isSlugAuto) {
      const generated = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(generated);
    }
  };

  // Helper to insert markdown tags in textarea at cursor position
  const insertMarkdown = (prefix: string, suffix: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.substring(start, end) || defaultText;
    const replacement = `${prefix}${selected}${suffix}`;

    const newContent = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 10);
  };

  // Handle Cover Image Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const publicUrl = await uploadBlogCoverImage(file);
      setCoverImage(publicUrl);
    } catch (err) {
      alert('Erro ao fazer upload da imagem de capa.');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Save
  const handleSave = async (targetStatus?: PostStatus) => {
    if (!title.trim()) {
      alert('Por favor, informe o título do artigo.');
      return;
    }
    if (!content.trim()) {
      alert('Por favor, escreva o conteúdo do artigo.');
      return;
    }

    const postStatus = targetStatus || status;
    setIsSaving(true);

    try {
      const tags = tagsString
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await saveBlogPost({
        id: initialPost?.id,
        title: title.trim(),
        slug: slug.trim(),
        excerpt: excerpt.trim(),
        content,
        category,
        tags,
        cover_image: coverImage,
        author_name: authorName,
        author_role: authorRole,
        status: postStatus,
        meta_title: metaTitle.trim() || `${title} | ComparaSaúde Brasil`,
        meta_description: metaDescription.trim() || excerpt.trim(),
        focus_keyword: focusKeyword.trim(),
      });

      setSavedMessage(true);
      setTimeout(() => {
        onSaveSuccess();
      }, 700);
    } catch (err) {
      alert('Erro ao salvar o artigo.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
              {initialPost ? 'Editar Artigo' : 'Criar Novo Artigo'}
            </h2>
            <p className="text-xs text-slate-500">
              Editor de conteúdo com SEO integrado e visualização em tempo real
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={isSaving}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors min-h-[40px]"
          >
            Salvar como Rascunho
          </button>

          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={isSaving}
            className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors min-h-[40px]"
          >
            {savedMessage ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'Salvando...' : savedMessage ? 'Salvo com Sucesso!' : 'Publicar Artigo'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Content Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Title and Slug Card */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Título do Artigo
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ex: Como Escolher o Melhor Plano de Saúde para MEI em 2026..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm sm:text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            {/* Slug */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold uppercase text-[10px]">Slug da URL Amigável</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={isSlugAuto}
                    onChange={(e) => setIsSlugAuto(e.target.checked)}
                    className="accent-teal-600 rounded"
                  />
                  <span>Gerar automaticamente</span>
                </label>
              </div>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-600">
                <span className="text-slate-400 select-none">comparesaude.com.br/#/blog/</span>
                <input
                  type="text"
                  value={slug}
                  disabled={isSlugAuto}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1 bg-transparent border-none text-slate-900 font-bold focus:outline-none"
                />
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Resumo / Excerpt (Exibido nos cards e no início do post)
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Breve resumo conciso que convida o leitor a acessar o artigo..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Rich Content Editor */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            {/* Editor Toolbar and Tabs */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              {/* Formatting buttons */}
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  title="Título H2"
                  onClick={() => insertMarkdown('## ', '', 'Título H2')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors"
                >
                  <Heading2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Título H3"
                  onClick={() => insertMarkdown('### ', '', 'Título H3')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors"
                >
                  <Heading3 className="w-4 h-4" />
                </button>
                <div className="w-px h-5 bg-slate-300 mx-1" />
                <button
                  type="button"
                  title="Negrito"
                  onClick={() => insertMarkdown('**', '**', 'texto em negrito')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Itálico"
                  onClick={() => insertMarkdown('*', '*', 'texto em itálico')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <div className="w-px h-5 bg-slate-300 mx-1" />
                <button
                  type="button"
                  title="Lista com marcadores"
                  onClick={() => insertMarkdown('- ', '', 'Item da lista')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Lista numerada"
                  onClick={() => insertMarkdown('1. ', '', 'Primeiro passo')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <ListOrdered className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Citação em bloco"
                  onClick={() => insertMarkdown('> ', '', 'Citação em destaque')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <Quote className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Caixa de Alerta / Dica"
                  onClick={() => insertMarkdown('> 💡 **Dica Atuarial:** ', '', 'Escreva a recomendação técnica aqui')}
                  className="p-2 hover:bg-slate-200 text-teal-700 rounded-lg text-xs transition-colors font-bold flex items-center gap-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-[11px] hidden sm:inline">Dica</span>
                </button>
                <div className="w-px h-5 bg-slate-300 mx-1" />
                <button
                  type="button"
                  title="Inserir Link"
                  onClick={() => insertMarkdown('[Texto do Link](', ')', 'https://exemplo.com.br')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <LinkIcon className="w-4 h-4" />
                </button>
              </div>

              {/* View mode tabs */}
              <div className="flex items-center p-1 bg-white border border-slate-200 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('editor')}
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                    activeTab === 'editor' ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                    activeTab === 'preview' ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {/* Editor Area */}
            {activeTab === 'editor' ? (
              <textarea
                ref={textareaRef}
                rows={18}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva seu artigo aqui usando Markdown. Use ## para Títulos H2, ### para H3, - para listas, > para destaques..."
                className="w-full p-5 font-mono text-xs sm:text-sm text-slate-800 focus:outline-none resize-y leading-relaxed bg-white"
              />
            ) : (
              <div className="p-6 bg-white min-h-[400px] overflow-y-auto max-h-[600px] prose prose-slate max-w-none text-xs sm:text-sm">
                <div className="text-slate-400 text-xs italic mb-4">
                  --- Pré-visualização do conteúdo renderizado ---
                </div>
                {content.split('\n').map((line, idx) => {
                  const trimmed = line.trim();
                  if (trimmed.startsWith('## ')) {
                    return <h2 key={idx} className="text-lg font-bold text-slate-900 mt-4 mb-2">{trimmed.substring(3)}</h2>;
                  }
                  if (trimmed.startsWith('### ')) {
                    return <h3 key={idx} className="text-base font-bold text-slate-900 mt-3 mb-1">{trimmed.substring(4)}</h3>;
                  }
                  if (trimmed.startsWith('> ')) {
                    return (
                      <div key={idx} className="p-3 my-2 bg-teal-50 border-l-4 border-teal-600 text-teal-900 rounded-r">
                        {trimmed.substring(2)}
                      </div>
                    );
                  }
                  if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
                    return <li key={idx} className="ml-4 text-slate-700 list-disc">{trimmed.substring(2)}</li>;
                  }
                  if (trimmed.length > 0) {
                    return <p key={idx} className="my-2 text-slate-700 leading-relaxed">{trimmed}</p>;
                  }
                  return null;
                })}
              </div>
            )}
          </div>

          {/* SEO & SERP Preview Card (Yoast / RankMath Style) */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
              <Search className="w-4 h-4 text-teal-600" />
              <span>Otimização para Mecanismos de Busca (SEO Google)</span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Meta Title (Título na Aba do Navegador & Google)</span>
                  <span className={`${metaTitle.length > 60 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                    {metaTitle.length} / 60 caracteres ideais
                  </span>
                </div>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder={`${title ? title + ' | ComparaSaúde Brasil' : 'Título SEO com palavra-chave...'}`}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Meta Description (Descrição nos resultados de busca)</span>
                  <span className={`${metaDescription.length > 160 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                    {metaDescription.length} / 160 caracteres ideais
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Descrição atrativa que resume o artigo e estimula o clique do usuário no Google..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1">Palavra-chave Foco</label>
                <input
                  type="text"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="Ex: portabilidade de carências ANS, plano MEI"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* SERP Google Snippet Preview */}
              <div className="pt-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Prévia no Resultado de Busca do Google
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[11px] text-slate-500 truncate">
                    https://comparesaudebrasil.com.br › blog › {slug || 'exemplo-slug'}
                  </div>
                  <div className="text-sm font-semibold text-blue-700 hover:underline cursor-pointer truncate">
                    {metaTitle || (title ? `${title} | ComparaSaúde Brasil` : 'Título do Artigo no Google')}
                  </div>
                  <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {metaDescription || excerpt || 'Descrição do artigo nos resultados de pesquisa do Google...'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Settings Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Publication Status Card */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Status & Publicação
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 block mb-1">Status do Post</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PostStatus)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="published">🟢 Publicado Imediatamente</option>
                  <option value="draft">⚪ Rascunho Interno</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1">Categoria Principal</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="Regras ANS">Regras ANS</option>
                  <option value="Planos Empresariais">Planos Empresariais</option>
                  <option value="Dicas & Economia">Dicas & Economia</option>
                  <option value="Carências & Portabilidade">Carências & Portabilidade</option>
                  <option value="Direitos do Consumidor">Direitos do Consumidor</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1">Tags (separadas por vírgula)</label>
                <input
                  type="text"
                  value={tagsString}
                  onChange={(e) => setTagsString(e.target.value)}
                  placeholder="MEI, Carências, IRPF, ANS"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Cover Image Card */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Imagem de Capa
            </h3>

            {/* Image Preview */}
            <div className="relative rounded-xl overflow-hidden bg-slate-100 h-36 border border-slate-200">
              <img
                src={coverImage}
                alt="Prévia de capa"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as any).src =
                    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80';
                }}
              />
            </div>

            {/* Upload or URL */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Enviando...' : 'Fazer Upload'}</span>
                </button>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Ou cole a URL direta da imagem:</label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Author Card */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Autor do Artigo
            </h3>

            <div className="space-y-2.5">
              <div>
                <label className="text-xs text-slate-500 block mb-1">Nome do Autor</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1">Cargo / Especialidade</label>
                <input
                  type="text"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
