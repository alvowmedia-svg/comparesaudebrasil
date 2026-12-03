/**
 * Base modular multioperadora de Rede Referenciada, Emergências e Especialidades.
 *
 * Arquitetura escalável:
 * Operadora (OperatorNetworkDataset) -> Planos (NetworkPlanOption) -> Unidades/Cidades/Especialidades (NetworkUnit)
 *
 * Módulo inicial ativo: Porto Saúde (ANS nº 00058-2 · Fonte: REDE DE ATENDIMENTO P220 PORTO SAUDE.pdf, Junho/25 - V2).
 * Para adicionar novas operadoras no futuro, basta incluir um novo objeto em NETWORK_OPERATORS_DATA.
 */

import { BRADESCO_SAUDE_DATASET } from './bradescoRedeData';

export type SpecialtyKey =
  | 'H'
  | 'HG'
  | 'MAT'
  | 'PS'
  | 'PS_AD'
  | 'PS_PED'
  | 'PS_GIN'
  | 'PS_ORTO'
  | 'PS_CARDIO'
  | 'PS_OFTALMO'
  | 'PS_OTORRINO'
  | 'H_PED'
  | 'H_ONCO'
  | 'PSIQUIATRIA'
  | 'AMB'
  | 'HDIA'
  | 'LABORATORIO';

export type RegionGroupKey =
  | 'niteroi'
  | 'rio_de_janeiro'
  | 'sao_goncalo'
  | 'demais_rj'
  | 'outros_estados';

export type UnitCategory = 'hospital_pronto_socorro' | 'clinica_especializada' | 'laboratorio';

export interface SpecialtyDefinition {
  key: SpecialtyKey;
  /** Tradução completa obrigatória em linguagem simples para leigos (nunca sigla solta) */
  fullLabel: string;
  /** Rótulo amigável para seleção de filtro */
  filterLabel: string;
  /** Indica se representa atendimento de Pronto-Socorro / Emergência */
  isEmergency: boolean;
  /** Breve explicação para público leigo */
  laypersonHelp: string;
}

export const SPECIALTY_CATALOG: Record<SpecialtyKey, SpecialtyDefinition> = {
  H: {
    key: 'H',
    fullLabel: 'Hospital (internação, cirurgias e estrutura hospitalar)',
    filterLabel: 'Hospital (Internação e Cirurgias)',
    isEmergency: false,
    laypersonHelp: 'Internação, cirurgias e estrutura hospitalar completa.',
  },
  HG: {
    key: 'HG',
    fullLabel: 'Internação eletiva e de urgência / Hospital Geral',
    filterLabel: 'Hospital Geral (Internação)',
    isEmergency: false,
    laypersonHelp: 'Internação clínica, cirurgias e atendimento hospitalar geral.',
  },
  MAT: {
    key: 'MAT',
    fullLabel: 'Maternidade (parto e atendimento materno)',
    filterLabel: 'Maternidade (Parto e Gestação)',
    isEmergency: false,
    laypersonHelp: 'Acompanhamento de parto e atendimento à gestante e ao recém-nascido.',
  },
  PS: {
    key: 'PS',
    fullLabel: 'Pronto-Socorro / Emergência (atendimento de urgência e emergência)',
    filterLabel: 'Pronto-Socorro / Emergência',
    isEmergency: true,
    laypersonHelp: 'Atendimento imediato de urgência e emergência médica.',
  },
  PS_AD: {
    key: 'PS_AD',
    fullLabel: 'Pronto-Socorro Adulto (emergência adulto)',
    filterLabel: 'Pronto-Socorro Adulto (Emergência)',
    isEmergency: true,
    laypersonHelp: 'Pronto-atendimento de urgência e emergência para adultos.',
  },
  PS_PED: {
    key: 'PS_PED',
    fullLabel: 'Pronto-Socorro Pediátrico (emergência infantil)',
    filterLabel: 'Pronto-Socorro Infantil (Pediatria)',
    isEmergency: true,
    laypersonHelp: 'Emergência médica para bebês, crianças e adolescentes.',
  },
  PS_GIN: {
    key: 'PS_GIN',
    fullLabel: 'Pronto-Socorro Ginecológico (emergência ginecológica)',
    filterLabel: 'Emergência Ginecológica (Mulher)',
    isEmergency: true,
    laypersonHelp: 'Pronto-atendimento ginecológico e obstétrico de urgência.',
  },
  PS_ORTO: {
    key: 'PS_ORTO',
    fullLabel: 'Pronto-Socorro de Ortopedia e Traumatologia (ossos, fraturas e traumas)',
    filterLabel: 'Ortopedia e Traumatologia (Fraturas)',
    isEmergency: true,
    laypersonHelp: 'Emergência para quedas, batidas, torções e fraturas ósseas.',
  },
  PS_CARDIO: {
    key: 'PS_CARDIO',
    fullLabel: 'Pronto-Socorro / Hospital Cardiológico (coração)',
    filterLabel: 'Cardiologia (Coração)',
    isEmergency: true,
    laypersonHelp: 'Atendimento cardiológico de emergência e cuidados para o coração.',
  },
  PS_OFTALMO: {
    key: 'PS_OFTALMO',
    fullLabel: 'Pronto-Socorro / Especializado em Oftalmologia (olhos/visão)',
    filterLabel: 'Oftalmologia (Olhos e Visão)',
    isEmergency: true,
    laypersonHelp: 'Emergência e atendimento especializado para olhos e visão.',
  },
  PS_OTORRINO: {
    key: 'PS_OTORRINO',
    fullLabel: 'Pronto-Socorro Otorrinolaringológico (ouvido, nariz e garganta)',
    filterLabel: 'Ouvido, Nariz e Garganta (Otorrino)',
    isEmergency: true,
    laypersonHelp: 'Atendimento de urgência para ouvido, nariz e garganta.',
  },
  H_PED: {
    key: 'H_PED',
    fullLabel: 'Hospital / Atendimento especializado em Pediatria (crianças)',
    filterLabel: 'Pediatria Especializada (Crianças)',
    isEmergency: false,
    laypersonHelp: 'Hospital ou clínica dedicada ao atendimento especializado infantil.',
  },
  H_ONCO: {
    key: 'H_ONCO',
    fullLabel: 'Hospital Oncológico (tratamento oncológico)',
    filterLabel: 'Oncologia (Tratamento do Câncer)',
    isEmergency: false,
    laypersonHelp: 'Unidade voltada ao tratamento e cuidado oncológico.',
  },
  PSIQUIATRIA: {
    key: 'PSIQUIATRIA',
    fullLabel: 'Atendimento especializado em Psiquiatria / Saúde Mental',
    filterLabel: 'Psiquiatria / Saúde Mental',
    isEmergency: false,
    laypersonHelp: 'Atendimento especializado em saúde mental e psiquiatria.',
  },
  AMB: {
    key: 'AMB',
    fullLabel: 'Ambulatório (consultas, exames e atendimentos sem internação)',
    filterLabel: 'Ambulatório (Consultas e Exames)',
    isEmergency: false,
    laypersonHelp: 'Consultas médicas, exames e atendimentos sem necessidade de internação.',
  },
  HDIA: {
    key: 'HDIA',
    fullLabel: 'Hospital Dia (procedimentos e tratamentos no mesmo dia, sem pernoite)',
    filterLabel: 'Hospital Dia (Sem Pernoite)',
    isEmergency: false,
    laypersonHelp: 'Procedimentos cirúrgicos ou tratamentos concluídos no mesmo dia, sem pernoite.',
  },
  LABORATORIO: {
    key: 'LABORATORIO',
    fullLabel: 'Exames de Sangue, Imagem e Diagnósticos',
    filterLabel: 'Exames e Laboratórios',
    isEmergency: false,
    laypersonHelp: 'Exames de sangue, análises clínicas, imagem e medicina diagnóstica.',
  },
};

