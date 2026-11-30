import React, { useState, useRef, useEffect } from 'react';
import { BlogPost, PostStatus } from '../../types/database';
import {
  saveBlogPost,
  uploadBlogCoverImage,
  getRecoveryDraft,
  clearRecoveryDraft,
  getLocalDraft,
  clearLocalDraft,
  saveLocalDraft,
  normalizeSlug,
  RecoveryDraft,
} from '../../services/supabase';
import { htmlToMarkdown, smartFormatPlainText, formatInlineMarkdown } from '../../utils/markdownUtils';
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
  Columns,
  Table as TableIcon,
  AlertTriangle,
  Wand2,
  RotateCcw,
  CheckCircle2,
  Copy,
  ChevronDown,
  ChevronUp,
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
  const [viewMode, setViewMode] = useState<'editor' | 'split' | 'preview'>('split');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);
  const [formatToastMessage, setFormatToastMessage] = useState('');
  const [showFormatToast, setShowFormatToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Recovery Draft & Detailed Diagnostics Feedback
  const [recoveryDraft, setRecoveryDraft] = useState<RecoveryDraft | null>(null);
  const [showDiagnosticsDetails, setShowDiagnosticsDetails] = useState(true);
  const [copiedError, setCopiedError] = useState(false);
  const [feedbackAlert, setFeedbackAlert] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
    details?: string;
    hint?: string;
    code?: string;
    status?: number;
    fieldsOmitted?: string[];
    timestamp?: string;
  } | null>(null);

  // Check for auto-saved recovery snapshot on mount (for new post or more recent edit of existing post)
  useEffect(() => {
    const draft = getLocalDraft(initialPost?.id || initialPost?.slug);
    if (draft && draft.post && draft.post.title) {
      if (initialPost) {
        const initialTime = new Date(initialPost.updated_at || initialPost.created_at || 0).getTime();
        const draftTime = new Date(draft.timestamp).getTime();
        const contentDiffers =
          draft.post.content !== initialPost.content ||
          draft.post.title !== initialPost.title ||
          draft.post.excerpt !== initialPost.excerpt;
        if (draftTime > initialTime || contentDiffers) {
          setRecoveryDraft(draft);
        }
      } else {
        setRecoveryDraft(draft);
      }
    }
  }, [initialPost]);

  const handleRestoreRecoveryDraft = () => {
    if (!recoveryDraft?.post) return;
    const p = recoveryDraft.post;
    setTitle(p.title || '');
    setSlug(p.slug || '');
    setIsSlugAuto(false);
    setExcerpt(p.excerpt || '');
    setContent(p.content || '');
    if (p.category) setCategory(p.category);
    if (p.tags && p.tags.length > 0) setTagsString(p.tags.join(', '));
    if (p.cover_image) setCoverImage(p.cover_image);
    if (p.author_name) setAuthorName(p.author_name);
    if (p.author_role) setAuthorRole(p.author_role);
    setStatus('draft');
    if (p.meta_title) setMetaTitle(p.meta_title);
    if (p.meta_description) setMetaDescription(p.meta_description);
    if (p.focus_keyword) setFocusKeyword(p.focus_keyword);

    setRecoveryDraft(null);
    setFeedbackAlert({
      type: 'success',
      message: 'Rascunho recuperado com sucesso para o editor! Você pode continuar editando e salvar no banco de dados quando desejar.',
      timestamp: new Date().toLocaleTimeString('pt-BR'),
    });
  };

  const handleDiscardRecoveryDraft = () => {
    clearLocalDraft(initialPost?.id || initialPost?.slug);
    setRecoveryDraft(null);
  };

  const handleCopyErrorDetails = () => {
    if (!feedbackAlert) return;
    const payload = {
      status: feedbackAlert.status,
      code: feedbackAlert.code,
      message: feedbackAlert.message,
      details: feedbackAlert.details,
      hint: feedbackAlert.hint,
      fieldsOmitted: feedbackAlert.fieldsOmitted,
      timestamp: feedbackAlert.timestamp,
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedError(true);
    setTimeout(() => setCopiedError(false), 2500);
  };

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

  // Intelligent onPaste interceptor
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const htmlData = e.clipboardData.getData('text/html');
    const plainText = e.clipboardData.getData('text/plain');

    let formatted = '';

    // If HTML data exists and contains rich markup
    if (
      htmlData &&
      (htmlData.includes('<p') ||
        htmlData.includes('<h') ||
        htmlData.includes('<ul') ||
        htmlData.includes('<ol') ||
        htmlData.includes('<li') ||
        htmlData.includes('<strong') ||
        htmlData.includes('<b') ||
        htmlData.includes('<blockquote'))
    ) {
      formatted = htmlToMarkdown(htmlData);
    } else if (plainText) {
      formatted = smartFormatPlainText(plainText);
    }

    if (formatted) {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const currentVal = textarea.value;
        const nextVal = currentVal.substring(0, start) + formatted + currentVal.substring(end);
        setContent(nextVal);

        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + formatted.length, start + formatted.length);
        }, 10);
      } else {
        setContent(formatted);
      }
      setFormatToastMessage('Conteúdo colado e formatado automaticamente em Markdown!');
      setShowFormatToast(true);
      setTimeout(() => setShowFormatToast(false), 3000);
    }
  };

  // 1-Click Auto Formatter
  const handleAutoFormat = () => {
    if (!content.trim()) {
      alert('Por favor, cole ou digite o texto do artigo no editor antes de formatar.');
      return;
    }
    const formatted = smartFormatPlainText(content);
    setContent(formatted);
    setFormatToastMessage('Texto formatado com sucesso! Títulos, tópicos e alertas organizados.');
    setShowFormatToast(true);
    setTimeout(() => setShowFormatToast(false), 3000);
  };

  // Render preview content matching public blog reader
  const renderPreviewContent = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let listBuffer: string[] = [];
    let listType: 'ul' | 'ol' = 'ul';
    let inTable = false;
    let tableBuffer: string[] = [];

    const flushList = () => {
      if (listBuffer.length > 0) {
        if (listType === 'ol') {
          elements.push(
            <ol
              key={`ol-${elements.length}`}
              className="list-decimal pl-6 space-y-2 text-slate-700 my-4 text-xs sm:text-sm leading-relaxed marker:font-bold marker:text-teal-700"
            >
              {listBuffer.map((item, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
              ))}
            </ol>
          );
        } else {
          elements.push(
            <ul
              key={`ul-${elements.length}`}
              className="list-disc pl-6 space-y-2 text-slate-700 my-4 text-xs sm:text-sm leading-relaxed marker:text-teal-600"
            >
              {listBuffer.map((item, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
              ))}
            </ul>
          );
        }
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
          const dataRows = rows.slice(2);
          elements.push(
            <div key={`table-${elements.length}`} className="w-full max-w-full overflow-x-auto my-4 border border-slate-200 rounded-xl shadow-xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-200">
                  <tr>
                    {header.map((cell, idx) => (
                      <th key={idx} className="p-2.5 sm:p-3 font-semibold">{cell}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {dataRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-teal-50/40 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-2.5 sm:p-3 text-slate-700" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cell) }} />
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

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      // Table
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flushList();
        inTable = true;
        tableBuffer.push(trimmed);
        return;
      } else if (inTable) {
        flushTable();
      }

      // List Unordered
      if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
        if (listType !== 'ul' && listBuffer.length > 0) {
          flushList();
        }
        listType = 'ul';
        listBuffer.push(trimmed.replace(/^[-•*]\s*/, ''));
        return;
      }
      // List Ordered
      else if (trimmed.match(/^\d+[.)]\s+/)) {
        if (listType !== 'ol' && listBuffer.length > 0) {
          flushList();
        }
        listType = 'ol';
        listBuffer.push(trimmed.replace(/^\d+[.)]\s+/, ''));
        return;
      } else {
        flushList();
      }

      // Callout box
      if (
        trimmed.startsWith('> ') ||
        trimmed.startsWith('> 💡') ||
        trimmed.startsWith('> ⚠️') ||
        trimmed.startsWith('💡 ') ||
        trimmed.startsWith('⚠️ ')
      ) {
        const isWarning =
          trimmed.includes('⚠️') ||
          trimmed.toLowerCase().includes('atenção') ||
          trimmed.toLowerCase().includes('importante') ||
          trimmed.toLowerCase().includes('cuidado') ||
          trimmed.toLowerCase().includes('alerta');

        const isTip =
          trimmed.includes('💡') ||
          trimmed.toLowerCase().includes('dica') ||
          trimmed.toLowerCase().includes('observação') ||
          trimmed.toLowerCase().includes('nota') ||
          trimmed.toLowerCase().includes('recomendação');

        const cleanText = trimmed
          .replace(/^>\s*/, '')
          .replace(/^(💡|⚠️)\s*/, '');

        if (isWarning) {
          elements.push(
            <div
              key={index}
              className="my-3.5 p-3.5 sm:p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 flex items-start gap-2.5 shadow-xs text-xs sm:text-sm"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }} />
            </div>
          );
          return;
        }

        if (isTip) {
          elements.push(
            <div
              key={index}
              className="my-3.5 p-3.5 sm:p-4 rounded-xl bg-teal-50/90 border border-teal-200 text-teal-950 flex items-start gap-2.5 shadow-xs text-xs sm:text-sm"
            >
              <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }} />
            </div>
          );
          return;
        }

        elements.push(
          <blockquote
            key={index}
            className="my-3.5 pl-4 py-2 border-l-4 border-teal-500 bg-slate-50/80 rounded-r-xl italic text-slate-700 text-xs sm:text-sm leading-relaxed"
          >
            <div dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }} />
          </blockquote>
        );
        return;
      }

      // H3
      if (trimmed.startsWith('### ')) {
        elements.push(
          <h3
            key={index}
            className="text-sm sm:text-base font-bold font-display text-slate-900 mt-5 mb-2 leading-snug"
            dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(trimmed.substring(4)) }}
          />
        );
        return;
      }

      // H2
      if (trimmed.startsWith('## ')) {
        elements.push(
          <h2
            key={index}
            className="text-base sm:text-lg font-extrabold font-display text-slate-900 mt-6 mb-2.5 pt-4 border-t border-slate-200 tracking-tight leading-snug flex items-center gap-2"
          >
            <span className="w-1.5 h-4.5 bg-teal-600 rounded-full inline-block shrink-0" />
            <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(trimmed.substring(3)) }} />
          </h2>
        );
        return;
      }

      // Divider
      if (trimmed === '---') {
        elements.push(<hr key={index} className="my-5 border-slate-200" />);
        return;
      }

      // Paragraph
      if (trimmed.length > 0) {
        elements.push(
          <p
            key={index}
            className="text-slate-700 my-2.5 text-xs sm:text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(trimmed) }}
          />
        );
      }
    });

    flushList();
    flushTable();

    return elements;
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
    setFeedbackAlert(null);

    if (!title.trim()) {
      setFeedbackAlert({
        type: 'error',
        message: 'Por favor, informe o título do artigo antes de salvar.',
      });
      return;
    }
    if (!content.trim()) {
      setFeedbackAlert({
        type: 'error',
        message: 'Por favor, escreva ou cole o conteúdo do artigo antes de salvar.',
      });
      return;
    }

    const postStatus = targetStatus || status;
    setIsSaving(true);

    try {
      const tags = tagsString
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const result = await saveBlogPost({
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

      if (result.persistedInDatabase && !result.savedAsDraftFallback && !result.slugAdjusted) {
        setSavedMessage(true);
        setFeedbackAlert({
          type: 'success',
          message:
            postStatus === 'published'
              ? 'Artigo publicado com sucesso no banco de dados!'
              : 'Rascunho salvo com sucesso no banco de dados!',
          timestamp: new Date().toLocaleTimeString('pt-BR'),
        });
        clearLocalDraft(initialPost?.id);
        clearLocalDraft(initialPost?.slug);
        clearLocalDraft(result.post.id);
        clearLocalDraft(result.post.slug);
        setTimeout(() => {
          onSaveSuccess();
        }, 800);
      } else if (result.savedAsDraftFallback) {
        // Fallback occurred: post was saved as draft in database
        setStatus('draft');
        if (result.slugAdjusted && result.post.slug) {
          setSlug(result.post.slug);
        }
        setFeedbackAlert({
          type: 'warning',
          message: result.noticeMessage || 'Artigo salvo como rascunho com sucesso para sua revisão.',
          details: result.error?.details,
          hint: result.error?.hint,
          code: result.error?.code,
          status: result.error?.status,
          fieldsOmitted: result.fieldsOmittedFromDb,
          timestamp: new Date().toLocaleTimeString('pt-BR'),
        });
      } else if (result.savedLocallyOnly) {
        // Saved safely in local storage
        setStatus('draft');
        setFeedbackAlert({
          type: 'warning',
          message: result.noticeMessage || 'Artigo salvo em segurança como rascunho local neste navegador.',
          details: result.error?.details,
          hint: result.error?.hint,
          code: result.error?.code,
          status: result.error?.status,
          timestamp: new Date().toLocaleTimeString('pt-BR'),
        });
      }
    } catch (err: any) {
      console.error('Erro inesperado no salvamento:', err);
      // Ensure zero data loss by generating local emergency draft
      const emergencyPost: BlogPost = {
        id: initialPost?.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'temp-id'),
        title: title.trim(),
        slug: slug.trim() || normalizeSlug(title),
        excerpt: excerpt.trim(),
        content,
        category,
        tags: tagsString.split(',').map((t) => t.trim()).filter(Boolean),
        cover_image: coverImage,
        author_name: authorName,
        author_role: authorRole,
        read_time: `${Math.max(3, Math.ceil(content.split(' ').length / 200))} min de leitura`,
        status: 'draft',
        meta_title: metaTitle,
        meta_description: metaDescription,
        focus_keyword: focusKeyword,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      saveLocalDraft(emergencyPost, err?.message || 'Falha inesperada', { message: err?.message || String(err) });
      setStatus('draft');
      setFeedbackAlert({
        type: 'error',
        message: `Erro retornado pelo Supabase: ${err?.message || 'Falha na comunicação'}. O texto continua na tela e foi salvo em rascunho para você não perder nada.`,
        details: err?.message || String(err),
        timestamp: new Date().toLocaleTimeString('pt-BR'),
      });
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

      {/* Recovery Draft Alert Banner (if snapshot exists) */}
      {recoveryDraft && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 text-amber-800 rounded-xl shrink-0 mt-0.5">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                  <span>Rascunho recuperado disponível</span>
                  <span className="text-[11px] font-normal px-2 py-0.5 bg-amber-200/80 text-amber-900 rounded-full font-mono">
                    {new Date(recoveryDraft.timestamp).toLocaleString('pt-BR')}
                  </span>
                </h4>
                <p className="text-xs text-amber-900/90 mt-1">
                  Encontramos um rascunho anterior de <strong>"{recoveryDraft.post.title || 'Artigo sem título'}"</strong> salvo localmente para proteção contra perda de dados.
                </p>
                {recoveryDraft.reason && (
                  <p className="text-[11px] text-amber-800 font-mono mt-1 bg-amber-100/60 p-1.5 rounded-lg">
                    Motivo da salvaguarda: {recoveryDraft.reason}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleRestoreRecoveryDraft}
                className="flex-1 sm:flex-initial px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Rascunho</span>
              </button>
              <button
                type="button"
                onClick={handleDiscardRecoveryDraft}
                className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl text-xs font-semibold transition-colors"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diagnostics / Feedback Alert Banner */}
      {feedbackAlert && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border shadow-xs transition-all ${
            feedbackAlert.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : feedbackAlert.type === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                feedbackAlert.type === 'success'
                  ? 'bg-emerald-100 text-emerald-700'
                  : feedbackAlert.type === 'warning'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              {feedbackAlert.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : feedbackAlert.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-bold">
                    {feedbackAlert.type === 'success'
                      ? 'Operação Concluída com Sucesso'
                      : feedbackAlert.type === 'warning'
                      ? 'Aviso Importante — Conteúdo Protegido como Rascunho'
                      : 'Atenção ao Salvar Artigo'}
                  </h4>
                  {feedbackAlert.type !== 'success' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Texto 100% preservado na tela
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {(feedbackAlert.code || feedbackAlert.status || feedbackAlert.details || feedbackAlert.hint) && (
                    <>
                      <button
                        type="button"
                        onClick={handleCopyErrorDetails}
                        className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                        title="Copiar diagnóstico técnico retornado pelo Supabase"
                      >
                        {copiedError ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span>{copiedError ? 'Copiado!' : 'Copiar Diagnóstico'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowDiagnosticsDetails((prev) => !prev)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <span>{showDiagnosticsDetails ? 'Ocultar' : 'Detalhes'}</span>
                        {showDiagnosticsDetails ? (
                          <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                        )}
                      </button>
                    </>
                  )}
                  {feedbackAlert.timestamp && (
                    <span className="text-[11px] text-slate-500 font-mono">
                      {feedbackAlert.timestamp}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed font-medium">
                {feedbackAlert.message}
              </p>

              {/* Technical Diagnostics Box */}
              {showDiagnosticsDetails &&
                (feedbackAlert.code || feedbackAlert.status || feedbackAlert.details || feedbackAlert.hint) && (
                  <div className="mt-2.5 p-3.5 bg-white/95 rounded-xl border border-amber-200/90 text-xs font-mono text-slate-800 space-y-1.5 shadow-2xs">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-slate-600 mb-1 flex items-center justify-between">
                      <span>Diagnóstico Técnico retornado pelo Supabase / PostgreSQL:</span>
                      <span className="text-[10px] text-slate-400 font-normal">JSON / Log oficial</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                      {feedbackAlert.status && (
                        <div>
                          <span className="text-slate-500">Status HTTP:</span>{' '}
                          <span className="font-bold text-rose-700">{feedbackAlert.status}</span>
                        </div>
                      )}
                      {feedbackAlert.code && (
                        <div>
                          <span className="text-slate-500">Código de Erro:</span>{' '}
                          <span className="font-bold text-slate-900">{feedbackAlert.code}</span>
                        </div>
                      )}
                    </div>

                    {feedbackAlert.details && (
                      <div className="text-[11px] pt-1 border-t border-slate-100">
                        <span className="text-slate-500">Detalhes:</span>{' '}
                        <span className="text-slate-800">{feedbackAlert.details}</span>
                      </div>
                    )}

                    {feedbackAlert.hint && (
                      <div className="text-[11px]">
                        <span className="text-slate-500">Dica:</span>{' '}
                        <span className="text-slate-800">{feedbackAlert.hint}</span>
                      </div>
                    )}

                    {feedbackAlert.fieldsOmitted && feedbackAlert.fieldsOmitted.length > 0 && (
                      <div className="text-[11px] text-amber-800 pt-1 border-t border-amber-100">
                        Campos secundários omitidos no salvamento inicial:{' '}
                        <span className="font-bold">{feedbackAlert.fieldsOmitted.join(', ')}</span>
                      </div>
                    )}
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Content Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Title and Slug Card */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Título do Artigo
                </label>
                <span className="text-[11px] text-slate-400 font-mono">{title.length}/290</span>
              </div>
              <input
                type="text"
                value={title}
                maxLength={290}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ex: Como Escolher o Melhor Plano de Saúde para MEI em 2026..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm sm:text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            {/* Slug */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold uppercase text-[10px]">Slug da URL Amigável</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const clean = normalizeSlug(slug || title);
                      setSlug(clean);
                      setIsSlugAuto(false);
                    }}
                    className="text-[11px] text-teal-700 hover:text-teal-900 font-semibold underline"
                  >
                    Normalizar Slug
                  </button>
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
              </div>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-600">
                <span className="text-slate-400 select-none">comparesaude.com.br/#/blog/</span>
                <input
                  type="text"
                  value={slug}
                  disabled={isSlugAuto}
                  maxLength={280}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1 bg-transparent border-none text-slate-900 font-bold focus:outline-none"
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                <span>Apenas letras minúsculas, números e hífens. Sem acentos ou espaços.</span>
                <span>{slug.length}/280</span>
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
            {/* Feedback Toast */}
            {showFormatToast && (
              <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center justify-between gap-2 transition-all">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{formatToastMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFormatToast(false)}
                  className="text-emerald-700 hover:text-emerald-900 text-[11px] font-bold"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Editor Toolbar and Tabs */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
              {/* Formatting buttons */}
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  title="Título H2"
                  onClick={() => insertMarkdown('## ', '', 'Título da Seção')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Heading2 className="w-4 h-4" />
                  <span className="text-[10px] hidden sm:inline">H2</span>
                </button>
                <button
                  type="button"
                  title="Subtítulo H3"
                  onClick={() => insertMarkdown('### ', '', 'Subtítulo do Tópico')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Heading3 className="w-4 h-4" />
                  <span className="text-[10px] hidden sm:inline">H3</span>
                </button>
                <div className="w-px h-5 bg-slate-300 mx-1" />
                <button
                  type="button"
                  title="Negrito (**texto**)"
                  onClick={() => insertMarkdown('**', '**', 'texto em negrito')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors font-bold"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Itálico (*texto*)"
                  onClick={() => insertMarkdown('*', '*', 'texto em itálico')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <div className="w-px h-5 bg-slate-300 mx-1" />
                <button
                  type="button"
                  title="Lista com marcadores (- item)"
                  onClick={() => insertMarkdown('- ', '', 'Item da lista')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Lista numerada (1. item)"
                  onClick={() => insertMarkdown('1. ', '', 'Primeiro passo')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <ListOrdered className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Citação em bloco (> citação)"
                  onClick={() => insertMarkdown('> ', '', 'Citação de destaque')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <Quote className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Caixa de Dica / Recomendação"
                  onClick={() => insertMarkdown('> 💡 **Dica Atuarial:** ', '', 'Escreva a recomendação técnica aqui')}
                  className="p-1.5 px-2 hover:bg-teal-100 text-teal-800 bg-teal-50 rounded-lg text-xs transition-colors font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span className="text-[11px] hidden sm:inline">Dica</span>
                </button>
                <button
                  type="button"
                  title="Caixa de Alerta / Atenção"
                  onClick={() => insertMarkdown('> ⚠️ **Atenção:** ', '', 'Informação importante sobre carências ou regras')}
                  className="p-1.5 px-2 hover:bg-amber-100 text-amber-900 bg-amber-50 rounded-lg text-xs transition-colors font-semibold flex items-center gap-1"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-[11px] hidden sm:inline">Alerta</span>
                </button>
                <button
                  type="button"
                  title="Inserir Tabela"
                  onClick={() =>
                    insertMarkdown(
                      '| Operadora | Plano | Faixa Etária | Mensalidade |\n|---|---|---|---|\n| Amil | Amil Fácil S80 | 34-38 anos | R$ 399,00 |\n| SulAmérica | Direto Rio | 34-38 anos | R$ 420,00 |\n'
                    )
                  }
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <TableIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Inserir Link"
                  onClick={() => insertMarkdown('[Texto do Link](', ')', 'https://comparesaude.com.br')}
                  className="p-2 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
                >
                  <LinkIcon className="w-4 h-4" />
                </button>

                <div className="w-px h-5 bg-slate-300 mx-1 hidden sm:block" />

                {/* Auto Format 1-Click Button */}
                <button
                  type="button"
                  onClick={handleAutoFormat}
                  className="p-1.5 px-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all active:scale-95"
                  title="Organiza títulos, negritos, tópicos e caixas de alerta com 1 clique"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Formatar Automaticamente</span>
                </button>
              </div>

              {/* View mode switcher tabs */}
              <div className="flex items-center p-1 bg-white border border-slate-200 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setViewMode('editor')}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                    viewMode === 'editor' ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Apenas Editor"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Editor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                    viewMode === 'split' ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Editor e Preview Lado a Lado"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lado a Lado</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                    viewMode === 'preview' ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Visualização Final"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Preview</span>
                </button>
              </div>
            </div>

            {/* Editor Workspace (Editor / Split / Preview) */}
            {viewMode === 'split' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 min-h-[500px]">
                {/* Left: Textarea with onPaste */}
                <div className="flex flex-col">
                  <div className="px-4 py-2 bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                    <span>Markdown (Editor com Colagem Inteligente)</span>
                    <span className="text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                      Ctrl+V / ⌘+V formatam na hora
                    </span>
                  </div>
                  <textarea
                    ref={textareaRef}
                    rows={20}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onPaste={handlePaste}
                    placeholder="Cole seu artigo aqui (Word, Docs, Web ou Texto Puro). Ele será formatado automaticamente com títulos, subtítulos, tópicos e caixas de destaque..."
                    className="w-full flex-1 p-5 font-mono text-xs sm:text-sm text-slate-800 focus:outline-none resize-none leading-relaxed bg-white"
                  />
                </div>

                {/* Right: Live Editorial Preview */}
                <div className="flex flex-col bg-slate-50/40">
                  <div className="px-4 py-2 bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                    <span>Prévia em Tempo Real (Fiel ao Blog Público)</span>
                  </div>
                  <div className="p-6 overflow-y-auto max-h-[600px] flex-1">
                    {content.trim() ? (
                      renderPreviewContent(content)
                    ) : (
                      <div className="text-center py-16 text-slate-400 text-xs italic">
                        O texto que você digitar ou colar aparecerá formatado aqui em tempo real.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : viewMode === 'editor' ? (
              <div className="flex flex-col">
                <div className="px-4 py-2 bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                  <span>Markdown (Editor com Colagem Inteligente)</span>
                  <span className="text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                    Ctrl+V / ⌘+V formatam na hora
                  </span>
                </div>
                <textarea
                  ref={textareaRef}
                  rows={20}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onPaste={handlePaste}
                  placeholder="Cole seu artigo aqui (Word, Docs, Web ou Texto Puro). Ele será formatado automaticamente com títulos, subtítulos, tópicos e caixas de destaque..."
                  className="w-full p-5 font-mono text-xs sm:text-sm text-slate-800 focus:outline-none resize-y leading-relaxed bg-white min-h-[460px]"
                />
              </div>
            ) : (
              /* Full Preview */
              <div className="p-8 bg-white min-h-[460px] max-h-[700px] overflow-y-auto">
                <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span>Visualização Completa do Artigo</span>
                  <span className="text-teal-700 font-bold">{content.split(/\s+/).filter(Boolean).length} palavras</span>
                </div>
                {content.trim() ? (
                  renderPreviewContent(content)
                ) : (
                  <div className="text-center py-16 text-slate-400 text-xs italic">
                    Nenhum conteúdo inserido ainda.
                  </div>
                )}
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
                  maxLength={250}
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
                  maxLength={295}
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
                  maxLength={145}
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
                  maxLength={145}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1">Cargo / Especialidade</label>
                <input
                  type="text"
                  value={authorRole}
                  maxLength={145}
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
