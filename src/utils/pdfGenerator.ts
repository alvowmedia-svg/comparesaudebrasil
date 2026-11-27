import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Lead } from '../types/database';

export interface QuotePdfBeneficiary {
  name: string;
  relationship: string;
  age: number;
  ageBracket?: string;
  calculatedPrice?: number;
}

export interface QuotePdfPlanOption {
  operatorName: string;
  planName: string;
  accommodation: string;
  copay: string;
  totalMonthlyPrice: number;
}

export interface QuotePdfData {
  protocolCode: string;
  date: Date | string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  contractType: string;
  cnpj?: string;
  priority?: string;
  beneficiaries: QuotePdfBeneficiary[];
  plans: QuotePdfPlanOption[];
}

/**
 * Helper to extract or generate protocol code from a lead
 */
export function getLeadProtocolCode(lead: Lead): string {
  if (lead.notes) {
    const match = lead.notes.match(/#CSB-\d{4,6}/i);
    if (match) return match[0].toUpperCase();
  }
  const hash = lead.id.replace(/\D/g, '').slice(-4) || '1001';
  return `#CSB-${hash.padStart(4, '0')}`;
}

/**
 * Generate and download a professional branded PDF for a health plan quote
 */
export function downloadQuotePdf(data: QuotePdfData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Primary colors
  const primaryColor = [13, 148, 136]; // #0d9488 (Teal 600)
  const darkColor = [15, 23, 42]; // #0f172a (Slate 900)
  const mutedColor = [100, 116, 139]; // #64748b (Slate 500)
  const lightBg = [240, 253, 250]; // #f0fdfa (Teal 50)

  // 1. Top Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('COMPARA SAÚDE BRASIL', 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225); // Slate 300
  doc.text('Comparador & Cotador Inteligente de Planos de Saúde no Brasil', 14, 20);

  // Protocol Badge Box (Right side)
  doc.setFillColor(13, 148, 136); // Teal 600
  doc.roundedRect(pageWidth - 68, 6, 54, 16, 2, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('ID DA COTAÇÃO', pageWidth - 65, 11);

  doc.setFontSize(11);
  doc.text(data.protocolCode, pageWidth - 65, 18);

  let currentY = 36;

  // Header meta bar
  const formattedDate =
    typeof data.date === 'string'
      ? data.date
      : data.date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
  doc.text('ESTUDO COMPARATIVO DE PLANOS DE SAÚDE', 14, currentY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
  doc.text(`Emissão: ${formattedDate} • Praça: ${data.city} - ${data.state}`, 14, currentY + 5);

  currentY += 12;

  // 2. Section: Dados do Solicitante
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.setDrawColor(204, 251, 241); // Teal 200
  doc.roundedRect(14, currentY, pageWidth - 28, 28, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(13, 148, 136);
  doc.text('1. DADOS DA SOLICITAÇÃO', 18, currentY + 6);

  doc.setFontSize(8);
  doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);

  // Row 1
  doc.setFont('helvetica', 'bold');
  doc.text('Solicitante:', 18, currentY + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(data.name, 38, currentY + 12);

  doc.setFont('helvetica', 'bold');
  doc.text('WhatsApp:', 100, currentY + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(data.phone, 120, currentY + 12);

  // Row 2
  doc.setFont('helvetica', 'bold');
  doc.text('Modalidade:', 18, currentY + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(data.contractType, 38, currentY + 18);

  doc.setFont('helvetica', 'bold');
  doc.text('CNPJ/MEI:', 100, currentY + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(data.cnpj || 'Não informado / Contratação direta', 120, currentY + 18);

  // Row 3
  doc.setFont('helvetica', 'bold');
  doc.text('Localidade:', 18, currentY + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.city} - ${data.state}`, 38, currentY + 24);

  doc.setFont('helvetica', 'bold');
  doc.text('Prioridade:', 100, currentY + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(data.priority || 'Melhor custo-benefício', 120, currentY + 24);

  currentY += 34;

  // 3. Section: Vidas Cotadas Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(13, 148, 136);
  doc.text(`2. COMPOSIÇÃO DAS VIDAS (${data.beneficiaries.length} ${data.beneficiaries.length === 1 ? 'pessoa' : 'pessoas'})`, 14, currentY);

  currentY += 3;

  const benRows = data.beneficiaries.map((b, idx) => [
    `${idx + 1}`,
    b.name || `Pessoa ${idx + 1}`,
    b.relationship,
    `${b.age} anos`,
    b.ageBracket ? `Faixa ANS: ${b.ageBracket}` : `${b.age} anos`,
    b.calculatedPrice ? `R$ ${b.calculatedPrice.toLocaleString('pt-BR')}` : '-',
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'Beneficiário / Nome', 'Parentesco / Vínculo', 'Idade', 'Classificação ANS', 'Valor Ref.']],
    body: benRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [51, 65, 85],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 45 },
      2: { cellWidth: 40 },
      3: { cellWidth: 22 },
      4: { cellWidth: 35 },
      5: { cellWidth: 30, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 4. Section: Opções de Planos
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(13, 148, 136);
  doc.text('3. PLANOS RECOMENDADOS & ESTIMATIVAS DE MENSALIDADE TOTAL', 14, currentY);

  currentY += 3;

  const planRows = data.plans.map((p) => [
    p.operatorName,
    p.planName,
    p.accommodation.toUpperCase(),
    p.copay === 'com_coparticipacao' ? 'Com Coparticipação' : 'Sem Coparticipação',
    `R$ ${p.totalMonthlyPrice.toLocaleString('pt-BR')}/mês`,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Operadora', 'Nome do Plano', 'Acomodação', 'Coparticipação', 'Mensalidade Total']],
    body: planRows,
    theme: 'grid',
    headStyles: {
      fillColor: [13, 148, 136],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [51, 65, 85],
    },
    columnStyles: {
      0: { cellWidth: 35, fontStyle: 'bold' },
      1: { cellWidth: 55 },
      2: { cellWidth: 30 },
      3: { cellWidth: 35 },
      4: { cellWidth: 27, halign: 'right', fontStyle: 'bold', textColor: [13, 148, 136] },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // Check if we need space for legal notice or new page
  if (currentY > pageHeight - 45) {
    doc.addPage();
    currentY = 20;
  }

  // 5. Section: Aviso Regulatório & Condições
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(14, currentY, pageWidth - 28, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('IMPORTANTE — DIRETRIZES REGULATÓRIAS ANS & CONDIÇÕES COMERCIAIS:', 18, currentY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  const legalText =
    'Esta cotação apresenta estimativas calculadas com base nas tabelas oficiais vigentes das operadoras para a localidade e faixa etária informadas. ' +
    'A contratação definitiva está sujeita à análise cadastral e documental, cumprimento das regras de aceitação de cada operadora e prazos de carência ' +
    'conforme a Lei 9.656/98 e normativas da Agência Nacional de Saúde Suplementar (ANS). Descontos MEI/PME requerem comprovação de CNPJ ativo.';

  const splitLegal = doc.splitTextToSize(legalText, pageWidth - 36);
  doc.text(splitLegal, 18, currentY + 9);

  // 6. Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);

    doc.text(
      `ComparaSaúde Brasil • Cotação ${data.protocolCode} • www.comparesaude.com.br`,
      14,
      pageHeight - 6
    );

    doc.text(`Página ${i} de ${totalPages}`, pageWidth - 30, pageHeight - 6);
  }

  // Trigger download
  const cleanCode = data.protocolCode.replace(/[^A-Za-z0-9_-]/g, '');
  doc.save(`Cotacao-ComparaSaude-${cleanCode}.pdf`);
}

/**
 * Download PDF directly from a Lead record (used in Admin Panel)
 */
export function downloadLeadPdf(lead: Lead): void {
  const protocolCode = getLeadProtocolCode(lead);

  // Parse CNPJ from notes if available
  let cnpj = '';
  if (lead.notes) {
    const match = lead.notes.match(/CNPJ:\s*([\d./-]+)/i) || lead.notes.match(/CNPJ informado:\s*([\d./-]+)/i);
    if (match) cnpj = match[1];
  }

  // Parse beneficiaries from age_brackets_summary
  const beneficiaries: QuotePdfBeneficiary[] = [];
  if (lead.age_brackets_summary) {
    const parts = lead.age_brackets_summary.split(';');
    parts.forEach((p, idx) => {
      const trimmed = p.trim();
      if (!trimmed) return;
      const ageMatch = trimmed.match(/(\d+)\s*anos/i);
      const age = ageMatch ? parseInt(ageMatch[1], 10) : 30;
      beneficiaries.push({
        name: `Pessoa ${idx + 1}`,
        relationship: trimmed.includes('(') ? trimmed.split('(')[1].split(',')[0].replace(')', '') : 'Titular/Dependente',
        age,
        ageBracket: `${age} anos`,
      });
    });
  }

  // Fallback beneficiaries if parsing was empty
  if (beneficiaries.length === 0) {
    for (let i = 0; i < (lead.lives_count || 1); i++) {
      beneficiaries.push({
        name: i === 0 ? lead.name : `Dependente ${i}`,
        relationship: i === 0 ? 'Titular' : 'Dependente',
        age: 30,
        ageBracket: 'Adulto',
      });
    }
  }

  // Plans
  const plans: QuotePdfPlanOption[] = [
    {
      operatorName: lead.operator_name || 'Operadora Parceira',
      planName: lead.plan_name || 'Plano de Saúde Recomendado',
      accommodation: lead.accommodation || 'apartamento',
      copay: lead.copay || 'com_coparticipacao',
      totalMonthlyPrice: lead.estimated_price || 0,
    },
  ];

  // Contract format label
  const contractLabel =
    lead.contract_type === 'empresarial'
      ? 'Empresarial / MEI'
      : lead.contract_type === 'adesao'
      ? 'Coletivo por Adesão'
      : 'Individual / Familiar';

  downloadQuotePdf({
    protocolCode,
    date: lead.created_at ? new Date(lead.created_at) : new Date(),
    name: lead.name,
    phone: lead.phone,
    email: lead.email !== 'nao_informado@lead.com' ? lead.email : undefined,
    city: lead.city,
    state: lead.state_uf,
    contractType: contractLabel,
    cnpj: cnpj || undefined,
    priority: lead.notes?.includes('Prioridade:') ? lead.notes.split('Prioridade:')[1].split('.')[0].trim() : 'Mais Indicado',
    beneficiaries,
    plans,
  });
}