export const SPECIALTY_FILTER_ORDER: SpecialtyKey[] = [
  'H',
  'HG',
  'PS',
  'PS_AD',
  'PS_PED',
  'MAT',
  'AMB',
  'HDIA',
  'PS_CARDIO',
  'PS_ORTO',
  'PS_GIN',
  'PS_OFTALMO',
  'PS_OTORRINO',
  'H_PED',
  'PSIQUIATRIA',
  'H_ONCO',
  'LABORATORIO',
];

export const REGION_GROUP_LABELS: Record<RegionGroupKey, string> = {
  niteroi: 'Niterói',
  rio_de_janeiro: 'Rio de Janeiro (Capital)',
  sao_goncalo: 'São Gonçalo',
  demais_rj: 'Demais Cidades do RJ',
  outros_estados: 'Outros Estados (Brasil)',
};

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface NetworkPlanOption {
  id: string;
  code: string;
  label: string;
  tierDescription: string;
  /** Variações reconhecidas na busca (ex.: P220Q, P220 EMP Q) */
  aliases?: string[];
  /** Explicação simples para variações de acomodação (ex.: Q = Quarto / Apartamento) */
  roomVariationNote?: string;
}

export interface NetworkUnit {
  id: string;
  name: string;
  /** Apelidos / siglas populares para busca (ex.: CHN, Assim Medical) */
  aliases?: string[];
  /** Cidade principal de exibição */
  city: string;
  /** Lista de todas as cidades atendidas */
  cities: string[];
  state: string;
  /** Grupos regionais em que esta unidade deve aparecer */
  regionGroups: RegionGroupKey[];
  category: UnitCategory;
  /** Chaves padronizadas para filtro */
  specialties: SpecialtyKey[];
  /** Modalidades específicas por plano quando uma operadora varia a cobertura por plano/acomodação (ex.: Bradesco Saúde) */
  planSpecialties?: Record<string, SpecialtyKey[]>;
  /** Rótulos exatos traduzidos para leigo quando a unidade tem nuances específicas no PDF */
  explicitServices?: string[];
  /** Indica se a unidade possui Pronto-Socorro / Emergência */
  hasEmergency: boolean;
  /** Planos da operadora que cobrem esta unidade */
  plans: string[];
  /** Coordenadas conhecidas para cálculo de distância em km (Haversine) */
  coords?: GeoCoords;
  /** Informação adicional fiel ao PDF */
  note?: string;
  /** Marca unidades citadas no resumo/rodapé do PDF sem "X" marcado nas colunas exibidas */
  isUnmarkedInPdf?: boolean;
}

export interface OperatorNetworkDataset {
  id: string;
  name: string;
  ansRegister: string;
  documentReference: string;
  status: 'active' | 'coming_soon';
  brandColor: string;
  nationalEmergencyNotice: string;
  /** Aviso oficial transparente exibido nos resultados desta operadora (ex.: consulta de especialidades detalhadas) */
  officialVerificationNotice?: string;
  plans: NetworkPlanOption[];
  units: NetworkUnit[];
}

function inferRjRegionGroups(cities: string[]): RegionGroupKey[] {
  const groups = new Set<RegionGroupKey>();
  for (const city of cities) {
    if (city === 'Niterói') groups.add('niteroi');
    else if (city === 'Rio de Janeiro') groups.add('rio_de_janeiro');
    else if (city === 'São Gonçalo') groups.add('sao_goncalo');
    else groups.add('demais_rj');
  }
  return Array.from(groups);
}

function makeLab(
  id: string,
  name: string,
  cities: string[],
  plans: string[],
  planLineNote: string,
  options?: { isUnmarkedInPdf?: boolean; aliases?: string[]; coords?: GeoCoords }
): NetworkUnit {
  return {
    id,
    name,
    aliases: options?.aliases,
    city: cities.length === 1 ? cities[0] : `${cities[0]} e +${cities.length - 1} cidade(s)`,
    cities,
    state: 'RJ',
    regionGroups: inferRjRegionGroups(cities),
    category: 'laboratorio',
    specialties: ['LABORATORIO'],
    hasEmergency: false,
    plans,
    coords: options?.coords,
    note: planLineNote,
    isUnmarkedInPdf: options?.isUnmarkedInPdf,
  };
}

const PORTO_ALL_PLANS = ['P220', 'P320', 'P420', 'P520'];
const PORTO_FROM_P320 = ['P320', 'P420', 'P520'];
const PORTO_FROM_P420 = ['P420', 'P520'];

