import React, { useState, useMemo } from 'react';
import { Lead, LeadStatus } from '../../types/database';
import { updateLeadStatus, deleteLead } from '../../services/supabase';
import { downloadLeadPdf, getLeadProtocolCode } from '../../utils/pdfGenerator';
import {
  Search,
  Download,
  Filter,
  MessageSquare,
  Eye,
  Trash2,
  Calendar,
  Building,
  User,
  Users,
  CheckCircle2,
  Clock,
  Send,
  X,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';

interface LeadsManagerProps {
  leads: Lead[];
  onRefreshLeads: () => void;
}

export const LeadsManager: React.FC<LeadsManagerProps> = ({ leads, onRefreshLeads }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [contractFilter, setContractFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Status badge helper
  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'novo':
        return (
          <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            Novo
          </span>
        );
      case 'em_atendimento':
        return (
          <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            Em Atendimento
          </span>
        );
      case 'proposta_enviada':
        return (
          <span className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
            <Send className="w-3 h-3 text-purple-600" />
            Proposta Enviada
          </span>
        );
      case 'fechado':
        return (
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Fechado
          </span>
        );
      case 'perdido':
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[11px] font-bold uppercase tracking-wider">
            Perdido
          </span>
        );
    }
  };

  // Metrics
  const metrics = useMemo(() => {
    const total = leads.length;
    const novos = leads.filter((l) => l.status === 'novo').length;
    const emAtendimento = leads.filter((l) => l.status === 'em_atendimento').length;
    const fechados = leads.filter((l) => l.status === 'fechado').length;
    const totalValue = leads.reduce((acc, l) => acc + (l.estimated_price || 0), 0);
    const avgValue = total > 0 ? totalValue / total : 0;

    return { total, novos, emAtendimento, fechados, avgValue };
  }, [leads]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        l.name.toLowerCase().includes(search) ||
        l.email.toLowerCase().includes(search) ||
        l.phone.toLowerCase().includes(search) ||
        (l.city && l.city.toLowerCase().includes(search)) ||
        (l.plan_name && l.plan_name.toLowerCase().includes(search)) ||
        (l.operator_name && l.operator_name.toLowerCase().includes(search));

      const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
      const matchesContract = contractFilter === 'all' || l.contract_type === contractFilter;

      return matchesSearch && matchesStatus && matchesContract;
    });
  }, [leads, searchTerm, statusFilter, contractFilter]);

  // Handle direct status change
  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    await updateLeadStatus(leadId, newStatus);
    onRefreshLeads();
    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  // Handle save notes in details modal
  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    setIsUpdating(true);
    await updateLeadStatus(selectedLead.id, selectedLead.status, editingNotes);
    setIsUpdating(false);
    onRefreshLeads();
    setSelectedLead((prev) => (prev ? { ...prev, notes: editingNotes } : null));
  };

  // Handle delete lead
  const handleDeleteLead = async (leadId: string) => {
    if (window.confirm('Tem certeza de que deseja remover este lead?')) {
      await deleteLead(leadId);
      onRefreshLeads();
      if (selectedLead?.id === leadId) setSelectedLead(null);
    }
  };

  // Export to CSV formatted for Brazilian Excel (semicolon separator + UTF-8 BOM)
  const handleExportCSV = () => {
    if (filteredLeads.length === 0) {
      alert('Nenhum registro para exportar.');
      return;
    }

    const headers = [
      'Data e Hora',
      'Nome Completo',
      'Telefone/WhatsApp',
      'E-mail',
      'Cidade',
      'UF',
      'Qtd Vidas',
      'Modalidade',
      'Plano Simulado',
      'Operadora',
      'Valor Estimado (R$)',
      'Acomodação',
      'Coparticipação',
      'Status',
      'Origem UTM',
      'Observações',
    ];

    const rows = filteredLeads.map((l) => [
      new Date(l.created_at).toLocaleString('pt-BR'),
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${l.email}"`,
      `"${l.city || ''}"`,
      `"${l.state_uf || ''}"`,
      l.lives_count,
      l.contract_type,
      `"${l.plan_name || ''}"`,
      `"${l.operator_name || ''}"`,
      l.estimated_price ? l.estimated_price.toFixed(2).replace('.', ',') : '0,00',
      l.accommodation,
      l.copay,
      l.status,
      `"${l.utm_source || 'direto'}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-comparesaude-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">Total de Leads</div>
          <div className="text-2xl font-bold font-display text-slate-900 mt-1">{metrics.total}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Capturados no simulador</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-blue-600">Novos (Sem contato)</div>
          <div className="text-2xl font-bold font-display text-blue-700 mt-1">{metrics.novos}</div>
          <div className="text-[11px] text-blue-500 mt-0.5">Aguardando atendimento</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-amber-600">Em Atendimento</div>
          <div className="text-2xl font-bold font-display text-amber-700 mt-1">{metrics.emAtendimento}</div>
          <div className="text-[11px] text-amber-500 mt-0.5">Negociação em andamento</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-emerald-600">Contratos Fechados</div>
          <div className="text-2xl font-bold font-display text-emerald-700 mt-1">{metrics.fechados}</div>
          <div className="text-[11px] text-emerald-500 mt-0.5">Convertidos com sucesso</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs col-span-2 lg:col-span-1">
          <div className="text-xs font-semibold text-slate-500">Ticket Médio Cotado</div>
          <div className="text-2xl font-bold font-display text-teal-700 mt-1">
            R$ {Math.round(metrics.avgValue).toLocaleString('pt-BR')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Por proposta mensal</div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, email, telefone, cidade ou plano..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Dropdowns & Export */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">Todos os Status</option>
            <option value="novo">Novo</option>
            <option value="em_atendimento">Em Atendimento</option>
            <option value="proposta_enviada">Proposta Enviada</option>
            <option value="fechado">Fechado</option>
            <option value="perdido">Perdido</option>
          </select>

          <select
            value={contractFilter}
            onChange={(e) => setContractFilter(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">Todas Modalidades</option>
            <option value="empresarial">Empresarial (MEI/PME)</option>
            <option value="individual">Individual</option>
            <option value="adesao">Adesão</option>
          </select>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Table of Leads */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="w-full max-w-full overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Data / Hora</th>
                <th className="p-4">Lead / Contato</th>
                <th className="p-4">Localização</th>
                <th className="p-4">Plano Cotado</th>
                <th className="p-4">Vidas & Estimativa</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredLeads.length > 0 ? (
                filteredLeads.map((lead) => {
                  const rawPhone = lead.phone.replace(/\D/g, '');
                  const whatsappUrl = `https://api.whatsapp.com/send?phone=55${rawPhone}&text=${encodeURIComponent(
                    `Olá ${lead.name}, sou da equipe do ComparaSaúde Brasil! Vi que você simulou o plano ${lead.plan_name || 'de saúde'} para ${lead.lives_count} vida(s). Como posso te ajudar com a tabela oficial de ${lead.state_uf}?`
                  )}`;

                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 whitespace-nowrap text-slate-500">
                        <div className="font-medium text-slate-800">
                          {new Date(lead.created_at).toLocaleDateString('pt-BR')}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(lead.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900">{lead.name}</span>
                          <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200/80 px-1.5 py-0.5 rounded">
                            {getLeadProtocolCode(lead)}
                          </span>
                        </div>
                        <div className="text-slate-500 font-mono text-[11px] mt-0.5">{lead.phone}</div>
                        <div className="text-slate-400 text-[11px] truncate max-w-[180px]">{lead.email}</div>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <div className="font-medium text-slate-800">{lead.city}</div>
                        <div className="text-slate-400 text-[11px]">UF: {lead.state_uf}</div>
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-slate-900 truncate max-w-[200px]">
                          {lead.plan_name || 'Plano não especificado'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {lead.operator_name} · <span className="uppercase">{lead.contract_type}</span>
                        </div>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <div className="font-bold text-teal-700 font-mono text-sm">
                          R$ {(lead.estimated_price || 0).toLocaleString('pt-BR')} /m
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {lead.lives_count} {lead.lives_count === 1 ? 'vida' : 'vidas'} ({lead.accommodation})
                        </div>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                          className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer shadow-2xs"
                        >
                          <option value="novo">🔵 Novo</option>
                          <option value="em_atendimento">🟡 Em Atendimento</option>
                          <option value="proposta_enviada">🟣 Proposta Enviada</option>
                          <option value="fechado">🟢 Fechado</option>
                          <option value="perdido">⚪ Perdido</option>
                        </select>
                      </td>

                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => downloadLeadPdf(lead)}
                            title="Baixar PDF da Cotação"
                            className="p-2 text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </button>

                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chamar no WhatsApp"
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>

                          <button
                            onClick={() => {
                              setSelectedLead(lead);
                              setEditingNotes(lead.notes || '');
                            }}
                            title="Ver Detalhes do Lead"
                            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            title="Excluir Lead"
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    Nenhum lead encontrado com os filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold font-display text-slate-900">
                    Ficha do Lead: {selectedLead.name}
                  </h3>
                  <span className="px-2 py-0.5 bg-teal-100 border border-teal-300 text-teal-900 font-mono font-bold text-xs rounded-md">
                    {getLeadProtocolCode(selectedLead)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span>Criado em {new Date(selectedLead.created_at).toLocaleString('pt-BR')}</span>
                  <span>·</span>
                  <span>Origem: {selectedLead.utm_source || 'Direto'}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedLead(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
              {/* Contact Data */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Contato</div>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{selectedLead.name}</div>
                  <div className="text-slate-600 font-mono mt-0.5">{selectedLead.phone}</div>
                  <div className="text-slate-600">{selectedLead.email}</div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Localidade</div>
                  <div className="font-bold text-slate-900 mt-0.5">{selectedLead.city} - {selectedLead.state_uf}</div>
                  <div className="text-slate-500 mt-1">
                    Modalidade: <strong className="text-slate-800 uppercase">{selectedLead.contract_type}</strong>
                  </div>
                </div>
              </div>

              {/* Quotation Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Configuração da Cotação
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Plano</div>
                    <div className="font-bold text-slate-900 truncate">{selectedLead.plan_name || 'N/A'}</div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Operadora</div>
                    <div className="font-bold text-slate-900 truncate">{selectedLead.operator_name || 'N/A'}</div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Acomodação</div>
                    <div className="font-bold text-slate-900 capitalize">{selectedLead.accommodation}</div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Coparticipação</div>
                    <div className="font-bold text-slate-900">
                      {selectedLead.copay === 'com_coparticipacao' ? 'Sim' : 'Não'}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-xs text-teal-800 font-semibold">Valor Estimado Mensal Total</div>
                    <div className="text-2xl font-bold font-mono text-teal-900">
                      R$ {(selectedLead.estimated_price || 0).toLocaleString('pt-BR')} / mês
                    </div>
                  </div>
                  <div className="text-right text-xs text-teal-700">
                    {selectedLead.lives_count} vidas simuladas
                  </div>
                </div>

                {selectedLead.age_brackets_summary && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase mb-1">
                      Composição das Vidas e Faixas ANS
                    </div>
                    <div className="text-xs font-mono text-slate-800">
                      {selectedLead.age_brackets_summary}
                    </div>
                  </div>
                )}
              </div>

              {/* Status and Notes */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Anotações Internas do Atendimento
                </h4>
                <textarea
                  rows={3}
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  placeholder="Escreva aqui anotações sobre o contato com o cliente (ex: agendou ligação, enviou documentos, tabela aceita)..."
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveNotes}
                    disabled={isUpdating}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white rounded-xl text-xs font-semibold shadow-xs"
                  >
                    {isUpdating ? 'Salvando...' : 'Salvar Anotações'}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={`https://api.whatsapp.com/send?phone=55${selectedLead.phone.replace(/\D/g, '')}&text=${encodeURIComponent(
                    `Olá ${selectedLead.name}, tudo bem? Sou da equipe do ComparaSaúde Brasil a respeito da sua cotação ${getLeadProtocolCode(selectedLead)}. Como posso te ajudar?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Conversar no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => downloadLeadPdf(selectedLead)}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar PDF da Cotação ({getLeadProtocolCode(selectedLead)})</span>
                </button>
              </div>

              <button
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
