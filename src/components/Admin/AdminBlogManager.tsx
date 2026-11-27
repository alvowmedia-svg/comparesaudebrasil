import React, { useState } from 'react';
import { BlogPost } from '../../types/database';
import { deleteBlogPost } from '../../services/supabase';
import { AdminPostEditor } from './AdminPostEditor';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  Tag,
} from 'lucide-react';

interface AdminBlogManagerProps {
  posts: BlogPost[];
  onRefreshPosts: () => void;
  onPreviewPublicPost: (post: BlogPost) => void;
}

export const AdminBlogManager: React.FC<AdminBlogManagerProps> = ({
  posts,
  onRefreshPosts,
  onPreviewPublicPost,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const handleCreateNew = () => {
    setEditingPost(null);
    setIsEditing(true);
  };

  const handleEdit = (post: BlogPost) => {
    setEditingPost(post);
    setIsEditing(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Tem certeza de que deseja remover o artigo "${title}"?`)) {
      await deleteBlogPost(id);
      onRefreshPosts();
    }
  };

  const filteredPosts = posts.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.author_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isEditing) {
    return (
      <AdminPostEditor
        initialPost={editingPost}
        onSaveSuccess={() => {
          setIsEditing(false);
          setEditingPost(null);
          onRefreshPosts();
        }}
        onCancel={() => {
          setIsEditing(false);
          setEditingPost(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar artigos por título, categoria ou autor..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Status filter & New Button */}
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">Todos os Status ({posts.length})</option>
            <option value="published">Publicados ({posts.filter((p) => p.status === 'published').length})</option>
            <option value="draft">Rascunhos ({posts.filter((p) => p.status === 'draft').length})</option>
          </select>

          <button
            onClick={handleCreateNew}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Artigo</span>
          </button>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="w-full max-w-full overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Artigo / Título</th>
                <th className="p-4">Categoria</th>
                <th className="p-4">Autor</th>
                <th className="p-4">Status</th>
                <th className="p-4">Data Publicação</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 max-w-md">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.cover_image}
                          alt=""
                          className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate hover:text-teal-700 transition-colors cursor-pointer" onClick={() => handleEdit(post)}>
                            {post.title}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono truncate">
                            /{post.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md font-semibold text-[11px]">
                        {post.category}
                      </span>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{post.author_name}</div>
                      <div className="text-[10px] text-slate-400">{post.read_time}</div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {post.status === 'published' ? (
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Publicado
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[11px] font-bold uppercase tracking-wider">
                          Rascunho
                        </span>
                      )}
                    </td>

                    <td className="p-4 whitespace-nowrap text-slate-500">
                      <div>{new Date(post.created_at).toLocaleDateString('pt-BR')}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(post.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onPreviewPublicPost(post)}
                          title="Visualizar Artigo no Site"
                          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleEdit(post)}
                          title="Editar Artigo"
                          className="p-2 text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(post.id, post.title)}
                          title="Excluir Artigo"
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    Nenhum artigo encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