const PORTO_SAUDE_UNITS: NetworkUnit[] = [
  // =========================================================================
  // 1. NITERÓI — HOSPITAIS, MATERNIDADES E EMERGÊNCIAS (11 UNIDADES — 100% DO PDF)
  // =========================================================================
  {
    id: 'porto-nit-hcn',
    name: 'Hospital de Clínicas de Niterói (CHN)',
    aliases: ['CHN', 'HCN', 'Hospital de Clínicas de Niterói', 'Complexo Hospitalar de Niterói'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_CARDIO', 'PS_GIN', 'PS_PED', 'PS_AD'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Maternidade (parto e atendimento materno)',
      'Pronto-Socorro Cardiológico (coração)',
      'Pronto-Socorro Ginecológico (emergência ginecológica)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
      'Pronto-Socorro Adulto (emergência adulto)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8936, lng: -43.1186 },
  },
  {
    id: 'porto-nit-alameda',
    name: 'Hospital de Clínicas Alameda',
    aliases: ['Alameda', 'Hospital Alameda'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8856, lng: -43.0956 },
  },
  {
    id: 'porto-nit-santa-martha',
    name: 'Casa de Saúde e Maternidade Santa Martha',
    aliases: ['Santa Martha', 'Hospital Santa Martha'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.8998, lng: -43.1003 },
  },
  {
    id: 'porto-nit-clipe',
    name: 'CLIPE',
    aliases: ['Clipe Pediatria', 'Clínica Pediátrica Icaraí'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'clinica_especializada',
    specialties: ['H_PED', 'PS_PED'],
    explicitServices: [
      'Atendimento especializado em Pediatria (crianças)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9056, lng: -43.1105 },
  },
  {
    id: 'porto-nit-sao-lucas',
    name: 'Hospital São Lucas de Niterói (Assim Medical)',
    aliases: ['Assim Medical', 'Hospital São Lucas Niterói', 'São Lucas Niterói'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_CARDIO'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Pronto-Socorro Adulto (emergência adulto)',
      'Hospital Cardiológico (coração)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.8943, lng: -43.1202 },
  },
  {
    id: 'porto-nit-santa-rita',
    name: 'Casa de Saúde Santa Rita de Cássia',
    aliases: ['Santa Rita', 'Santa Rita de Cássia'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.8995, lng: -43.1018 },
  },
  {
    id: 'porto-nit-santa-beatriz',
    name: 'Hospital Oftalmológico Santa Beatriz',
    aliases: ['Santa Beatriz', 'Oftalmologia Santa Beatriz'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'clinica_especializada',
    specialties: ['PS_OFTALMO'],
    explicitServices: [
      'Especializado em Oftalmologia (olhos/visão)',
      'Pronto-Socorro em Oftalmologia (emergência de olhos/visão)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.8946, lng: -43.1194 },
  },
  {
    id: 'porto-nit-mat-sao-francisco',
    name: 'Maternidade São Francisco',
    aliases: ['São Francisco Niterói'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['MAT', 'PS_GIN'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.9173, lng: -43.0962 },
  },
  {
    id: 'porto-nit-icarai',
    name: 'Hospital Icaraí',
    aliases: ['Icaraí'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8962, lng: -43.1128 },
  },
  {
    id: 'porto-nit-inga',
    name: 'Hospital de Clínicas do Ingá',
    aliases: ['Hospital do Ingá', 'Ingá'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P320', 'P420'],
    coords: { lat: -22.9022, lng: -43.1235 },
  },
  {
    id: 'porto-nit-itaipu',
    name: 'Hospital Itaipu',
    aliases: ['Itaipu'],
    city: 'Niterói',
    cities: ['Niterói'],
    state: 'RJ',
    regionGroups: ['niteroi'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P420', 'P520'],
    coords: { lat: -22.9489, lng: -43.0389 },
  },

  // =========================================================================
  // 2. RIO DE JANEIRO — CAPITAL (44 ATIVAS + 3 SEM "X" NO RECORTE — 100% DO PDF)
  // =========================================================================
  {
    id: 'porto-rj-marcos-moraes',
    name: 'Hospital Dr. Marcos Moraes',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9025, lng: -43.2812 },
  },
  {
    id: 'porto-rj-prosil',
    name: 'Prosil',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['H_PED', 'PS_PED'],
    explicitServices: [
      'Hospital especializado em Pediatria (crianças)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9248, lng: -43.2325 },
  },
  {
    id: 'porto-rj-ilha-governador',
    name: 'Hospital Ilha do Governador',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.8058, lng: -43.2046 },
  },
  {
    id: 'porto-rj-casa-portugal',
    name: 'Hospital Casa de Portugal',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9212, lng: -43.2102 },
  },
  {
    id: 'porto-rj-di-camp',
    name: 'Hospital Di Camp',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9035, lng: -43.5593 },
  },
  {
    id: 'porto-rj-santa-therezinha',
    name: 'Casa de Saúde Santa Therezinha',
    aliases: ['Hospital Santa Terezinha Tijuca', 'Santa Therezinha'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED', 'PS_ORTO', 'PS_CARDIO'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9235, lng: -43.2268 },
  },
  {
    id: 'porto-rj-prontobaby',
    name: 'Prontobaby',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['H_PED'],
    explicitServices: ['Atendimento especializado em Pediatria (crianças)'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9241, lng: -43.2314 },
  },
  {
    id: 'porto-rj-cemeru',
    name: 'Club Saúde Cemeru',
    aliases: ['Cemeru'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9188, lng: -43.6845 },
  },
  {
    id: 'porto-rj-grajau',
    name: 'Hospital Clínica Grajaú',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9221, lng: -43.2647 },
  },
  {
    id: 'porto-rj-evangelico',
    name: 'Hospital Casa Evangélico',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9293, lng: -43.2371 },
  },
  {
    id: 'porto-rj-clinica-gavea',
    name: 'Clínica da Gávea',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['PSIQUIATRIA'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9765, lng: -43.2329 },
  },
  {
    id: 'porto-rj-albert-sabin',
    name: 'Hospital Israelita Albert Sabin',
    aliases: ['Albert Sabin'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9146, lng: -43.2305 },
  },
  {
    id: 'porto-rj-sao-francisco-providencia',
    name: 'Hospital São Francisco na Providência de Deus',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9295, lng: -43.2398 },
  },
  {
    id: 'porto-rj-clinica-pediatrica-barra',
    name: 'Clínica Pediátrica da Barra',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['H_PED'],
    explicitServices: ['Atendimento especializado em Pediatria (crianças)'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -23.0005, lng: -43.3502 },
  },
  {
    id: 'porto-rj-saint-roman',
    name: 'Casa de Saúde Saint Roman',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['PSIQUIATRIA'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9522, lng: -43.1886 },
  },
  {
    id: 'porto-rj-quali-ipanema',
    name: 'Hospital Quali Ipanema',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220'],
    coords: { lat: -22.9838, lng: -43.2046 },
  },
  {
    id: 'porto-rj-centro-pediatrico-ipanema',
    name: 'Centro Pediátrico Ipanema',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['H_PED'],
    explicitServices: ['Atendimento especializado em Pediatria (crianças)'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9844, lng: -43.2031 },
  },
  {
    id: 'porto-rj-procor',
    name: 'Procor',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_CARDIO', 'PS_AD', 'PS_PED'],
    explicitServices: [
      'Hospital Cardiológico (coração)',
      'Pronto-Socorro Adulto (emergência adulto)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
      'Pronto-Socorro Cardiológico (coração)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9516, lng: -43.1859 },
  },
  {
    id: 'porto-rj-sao-matheus',
    name: 'Hospital de Clínicas São Matheus',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.8758, lng: -43.4659 },
  },
  {
    id: 'porto-rj-semiu',
    name: 'Hospital Semiu',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.8994, lng: -43.2974 },
  },
  {
    id: 'porto-rj-nortecor',
    name: 'Nortecor',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.8886, lng: -43.2752 },
  },
  {
    id: 'porto-rj-rio-botafogo',
    name: 'Hospital Rio Botafogo',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9502, lng: -43.1844 },
  },
  {
    id: 'porto-rj-rio-laranjeiras',
    name: 'Hospital Rio Laranjeiras',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9334, lng: -43.1872 },
  },
  {
    id: 'porto-rj-crianca-24h',
    name: 'Criança 24 hs - Atend. Int. à Criança e ao Adolescente',
    aliases: ['Criança 24h', 'Criança 24 horas'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9255, lng: -43.2348 },
  },
  {
    id: 'porto-rj-sao-bernardo',
    name: 'Hospital São Bernardo',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -23.0021, lng: -43.3623 },
  },
  {
    id: 'porto-rj-adventista',
    name: 'Hospital Adventsta',
    aliases: ['Hospital Adventista', 'Hospital Adventista Silvestre'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.9412, lng: -43.2018 },
  },
  {
    id: 'porto-rj-santa-barbara',
    name: 'Clínica Cir. Santa Bárbara',
    aliases: ['Clínica Cirúrgica Santa Bárbara', 'Santa Bárbara'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.9511, lng: -43.1835 },
  },
  {
    id: 'porto-rj-sao-lourenco',
    name: 'Hospital São Lourenço',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.8781, lng: -43.4682 },
  },
  {
    id: 'porto-rj-clinipam',
    name: 'Clinipam - Clínica Paranaense de Assist. Méd.',
    aliases: ['Clinipam'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['H_PED'],
    explicitServices: ['Atendimento especializado em Pediatria (crianças)'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -23.0012, lng: -43.3465 },
  },
  {
    id: 'porto-rj-menssanas',
    name: 'Hospital Casa Menssanas',
    aliases: ['Menssanas'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'clinica_especializada',
    specialties: ['PSIQUIATRIA'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9508, lng: -43.1892 },
  },
  {
    id: 'porto-rj-santa-cruz',
    name: 'Hospital de Clínicas Santa Cruz',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED', 'H_PED'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Pronto-Socorro Adulto (emergência adulto)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
      'Hospital especializado em Pediatria (crianças)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.9195, lng: -43.6861 },
  },
  {
    id: 'porto-rj-ns-carmo',
    name: 'Casa de Saúde Nossa Senhora do Carmo',
    aliases: ['Nossa Senhora do Carmo', 'NS do Carmo'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_GIN', 'PS_ORTO', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9041, lng: -43.5608 },
  },
  {
    id: 'porto-rj-pasteur',
    name: 'Hospital Pasteur',
    aliases: ['Pasteur Méier'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9022, lng: -43.2788 },
  },
  {
    id: 'porto-rj-policlinica-botafogo',
    name: 'Policlínica de Botafogo',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_OFTALMO', 'PS_OTORRINO', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.9519, lng: -43.1822 },
  },
  {
    id: 'porto-rj-pinheiro-machado',
    name: 'Casa de Saúde Pinheiro Machado',
    aliases: ['Pinheiro Machado'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P320', 'P420'],
    coords: { lat: -22.9355, lng: -43.1864 },
  },
  {
    id: 'porto-rj-santa-lucia',
    name: 'Hospital Santa Lúcia',
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_GIN'],
    hasEmergency: true,
    plans: ['P320', 'P420'],
    coords: { lat: -22.9493, lng: -43.1851 },
  },
  {
    id: 'porto-rj-clinico-jacarepagua',
    name: 'Hospital Clín. de Jacarepaguá',
    aliases: ['Hospital Clínico de Jacarepaguá', 'Jacarepaguá'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_AD', 'PS_CARDIO', 'PS_ORTO'],
    hasEmergency: true,
    plans: ['P320', 'P420'],
    coords: { lat: -22.9234, lng: -43.3728 },
  },
  {
    id: 'porto-rj-vitoria',
    name: 'Hospital Vitória',
    aliases: ['Vitória Barra'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P420'],
    coords: { lat: -22.9998, lng: -43.3568 },
  },
  {
    id: 'porto-rj-unimed-barra',
    name: 'Unimed Rio Hospital Barra da Tijuca',
    aliases: ['Hospital Unimed Barra'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG'],
    hasEmergency: false,
    plans: ['P420', 'P520'],
    coords: { lat: -22.9762, lng: -43.3945 },
  },
  {
    id: 'porto-rj-sao-lucas',
    name: 'Hospital São Lucas',
    aliases: ['São Lucas Copacabana'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_CARDIO'],
    hasEmergency: true,
    plans: ['P420', 'P520'],
    coords: { lat: -22.9665, lng: -43.1846 },
  },
  {
    id: 'porto-rj-sao-jose',
    name: 'Casa de Saúde São José',
    aliases: ['São José Humaitá'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P420', 'P520'],
    coords: { lat: -22.9565, lng: -43.1982 },
  },
  {
    id: 'porto-rj-samaritano-botafogo',
    name: 'Hospital Samaritano Botafogo',
    aliases: ['Samaritano Botafogo'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P420', 'P520'],
    coords: { lat: -22.9478, lng: -43.1912 },
  },
  {
    id: 'porto-rj-pa-barra',
    name: 'PA Barra',
    aliases: ['Pronto Atendimento Barra'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P520'],
    coords: { lat: -23.0002, lng: -43.3491 },
  },
  {
    id: 'porto-rj-pa-copacabana',
    name: 'PA Copacabana',
    aliases: ['Pronto Atendimento Copacabana'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_ORTO', 'PS_PED', 'PS_AD'],
    hasEmergency: true,
    plans: ['P520'],
    coords: { lat: -22.9692, lng: -43.1868 },
  },
  // Unidades no resumo do PDF sem "X" marcado nas colunas exibidas no recorte
  {
    id: 'porto-rj-pa-meier',
    name: 'PA Méier',
    aliases: ['Pronto Atendimento Méier'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_AD'],
    explicitServices: ['Pronto-Socorro Adulto (emergência adulto)'],
    hasEmergency: true,
    plans: [],
    coords: { lat: -22.9028, lng: -43.2799 },
    isUnmarkedInPdf: true,
    note: 'Consta no resumo do PDF (Pronto-Socorro Adulto), sem "X" marcado nas colunas exibidas no recorte — confirme cobertura diretamente na rede oficial da Porto Saúde.',
  },
  {
    id: 'porto-rj-pro-cardiaco',
    name: 'Hospital Pró-Cardíaco',
    aliases: ['Pró-Cardíaco', 'Pro Cardiaco'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Pronto-Socorro Adulto (emergência adulto)',
    ],
    hasEmergency: true,
    plans: [],
    coords: { lat: -22.9542, lng: -43.1916 },
    isUnmarkedInPdf: true,
    note: 'Consta no resumo do PDF (Hospital Geral e Pronto-Socorro Adulto), sem "X" marcado nas colunas exibidas no recorte — confirme cobertura diretamente na rede oficial da Porto Saúde.',
  },
  {
    id: 'porto-rj-samaritano-barra',
    name: 'Hospital Samaritano da Barra',
    aliases: ['Samaritano Barra'],
    city: 'Rio de Janeiro',
    cities: ['Rio de Janeiro'],
    state: 'RJ',
    regionGroups: ['rio_de_janeiro'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Pronto-Socorro Adulto (emergência adulto)',
    ],
    hasEmergency: true,
    plans: [],
    coords: { lat: -22.9985, lng: -43.3578 },
    isUnmarkedInPdf: true,
    note: 'Consta no resumo do PDF (Hospital Geral e Pronto-Socorro Adulto), sem "X" marcado nas colunas exibidas no recorte — confirme cobertura diretamente na rede oficial da Porto Saúde.',
  },

  // =========================================================================
  // 3. SÃO GONÇALO (3 UNIDADES — 100% DO PDF)
  // =========================================================================
  {
    id: 'porto-sg-hcsg',
    name: 'Hospital e Clínica São Gonçalo - HCSG',
    aliases: ['HCSG', 'Hospital São Gonçalo'],
    city: 'São Gonçalo',
    cities: ['São Gonçalo'],
    state: 'RJ',
    regionGroups: ['sao_goncalo'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8268, lng: -43.0537 },
  },
  {
    id: 'porto-sg-samcordis',
    name: 'Hospital do Coração Samcordis',
    aliases: ['Samcordis'],
    city: 'São Gonçalo',
    cities: ['São Gonçalo'],
    state: 'RJ',
    regionGroups: ['sao_goncalo'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8235, lng: -43.0522 },
  },
  {
    id: 'porto-sg-sao-jose-lirios',
    name: 'Hospital São José dos Lírios',
    aliases: ['São José dos Lírios'],
    city: 'São Gonçalo',
    cities: ['São Gonçalo'],
    state: 'RJ',
    regionGroups: ['sao_goncalo'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'H_PED', 'MAT', 'PS_ORTO', 'PS_PED', 'PS_AD'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Hospital especializado em Pediatria (crianças)',
      'Maternidade (parto e atendimento materno)',
      'Pronto-Socorro de Ortopedia e Traumatologia (ossos, fraturas e traumas)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
      'Pronto-Socorro Adulto (emergência adulto)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8327, lng: -43.0631 },
  },

  // =========================================================================
  // 4. DEMAIS CIDADES DO ESTADO DO RIO DE JANEIRO (24 UNIDADES — 100% DO PDF)
  // =========================================================================
  // Cabo Frio
  {
    id: 'porto-cf-santa-izabel',
    name: 'Hospital Santa Izabel',
    city: 'Cabo Frio',
    cities: ['Cabo Frio'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.8808, lng: -42.0238 },
  },
  {
    id: 'porto-cf-clipel',
    name: 'CLIPEL',
    city: 'Cabo Frio',
    cities: ['Cabo Frio'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8794, lng: -42.0195 },
  },
  // Campos dos Goytacazes
  {
    id: 'porto-cg-dr-beda',
    name: 'Hospital Geral Dr. Beda',
    aliases: ['Dr. Beda', 'C dos Goytacazes'],
    city: 'Campos dos Goytacazes',
    cities: ['Campos dos Goytacazes'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -21.7587, lng: -41.3248 },
  },
  {
    id: 'porto-cg-prontocardio',
    name: 'Prontocardio',
    aliases: ['C dos Goytacazes'],
    city: 'Campos dos Goytacazes',
    cities: ['Campos dos Goytacazes'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -21.7621, lng: -41.3235 },
  },
  {
    id: 'porto-cg-lilia-neves',
    name: 'Clín. Cir. e Mat. Lília Neves',
    aliases: ['Lília Neves', 'C dos Goytacazes'],
    city: 'Campos dos Goytacazes',
    cities: ['Campos dos Goytacazes'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -21.7604, lng: -41.3312 },
  },
  {
    id: 'porto-cg-ceplin',
    name: 'CEPLIN Inst. de Neonatologia e Pediatria',
    aliases: ['CEPLIN', 'C dos Goytacazes'],
    city: 'Campos dos Goytacazes',
    cities: ['Campos dos Goytacazes'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'clinica_especializada',
    specialties: ['H_PED'],
    explicitServices: [
      'Atendimento especializado em Pediatria (crianças)',
      'Hospital Geral Pediátrico (crianças)',
    ],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -21.7618, lng: -41.3274 },
  },
  {
    id: 'porto-cg-uti-nicola-albano',
    name: 'Hospital Dr. Beda / UTI Neonatal Nicola Albano',
    aliases: ['Nicola Albano', 'Dr. Beda', 'C dos Goytacazes'],
    city: 'Campos dos Goytacazes',
    cities: ['Campos dos Goytacazes'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG'],
    hasEmergency: false,
    plans: ['P220'],
    coords: { lat: -21.7589, lng: -41.3251 },
  },
  // Duque de Caxias
  {
    id: 'porto-dc-mario-lioni',
    name: 'Hospital de Clínicas Mário Lioni',
    aliases: ['Mário Lioni'],
    city: 'Duque de Caxias',
    cities: ['Duque de Caxias'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420'],
    coords: { lat: -22.7894, lng: -43.3075 },
  },
  {
    id: 'porto-dc-daniel-lipp',
    name: 'Hospital Daniel Lipp',
    aliases: ['Daniel Lipp'],
    city: 'Duque de Caxias',
    cities: ['Duque de Caxias'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED', 'PS_ORTO'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.7862, lng: -43.3119 },
  },
  {
    id: 'porto-dc-hscor',
    name: 'HSCOR',
    aliases: ['Hospital do Coração Duque de Caxias'],
    city: 'Duque de Caxias',
    cities: ['Duque de Caxias'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_CARDIO'],
    hasEmergency: true,
    plans: ['P320', 'P420'],
    coords: { lat: -22.7908, lng: -43.3092 },
  },
  // Nilópolis
  {
    id: 'porto-nil-domingos-lourenco',
    name: 'Clínica Materno Infantil Domingos Lourenço',
    aliases: ['Domingos Lourenço'],
    city: 'Nilópolis',
    cities: ['Nilópolis'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_GIN'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8085, lng: -43.4184 },
  },
  {
    id: 'porto-nil-pronil',
    name: 'Pronil - Hospital de Clínicas Antônio Paulino',
    aliases: ['Pronil', 'Antônio Paulino'],
    city: 'Nilópolis',
    cities: ['Nilópolis'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED', 'H_PED', 'PS_ORTO'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Pronto-Socorro Adulto (emergência adulto)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
      'Hospital especializado em Pediatria (crianças)',
      'Pronto-Socorro de Ortopedia e Traumatologia (ossos, fraturas e traumas)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.8072, lng: -43.4158 },
  },
  // Nova Friburgo
  {
    id: 'porto-nf-sao-lucas',
    name: 'Casa de Saúde São Lucas',
    city: 'Nova Friburgo',
    cities: ['Nova Friburgo'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.2819, lng: -42.5311 },
  },
  {
    id: 'porto-nf-serrano',
    name: 'Hospital Serrano',
    city: 'Nova Friburgo',
    cities: ['Nova Friburgo'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P320', 'P420'],
    coords: { lat: -22.2845, lng: -42.5338 },
  },
  // Nova Iguaçu
  {
    id: 'porto-ni-hgp-prontonil',
    name: 'HGP - Hospital Geral Prontonil',
    aliases: ['Prontonil', 'HGP'],
    city: 'Nova Iguaçu',
    cities: ['Nova Iguaçu'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED', 'H_PED'],
    explicitServices: [
      'Internação eletiva e de urgência / Hospital Geral',
      'Pronto-Socorro Adulto (emergência adulto)',
      'Pronto-Socorro Pediátrico (emergência infantil)',
      'Hospital especializado em Pediatria (crianças)',
    ],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.7575, lng: -43.4518 },
  },
  {
    id: 'porto-ni-ns-fatima',
    name: 'Casa de Saúde e Maternidade N. S. Fátima N. Iguaçu',
    aliases: ['Nossa Senhora de Fátima Nova Iguaçu'],
    city: 'Nova Iguaçu',
    cities: ['Nova Iguaçu'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P420', 'P520'],
    coords: { lat: -22.7592, lng: -43.4491 },
  },
  // Paracambi
  {
    id: 'porto-par-ns-paracambi',
    name: 'Casa de Saúde Nossa Senhora de Paracambi',
    city: 'Paracambi',
    cities: ['Paracambi'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.6111, lng: -43.7089 },
  },
  // Petrópolis
  {
    id: 'porto-pet-santa-teresa',
    name: 'Hospital Santa Teresa',
    city: 'Petrópolis',
    cities: ['Petrópolis'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.5078, lng: -43.1755 },
  },
  {
    id: 'porto-pet-revitalis',
    name: 'Clínica para Tratamento de Saúde Mental Revitalis',
    aliases: ['Revitalis'],
    city: 'Petrópolis',
    cities: ['Petrópolis'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'clinica_especializada',
    specialties: ['PSIQUIATRIA'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.5125, lng: -43.1822 },
  },
  // São João de Meriti
  {
    id: 'porto-sjm-terezinha',
    name: 'Casa Saúde Terezinha',
    aliases: ['Casa de Saúde Terezinha'],
    city: 'São João de Meriti',
    cities: ['São João de Meriti'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.8038, lng: -43.3724 },
  },
  // Teresópolis
  {
    id: 'porto-ter-sao-jose',
    name: 'Hospital São José',
    city: 'Teresópolis',
    cities: ['Teresópolis'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS_AD'],
    hasEmergency: true,
    plans: ['P220', 'P320'],
    coords: { lat: -22.4119, lng: -42.9665 },
  },
  {
    id: 'porto-ter-beneficencia',
    name: 'Beneficência Portuguesa de Teresópolis',
    city: 'Teresópolis',
    cities: ['Teresópolis'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT'],
    hasEmergency: false,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.4148, lng: -42.9698 },
  },
  // Volta Redonda
  {
    id: 'porto-vr-santa-cecilia',
    name: 'Hospital Santa Cecília',
    city: 'Volta Redonda',
    cities: ['Volta Redonda'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'PS_PED', 'PS_GIN', 'PS_ORTO'],
    hasEmergency: true,
    plans: ['P220', 'P520'],
    coords: { lat: -22.5172, lng: -44.1045 },
  },
  {
    id: 'porto-vr-hinja',
    name: 'HINJA',
    aliases: ['Hospital Hinja'],
    city: 'Volta Redonda',
    cities: ['Volta Redonda'],
    state: 'RJ',
    regionGroups: ['demais_rj'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS_AD', 'H_ONCO', 'PS_GIN', 'PS_ORTO'],
    hasEmergency: true,
    plans: ['P220', 'P320', 'P420', 'P520'],
    coords: { lat: -22.5214, lng: -44.1072 },
  },

  // =========================================================================
  // 5A. LABORATÓRIOS — TODOS OS PLANOS (P220 EM DIANTE)
  // =========================================================================
  makeLab(
    'lab-cmng',
    'Centro de Medicina Nuclear da Guanabara',
    ['Rio de Janeiro', 'Duque de Caxias'],
    PORTO_ALL_PLANS,
    'Todos os planos (P220 em diante)'
  ),
  makeLab(
    'lab-lafe',
    'Lafe',
    ['Rio de Janeiro', 'Belford Roxo', 'Duque de Caxias', 'Nilópolis', 'Niterói', 'Nova Iguaçu', 'São Gonçalo'],
    PORTO_ALL_PLANS,
    'Todos os planos (P220 em diante)'
  ),
  makeLab(
    'lab-labi',
    'Labi Exames',
    ['Rio de Janeiro', 'Niterói'],
    PORTO_ALL_PLANS,
    'Todos os planos (P220 em diante)'
  ),
  makeLab('lab-dlc', 'DLC Diagnósticos', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-belizario', 'Laboratório Dr. Belizário', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-braga-filho', 'Laboratório Médico Braga Filho', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-bangu', 'Instituto de Análises Clínicas de Bangu', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-lea-freitas', 'Clínica de Ultra e Radio Prof. Dr. Léa de Freitas', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-ultrarad', 'Ultra-Rad Serviços Médicos', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-rede-life', 'Rede Life', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-circulo-patologia', 'Círculo Brasileiro de Patologia', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-lapac', 'Lapac', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-rx-ricardo-campos', 'RX Ricardo Campos', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-irm', 'IRM Ressonância Magnética', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-medscan', 'Medscan', ['Rio de Janeiro'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-villela', 'Clín. Medicina Nuclear Villela', ['Rio de Janeiro', 'Niterói', 'Petrópolis'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-labs-amais', 'Labs A+ Medicina Diagnóstica', ['Rio de Janeiro', 'Duque de Caxias', 'Niterói', 'São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab(
    'lab-eliel-figueiredo',
    'Dr. Eliel Figueiredo Lab. Méd.',
    ['Rio de Janeiro', 'Belford Roxo', 'Duque de Caxias', 'Nilópolis', 'Niterói', 'Nova Iguaçu', 'São Gonçalo', 'São João de Meriti', 'Queimados'],
    PORTO_ALL_PLANS,
    'Todos os planos (P220 em diante)'
  ),
  makeLab('lab-imed', 'Imed', ['Belford Roxo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-pedra-verde', 'Laboratório Pedra Verde', ['Campos dos Goytacazes'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-rad-med', 'Rad Med-Diagnóstico por Imagem', ['Campos dos Goytacazes'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-susga', 'Susga', ['Itaboraí', 'São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-laboclin', 'Laboclin Laboratório', ['Magé'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-dom-bosco', 'Laboratório Dom Bosco', ['Maricá', 'Niterói', 'São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-jopes', 'Jopes - Prestação de Serviços Médicos', ['Niterói'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)', {
    coords: { lat: -22.9031, lng: -43.1098 },
  }),
  makeLab('lab-frilab', 'Frilab Laboratório', ['Nova Friburgo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-radiologica-friburgo', 'Radiológica de Friburgo Diagnóstico por Imagem', ['Nova Friburgo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-jose-luiz-ribeiro', 'Lab. Dr. José Luiz Ribeiro', ['Nova Iguaçu'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-cemam', 'Cemam Cto. Esp. em Mamografia', ['Nova Iguaçu'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-lac', 'LAC', ['Eng. Paulo de Frontin', 'Mendes', 'Piraí'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-labac', 'Labac Lab. de Análises Clínicas', ['Paracambi', 'Japeri'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-cicarpe', 'Cicarpe Centro de Inv. Card.', ['Petrópolis'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-rafa', 'Rafa Métodos Gráficos', ['São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-dor-labs', 'Dor Labs Diagnóstico', ['São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-bittar', 'Laboratório Bittar', ['São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-galeao-sg', 'Centro de Diagnóstico Galeão', ['São Gonçalo'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-sao-lucas-ter', 'Laboratório São Lucas', ['Teresópolis'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-semiotica', 'Semiótica Ser Méd.', ['Teresópolis'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-laclin', 'Laclin Lab. de Análises Clínicas', ['Volta Redonda', 'Barra Mansa', 'Resende'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-diagnolab', 'Laboratório Médico Diagnolab HNS', ['Volta Redonda'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-centrolab', 'Centrolab', ['Volta Redonda'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-cedov', 'Cedov', ['Volta Redonda'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-cintimed-vr', 'Cintimed', ['Volta Redonda'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-tomoscan', 'Tomoscan Diagnósticos por Imagem', ['Volta Redonda'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab('lab-clinerj', 'Clinerj Imagens', ['Volta Redonda'], PORTO_ALL_PLANS, 'Todos os planos (P220 em diante)'),
  makeLab(
    'lab-labormed',
    'Labormed',
    ['Rio de Janeiro', 'Belford Roxo', 'Duque de Caxias', 'Magé', 'Nilópolis', 'Niterói', 'Nova Iguaçu', 'Itaboraí', 'Maricá', 'São Gonçalo', 'São João de Meriti'],
    PORTO_ALL_PLANS,
    'Todos os planos (P220 em diante)'
  ),

  // =========================================================================
  // 5B. LABORATÓRIOS — APENAS P220 (CONFORME MARCAÇÃO DO PDF)
  // =========================================================================
  makeLab('lab-cedorj', 'Cedorj', ['Rio de Janeiro'], ['P220'], 'Apenas P220 (conforme marcação do PDF)'),
  makeLab('lab-cemed', 'Cemed Centro Méd. de Inv. Diagnóstica', ['Rio de Janeiro'], ['P220'], 'Apenas P220 (conforme marcação do PDF)'),
  makeLab('lab-imagem-icarai', 'Centro de Imagem Icaraí', ['Niterói'], ['P220'], 'Apenas P220 (conforme marcação do PDF)', {
    coords: { lat: -22.9042, lng: -43.1112 },
  }),
  makeLab('lab-examina', 'Examina Diagnósticos Avançados', ['Nova Friburgo'], ['P220'], 'Apenas P220 (conforme marcação do PDF)'),
  makeLab('lab-dimagem', 'Dimagem Diagnóstico por Imagem', ['Nova Iguaçu'], ['P220'], 'Apenas P220 (conforme marcação do PDF)'),
  makeLab('lab-eco-center', 'Eco Center SC', ['Teresópolis'], ['P220'], 'Apenas P220 (conforme marcação do PDF)'),
  makeLab('lab-lapec', 'Lapec', ['Volta Redonda'], ['P220'], 'Apenas P220 (conforme marcação do PDF)'),

  // =========================================================================
  // 5C. LABORATÓRIOS — P220 E P520 (CONFORME MARCAÇÃO DO PDF)
  // =========================================================================
  makeLab(
    'lab-hemoclin',
    'Hemoclin Clínica Hematológica',
    ['Campos dos Goytacazes'],
    ['P220', 'P520'],
    'Marcado no PDF em P220 e P520 (sem "X" nas colunas intermediárias)'
  ),

  // =========================================================================
  // 5D. LABORATÓRIOS — A PARTIR DO P320
  // =========================================================================
  makeLab('lab-cepem', 'CEPEM', ['Rio de Janeiro'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-rx-bandeirantes', 'RX Bandeirantes', ['Rio de Janeiro'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-promed', 'Pró-Med Medicina Diagnóstica', ['Rio de Janeiro'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-image-eco', 'Image Diagnósticos Ecográficos', ['Rio de Janeiro'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-morales', 'Laboratório Morales', ['Rio de Janeiro', 'São Gonçalo'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-3d-diagnose', '3D Diagnose', ['Rio de Janeiro'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-prevencardio', 'Prevencardio', ['Rio de Janeiro'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-pro-echo', 'Pró Echo', ['Rio de Janeiro', 'Niterói', 'São Gonçalo'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-plinio-bacelar', 'Laboratório Plínio Bacelar', ['Campos dos Goytacazes'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-bedaimagem', 'Bedaimagem Serviços Médicos', ['Campos dos Goytacazes'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-ultramed', 'Ultramed Diagnósticos', ['Campos dos Goytacazes'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-perlingeiro', 'Ultra Sonografia Perlingeiro', ['Niterói'], PORTO_FROM_P320, 'Atende a partir do P320', {
    coords: { lat: -22.9052, lng: -43.1088 },
  }),
  makeLab('lab-cei-ni', 'Centro Especializado de Imagens de Nova Iguaçu', ['Nova Iguaçu'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-baffi', 'Baffi Medicina Laboratorial', ['Petrópolis'], PORTO_FROM_P320, 'Atende a partir do P320'),
  makeLab('lab-armando-ferreira', 'Centro Diag. Armando Ferreira', ['São Gonçalo'], PORTO_FROM_P320, 'Atende a partir do P320'),

  // =========================================================================
  // 5E. LABORATÓRIOS — A PARTIR DO P420
  // =========================================================================
  makeLab('lab-felippe-mattoso', 'Clínica Luiz Felippe Mattoso', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-sic-labor', 'Sic Labor', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-labcardeman', 'Labcardeman', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-aa-patologia', 'A A Studio de Patologia', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-ibrason', 'Ibrason', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-patologia-he', 'Laboratório de Patologia HE', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-us-taquara', 'Clínica de Ultrassonografia Taquara', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-us-barra', 'Clín. de Ultrasson. da Barra', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-clicor', 'Clicor', ['Rio de Janeiro'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-ibram-cintimed', 'Ibram-Cintimed', ['Rio de Janeiro', 'Niterói'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-badlab', 'Badlab Lab. de Análises Clínicas', ['Campos dos Goytacazes'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-angra-lab', 'Angra Lab', ['Angra dos Reis', 'Niterói', 'Paraty'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-fonte', 'Fonte Medicina Diagnóstica', ['Niterói'], PORTO_FROM_P420, 'Atende a partir do P420', {
    coords: { lat: -22.9048, lng: -43.1122 },
  }),
  makeLab('lab-forum', 'Clínica Forum', ['Niterói'], PORTO_FROM_P420, 'Atende a partir do P420', {
    coords: { lat: -22.8975, lng: -43.1208 },
  }),
  makeLab('lab-doppler', 'Doppler Diag. em Medicina', ['Niterói'], PORTO_FROM_P420, 'Atende a partir do P420', {
    coords: { lat: -22.9058, lng: -43.1116 },
  }),
  makeLab('lab-usom', 'Usom Ultrassonografia', ['Niterói'], PORTO_FROM_P420, 'Atende a partir do P420', {
    coords: { lat: -22.9039, lng: -43.1095 },
  }),
  makeLab('lab-oswaldo-cruz-nit', 'Laboratório Oswaldo Cruz', ['Niterói', 'São Gonçalo'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-pascoto', 'Laboratório Pascoto', ['São Gonçalo'], PORTO_FROM_P420, 'Atende a partir do P420'),
  makeLab('lab-ma-fontes', 'M.A Fontes Serv. Médicos e Radiolog. Alcântara', ['São Gonçalo'], PORTO_FROM_P420, 'Atende a partir do P420'),

  // =========================================================================
  // 5F. LABORATÓRIOS CITADOS NO RODAPÉ DO PDF SEM "X" MARCADO NAS COLUNAS
  // =========================================================================
  makeLab(
    'lab-alta-botafogo',
    'Alta Botafogo',
    ['Rio de Janeiro'],
    [],
    'Citado no rodapé de laboratórios do PDF sem "X" marcado nas colunas exibidas — confirme cobertura diretamente na rede oficial da Porto Saúde.',
    { isUnmarkedInPdf: true, aliases: ['Alta Diagnósticos Botafogo'], coords: { lat: -22.9498, lng: -43.1848 } }
  ),
  makeLab(
    'lab-alta-leblon',
    'Alta Leblon Diagnósticos',
    ['Rio de Janeiro'],
    [],
    'Citado no rodapé de laboratórios do PDF sem "X" marcado nas colunas exibidas — confirme cobertura diretamente na rede oficial da Porto Saúde.',
    { isUnmarkedInPdf: true, aliases: ['Alta Diagnósticos Leblon'], coords: { lat: -22.9841, lng: -43.2232 } }
  ),

  // =========================================================================
  // 6. OUTROS ESTADOS — URGÊNCIA/EMERGÊNCIA NACIONAL + HOSPITAIS LISTADOS (22 UNIDADES)
  // =========================================================================
  {
    id: 'porto-br-aracaju',
    name: 'Clínica Renascença',
    city: 'Aracaju',
    cities: ['Aracaju'],
    state: 'SE',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-belem',
    name: 'H. Porto Dias',
    aliases: ['Hospital Porto Dias'],
    city: 'Belém',
    cities: ['Belém'],
    state: 'PA',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-bh',
    name: 'H. Madre Teresa',
    aliases: ['Hospital Madre Teresa'],
    city: 'Belo Horizonte',
    cities: ['Belo Horizonte'],
    state: 'MG',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-blumenau',
    name: 'H. Santa Isabel',
    aliases: ['Hospital Santa Isabel Blumenau'],
    city: 'Blumenau',
    cities: ['Blumenau'],
    state: 'SC',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-campo-grande',
    name: 'H. Cassems Unidade de Campo Grande',
    aliases: ['Hospital Cassems'],
    city: 'Campo Grande',
    cities: ['Campo Grande'],
    state: 'MS',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-curitiba',
    name: 'H. Nossa Senhora das Graças',
    aliases: ['Hospital Nossa Senhora das Graças'],
    city: 'Curitiba',
    cities: ['Curitiba'],
    state: 'PR',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-fortaleza',
    name: 'Otoclínica',
    city: 'Fortaleza',
    cities: ['Fortaleza'],
    state: 'CE',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-goiania',
    name: 'Instituto de Neurologia de Goiânia',
    city: 'Goiânia',
    cities: ['Goiânia'],
    state: 'GO',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-ilheus',
    name: 'H. São José',
    aliases: ['Hospital São José Ilhéus'],
    city: 'Ilhéus',
    cities: ['Ilhéus'],
    state: 'BA',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-maceio',
    name: 'H. Veredas',
    aliases: ['Hospital Veredas'],
    city: 'Maceió',
    cities: ['Maceió'],
    state: 'AL',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-manaus',
    name: 'H. Adventista de Manaus',
    aliases: ['Hospital Adventista de Manaus'],
    city: 'Manaus',
    cities: ['Manaus'],
    state: 'AM',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-natal-esho',
    name: 'Esho',
    city: 'Natal',
    cities: ['Natal'],
    state: 'RN',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-natal-promater',
    name: 'H. Promater',
    aliases: ['Hospital Promater'],
    city: 'Natal',
    cities: ['Natal'],
    state: 'RN',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-palmas',
    name: 'HE Mat. Cristo Rei',
    aliases: ['Hospital e Maternidade Cristo Rei'],
    city: 'Palmas',
    cities: ['Palmas'],
    state: 'TO',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'MAT', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-porto-alegre',
    name: 'H. Divina Providência',
    aliases: ['Hospital Divina Providência'],
    city: 'Porto Alegre',
    cities: ['Porto Alegre'],
    state: 'RS',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-porto-velho',
    name: 'H. 9 de Julho de Rondônia',
    aliases: ['Hospital 9 de Julho Porto Velho'],
    city: 'Porto Velho',
    cities: ['Porto Velho'],
    state: 'RO',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-recife',
    name: 'Real Hospital Português',
    city: 'Recife',
    cities: ['Recife'],
    state: 'PE',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-salvador',
    name: 'H. Cidade',
    aliases: ['Hospital da Cidade Salvador'],
    city: 'Salvador',
    cities: ['Salvador'],
    state: 'BA',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-sao-luis',
    name: 'H. Guarás',
    aliases: ['Hospital Guarás'],
    city: 'São Luís',
    cities: ['São Luís'],
    state: 'MA',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-sousa',
    name: 'Sociedade Hospitalar Gadelha de Oliveira',
    city: 'Sousa',
    cities: ['Sousa'],
    state: 'PB',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-teresina',
    name: 'H. Rio Poty',
    aliases: ['Hospital Rio Poty'],
    city: 'Teresina',
    cities: ['Teresina'],
    state: 'PI',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['HG', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
  {
    id: 'porto-br-vitoria',
    name: 'Maternidade Santa Úrsula',
    city: 'Vitória',
    cities: ['Vitória'],
    state: 'ES',
    regionGroups: ['outros_estados'],
    category: 'hospital_pronto_socorro',
    specialties: ['MAT', 'PS'],
    hasEmergency: true,
    plans: PORTO_ALL_PLANS,
    note: 'Urgência e Emergência Nacional — unidade de referência listada no PDF',
  },
];

/**
 * Catálogo Multioperadora da Seção de Rede, Emergências e Especialidades.
 * Novas operadoras podem ser acopladas aqui com a mesma interface OperatorNetworkDataset.
 */
export const NETWORK_OPERATORS_DATA: OperatorNetworkDataset[] = [
  {
    id: 'porto_saude',
    name: 'Porto Saúde',
    ansRegister: 'ANS nº 00058-2',
    documentReference: 'Rede de Atendimento Porto Saúde (Junho/25 – V2)',
    status: 'active',
    brandColor: '#004691',
    nationalEmergencyNotice:
      'Urgência e emergência disponíveis em todos os estados do Brasil pelos canais oficiais da Porto Saúde (Portal do Cliente, App Porto Saúde, Site e Central 24h via SMS / Chatbot), além dos hospitais de referência listados abaixo.',
    plans: [
      {
        id: 'P220',
        code: 'P220',
        label: 'P220 / P220 EMP',
        aliases: ['P220', 'P220 EMP', 'P220Q', 'P220 Q', 'P220 EMP Q'],
        tierDescription: 'Linha de entrada com ampla rede hospitalar e laboratorial (inclui variação P220Q / P220 EMP Q)',
        roomVariationNote:
          'Tem o plano P220Q ou P220 EMP Q? A letra "Q" significa acomodação em Quarto Privativo (Apartamento) nas internações — diferente de Enfermaria (quarto compartilhado). A rede de hospitais, emergências e exames é a mesma desta linha P220.',
      },
      {
        id: 'P320',
        code: 'P320',
        label: 'P320 / P320 EMP',
        aliases: ['P320', 'P320 EMP', 'P320Q', 'P320 Q', 'P320 EMP Q'],
        tierDescription: 'Rede intermediária com hospitais e laboratórios adicionais',
        roomVariationNote:
          'Variações com a letra "Q" (ex.: P320Q) indicam internação em Quarto Privativo (Apartamento), mantendo a mesma rede credenciada da linha P320.',
      },
      {
        id: 'P420',
        code: 'P420',
        label: 'P420 / P420 EMP',
        aliases: ['P420', 'P420 EMP', 'P420Q', 'P420 Q', 'P420 EMP Q'],
        tierDescription: 'Rede executiva ampliada com hospitais de alta complexidade',
        roomVariationNote:
          'Variações com a letra "Q" (ex.: P420Q) indicam internação em Quarto Privativo (Apartamento), mantendo a mesma rede credenciada da linha P420.',
      },
      {
        id: 'P520',
        code: 'P520',
        label: 'P520 / P520 EMP / P520 EMP Q2',
        aliases: ['P520', 'P520 EMP', 'P520Q', 'P520 Q', 'P520 EMP Q', 'P520 EMP Q2'],
        tierDescription: 'Linha superior com prontos-atendimentos exclusivos e rede ampliada',
        roomVariationNote:
          'Na linha P520 EMP Q2, a letra "Q" indica acomodação em Quarto Privativo (Apartamento) — diferente de Enfermaria — com acesso à rede desta linha.',
      },
    ],
    units: PORTO_SAUDE_UNITS,
  },
  BRADESCO_SAUDE_DATASET,
];

/**
 * Retorna as modalidades/especialidades exatas cobertas por uma unidade para o plano selecionado.
 */
export function getUnitSpecialtiesForPlan(unit: NetworkUnit, planId: string): SpecialtyKey[] {
  if (unit.planSpecialties && unit.planSpecialties[planId]) {
    return unit.planSpecialties[planId];
  }
  return unit.specialties;
}

/**
 * Retorna se a unidade oferece Pronto-Socorro / Emergência especificamente no plano selecionado.
 */
export function unitHasEmergencyForPlan(unit: NetworkUnit, planId: string): boolean {
  if (unit.planSpecialties && unit.planSpecialties[planId]) {
    return unit.planSpecialties[planId].some((k) => SPECIALTY_CATALOG[k].isEmergency);
  }
  return unit.hasEmergency;
}

/**
 * Helper para extrair lista ordenada de cidades cobertas em um grupo regional de uma operadora.
 */
export function getCitiesForRegionGroup(
  operator: OperatorNetworkDataset,
  regionGroup: RegionGroupKey | 'all'
): Array<{ city: string; state: string }> {
  const seen = new Map<string, { city: string; state: string }>();

  for (const unit of operator.units) {
    if (regionGroup !== 'all' && !unit.regionGroups.includes(regionGroup)) {
      continue;
    }
    for (const c of unit.cities) {
      if (regionGroup === 'niteroi' && c !== 'Niterói') continue;
      if (regionGroup === 'rio_de_janeiro' && c !== 'Rio de Janeiro') continue;
      if (regionGroup === 'sao_goncalo' && c !== 'São Gonçalo') continue;
      if (
        regionGroup === 'demais_rj' &&
        (c === 'Niterói' || c === 'Rio de Janeiro' || c === 'São Gonçalo')
      ) {
        continue;
      }
      const key = `${c}-${unit.state}`;
      if (!seen.has(key)) {
        seen.set(key, { city: c, state: unit.state });
      }
    }
  }

  return Array.from(seen.values()).sort((a, b) => a.city.localeCompare(b.city, 'pt-BR'));
}

/**
 * Normaliza strings removendo acentos para busca tolerante a erros de digitação.
 */
export function normalizeText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Calcula distância em quilômetros entre duas coordenadas geográficas (fórmula de Haversine).
 */
export function calculateDistanceKm(a: GeoCoords, b: GeoCoords): number {
  const R = 6371; // Raio médio da Terra em km
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

/**
 * Formata distância em português amigável (ex.: "650 m" ou "2,4 km").
 */
export function formatDistanceKm(km: number): string {
  if (km < 1) {
    return `${Math.max(50, Math.round(km * 1000))} m`;
  }
  return `${km.toFixed(1).replace('.', ',')} km`;
}

/**
 * Gera link discreto de rota no Google Maps para uma unidade.
 */
export function buildGoogleMapsRouteUrl(unit: NetworkUnit, preferredCity?: string): string {
  const targetCity =
    preferredCity && preferredCity !== 'all' && unit.cities.includes(preferredCity)
      ? preferredCity
      : unit.cities[0] || unit.city;
  const destination = `${unit.name}, ${targetCity} - ${unit.state}, Brasil`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
