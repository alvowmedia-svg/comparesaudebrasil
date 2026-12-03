/**
 * Base modular da Bradesco Saúde (Referência: setembro/2026 — Estado do Rio de Janeiro)
 * para a seção multioperadora de Rede Referenciada, Emergências e Especialidades.
 *
 * Fidelidade estrita à tabela oficial fornecida:
 * - 12 colunas de planos/acomodações (Efetivo, Efetivo Plus, Flex, Ideal, Nacional II, Nacional III, Nacional Plus e Premium).
 * - Modalidades traduzidas em linguagem simples: H, P.S, M, A e HDIA (nunca sigla solta na interface).
 * - "—" significa que a unidade não atende aquele plano/acomodação no recorte da tabela.
 */

import type {
  GeoCoords,
  NetworkPlanOption,
  NetworkUnit,
  OperatorNetworkDataset,
  RegionGroupKey,
  SpecialtyKey,
} from './redeReferenciadaData';

export const BRADESCO_PLAN_IDS = [
  'efetivo-enf',
  'efetivo-qto',
  'efetivo-plus-enf',
  'efetivo-plus-qto',
  'flex-enf',
  'flex-qto',
  'ideal-enf',
  'ideal-qto',
  'nacional-ii',
  'nacional-iii',
  'nacional-plus',
  'premium',
] as const;

export const BRADESCO_PLANS: NetworkPlanOption[] = [
  {
    id: 'efetivo-enf',
    code: 'Ef-Enf',
    label: 'Efetivo — Enfermaria',
    aliases: ['Ef-Enf', 'Efetivo Enfermaria', 'Efetivo Enf'],
    tierDescription: 'Acomodação em Enfermaria (quarto coletivo conforme contrato)',
    roomVariationNote:
      'Enfermaria (Enf): acomodação em quarto coletivo nas internações conforme contrato.',
  },
  {
    id: 'efetivo-qto',
    code: 'Ef-Qto',
    label: 'Efetivo — Quarto',
    aliases: ['Ef-Qto', 'Efetivo Quarto', 'Efetivo Qto', 'Efetivo Q', 'Efetivo Apartamento'],
    tierDescription: 'Acomodação em Quarto privativo / apartamento conforme contrato',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
  {
    id: 'efetivo-plus-enf',
    code: 'EfP-Enf',
    label: 'Efetivo Plus — Enfermaria',
    aliases: ['EfP-Enf', 'Efetivo Plus Enfermaria', 'Efetivo Plus Enf'],
    tierDescription: 'Acomodação em Enfermaria (quarto coletivo conforme contrato)',
    roomVariationNote:
      'Enfermaria (Enf): acomodação em quarto coletivo nas internações conforme contrato.',
  },
  {
    id: 'efetivo-plus-qto',
    code: 'EfP-Qto',
    label: 'Efetivo Plus — Quarto',
    aliases: [
      'EfP-Qto',
      'Efetivo Plus Quarto',
      'Efetivo Plus Qto',
      'Efetivo Plus Q',
      'Efetivo Plus Apartamento',
    ],
    tierDescription: 'Acomodação em Quarto privativo / apartamento conforme contrato',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
  {
    id: 'flex-enf',
    code: 'Flex-Enf',
    label: 'Flex — Enfermaria',
    aliases: ['Flex-Enf', 'Flex Enfermaria', 'Flex Enf'],
    tierDescription: 'Acomodação em Enfermaria (quarto coletivo conforme contrato)',
    roomVariationNote:
      'Enfermaria (Enf): acomodação em quarto coletivo nas internações conforme contrato.',
  },
  {
    id: 'flex-qto',
    code: 'Flex-Qto',
    label: 'Flex — Quarto',
    aliases: ['Flex-Qto', 'Flex Quarto', 'Flex Qto', 'Flex Q', 'Flex Apartamento'],
    tierDescription: 'Acomodação em Quarto privativo / apartamento conforme contrato',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
  {
    id: 'ideal-enf',
    code: 'Id-Enf',
    label: 'Ideal — Enfermaria',
    aliases: ['Id-Enf', 'Ideal Enfermaria', 'Ideal Enf'],
    tierDescription: 'Acomodação em Enfermaria (quarto coletivo conforme contrato)',
    roomVariationNote:
      'Enfermaria (Enf): acomodação em quarto coletivo nas internações conforme contrato.',
  },
  {
    id: 'ideal-qto',
    code: 'Id-Qto',
    label: 'Ideal — Quarto',
    aliases: ['Id-Qto', 'Ideal Quarto', 'Ideal Qto', 'Ideal Q', 'Ideal Apartamento'],
    tierDescription: 'Acomodação em Quarto privativo / apartamento conforme contrato',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
  {
    id: 'nacional-ii',
    code: 'NacII',
    label: 'Nacional II — Enfermaria',
    aliases: ['NacII', 'Nacional II', 'Nacional 2', 'Nacional II Enfermaria'],
    tierDescription: 'Linha Nacional com acomodação em Enfermaria (quarto coletivo conforme contrato)',
    roomVariationNote:
      'Enfermaria (Enf): acomodação em quarto coletivo nas internações conforme contrato.',
  },
  {
    id: 'nacional-iii',
    code: 'NacIII',
    label: 'Nacional III — Quarto',
    aliases: ['NacIII', 'Nacional III', 'Nacional 3', 'Nacional III Quarto', 'Nacional III Q'],
    tierDescription: 'Linha Nacional com acomodação em Quarto privativo / apartamento',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
  {
    id: 'nacional-plus',
    code: 'NacPlus',
    label: 'Nacional Plus — Quarto',
    aliases: ['NacPlus', 'Nacional Plus', 'Nacional Plus Quarto', 'Nacional Plus Q'],
    tierDescription: 'Linha Nacional Plus com acomodação em Quarto privativo / apartamento',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
  {
    id: 'premium',
    code: 'Premium',
    label: 'Premium — Quarto',
    aliases: ['Premium', 'Bradesco Premium', 'Premium Quarto', 'Premium Q'],
    tierDescription: 'Linha máxima com acomodação em Quarto privativo / apartamento',
    roomVariationNote:
      'Quarto (Qto / Q): acomodação em quarto privativo (apartamento) nas internações conforme contrato.',
  },
];

const CITY_DISPLAY_MAP: Record<string, string> = {
  'ANGRA DOS REIS': 'Angra dos Reis',
  ARARUAMA: 'Araruama',
  'BARRA DO PIRAI': 'Barra do Piraí',
  'BARRA MANSA': 'Barra Mansa',
  'BELFORD ROXO': 'Belford Roxo',
  'BOM JESUS DO ITABAPOANA': 'Bom Jesus do Itabapoana',
  'CABO FRIO': 'Cabo Frio',
  'CAMPOS DOS GOYTACAZES': 'Campos dos Goytacazes',
  CANTAGALO: 'Cantagalo',
  CARMO: 'Carmo',
  'DUQUE DE CAXIAS': 'Duque de Caxias',
  GUAPIMIRIM: 'Guapimirim',
  ITABORAI: 'Itaboraí',
  ITAGUAI: 'Itaguaí',
  ITAOCARA: 'Itaocara',
  ITAPERUNA: 'Itaperuna',
  MACAE: 'Macaé',
  MARICA: 'Maricá',
  MESQUITA: 'Mesquita',
  MIRACEMA: 'Miracema',
  NILOPOLIS: 'Nilópolis',
  NITEROI: 'Niterói',
  'NOVA FRIBURGO': 'Nova Friburgo',
  'NOVA IGUACU': 'Nova Iguaçu',
  PARACAMBI: 'Paracambi',
  'PARAIBA DO SUL': 'Paraíba do Sul',
  PETROPOLIS: 'Petrópolis',
  PIRAI: 'Piraí',
  RESENDE: 'Resende',
  'RIO BONITO': 'Rio Bonito',
  'RIO DAS OSTRAS': 'Rio das Ostras',
  'RIO DE JANEIRO': 'Rio de Janeiro',
  'SANTO ANTONIO DE PADUA': 'Santo Antônio de Pádua',
  'SAO FIDELIS': 'São Fidélis',
  'SAO GONCALO': 'São Gonçalo',
  'SAO JOAO DE MERITI': 'São João de Meriti',
  'SAO PEDRO DA ALDEIA': 'São Pedro da Aldeia',
  TERESOPOLIS: 'Teresópolis',
  'TRES RIOS': 'Três Rios',
  VASSOURAS: 'Vassouras',
  'VOLTA REDONDA': 'Volta Redonda',
};

const SPECIAL_ATTENTION_UNITS = new Set<string>([
  'CLINICA DA GAVEA',
  'CASA SAUDE NS DA GLORIA',
  'HOSPITAL MACAE',
  'HOSPITAL SERRANO',
  'HOSPITAL SAO VICENTE DE PAULO',
]);

const SPECIAL_ATTENTION_NOTE =
  'Atenção: esta unidade possui células vazias em algumas acomodações no resumo da tabela. Caso precise confirmar acomodação específica (Enfermaria ou Quarto), confira também na rede oficial em bradescosaude.com.br > Busca de referenciados.';

/**
 * Coordenadas conhecidas para cálculo preciso de distância em km (Haversine)
 * priorizando Niterói, Rio de Janeiro, São Gonçalo e principais polos do RJ.
 */
const BRADESCO_KNOWN_COORDS: Record<string, GeoCoords> = {
  // Niterói
  'CHN (alias: HOSPITAL DE CLINICAS DE NITEROI)': { lat: -22.8936, lng: -43.1186 },
  'HOSPITAL ICARAI': { lat: -22.8962, lng: -43.1128 },
  'HOSP DE OLHOS STA BEATRIZ': { lat: -22.8946, lng: -43.1194 },
  'HOSPITAL CLINICAS ALAMEDA': { lat: -22.8856, lng: -43.0956 },
  'CENTRO HOSPITALAR SAO LUCAS': { lat: -22.8943, lng: -43.1202 },
  'CLINICA INFANTIL DR ANTONIO AZIZ LT': { lat: -22.9041, lng: -43.1095 },
  'HOSPITAL DE OLHOS NITEROI': { lat: -22.8952, lng: -43.1165 },
  'INST OFTALMOLOGIA NITEROI': { lat: -22.9035, lng: -43.1114 },
  'NITEROI D OR': { lat: -22.9001, lng: -43.1072 },
  'CLIPE CLINICA PEDIATRICA': { lat: -22.9056, lng: -43.1105 },
  'I DE UROLOGIA E NEFROLOGIA': { lat: -22.8948, lng: -43.1179 },
  'MATERNIDADE SAO FRANCISCO': { lat: -22.9173, lng: -43.0962 },
  'CASA SAUDE E MAT STA MARTHA': { lat: -22.8998, lng: -43.1003 },
  'CASA SAUDE N S AUXILIADORA': { lat: -22.8984, lng: -43.1045 },
  'OFTALMOCLINICA ICARAI': { lat: -22.9059, lng: -43.1112 },
  'CLINICA PATER LTDA': { lat: -22.9038, lng: -43.1108 },
  // São Gonçalo
  'HOSPITAL E CLINICA SÃO GONÇALO': { lat: -22.8268, lng: -43.0537 },
  SAMCORDIS: { lat: -22.8235, lng: -43.0522 },
  'CLINICA SANTA TEREZINHA': { lat: -22.8251, lng: -43.0564 },
  'H. OLHOS SAO GONCALO': { lat: -22.8244, lng: -43.0548 },
  // Rio de Janeiro (Capital)
  'CLINICA PERINATAL BARRA': { lat: -22.9992, lng: -43.3594 },
  'PERINATAL BARRA': { lat: -22.9992, lng: -43.3594 },
  'HOSP CLINICAS RIO MAR BARRA': { lat: -23.0014, lng: -43.3478 },
  'HOSPITAL BARRA D OR': { lat: -22.9996, lng: -43.3542 },
  'HOSPITAL BARRA DOR II': { lat: -22.9991, lng: -43.3536 },
  'HOSPITAL OFTALMOLOGICO DA BARRA': { lat: -23.0008, lng: -43.3515 },
  'HOSPITAL SAMARITANO BARRA': { lat: -22.9985, lng: -43.3578 },
  'HOSPITAL VITORIA': { lat: -22.9998, lng: -43.3568 },
  'UNIMED RIO EMPREENDIMENTOS MED E HOSPITALARES': { lat: -22.9762, lng: -43.3945 },
  'HOSPITAL BANGU': { lat: -22.8762, lng: -43.4654 },
  'HOSPITAL DE CLINICAS SAO MATHEUS': { lat: -22.8758, lng: -43.4659 },
  'HOSPITAL CASA SAO BERNARDO': { lat: -23.0021, lng: -43.3623 },
  'CLIN CIRURGICA STA BARBARA': { lat: -22.9511, lng: -43.1835 },
  'HOSPITAL E MATERNIDADE SANTA LUCIA': { lat: -22.9493, lng: -43.1851 },
  'HOSPITAL PRO CARDIACO': { lat: -22.9542, lng: -43.1916 },
  'HOSPITAL PRO CRIANCA JUTTA BATISTA': { lat: -22.9531, lng: -43.1924 },
  'HOSPITAL SAMARITANO': { lat: -22.9478, lng: -43.1912 },
  'IBOL BOTAFOGO': { lat: -22.9514, lng: -43.1831 },
  'POLICLINICA DE BOTAFOGO': { lat: -22.9519, lng: -43.1822 },
  'HOSPITAL ADVENTISTA SILVESTRE': { lat: -22.9412, lng: -43.2018 },
  'HOSPITAL NORTE DOR': { lat: -22.8856, lng: -43.2839 },
  'HOSPITAL COPA D OR': { lat: -22.9675, lng: -43.1869 },
  'HOSPITAL COPA DOR STAR': { lat: -22.9672, lng: -43.1864 },
  'HOSPITAL SAO LUCAS': { lat: -22.9665, lng: -43.1846 },
  'CASA DE SAUDE N S CARMO': { lat: -22.9041, lng: -43.5608 },
  'HOSPITAL DI CAMP': { lat: -22.9035, lng: -43.5593 },
  'HOSPITAL OESTE D OR': { lat: -22.9062, lng: -43.5621 },
  'AMERICAN COR': { lat: -22.9278, lng: -43.2355 },
  'HOSPITAL INTERMEDICA JACAREPAGUA': { lat: -22.9242, lng: -43.3741 },
  'HOSPITAL RIOS D OR': { lat: -22.9364, lng: -43.3418 },
  'CLINICA DA GAVEA': { lat: -22.9765, lng: -43.2329 },
  'CLINICA SAO VICENTE': { lat: -22.9746, lng: -43.2345 },
  'HOSPITAL GLORIA D OR': { lat: -22.9218, lng: -43.1774 },
  'HOSPITAL CASA MENSSANA': { lat: -22.9508, lng: -43.1892 },
  'HOSPITAL CLINICA GRAJAU': { lat: -22.9221, lng: -43.2647 },
  'CASA DE SAUDE SAO JOSE': { lat: -22.9565, lng: -43.1982 },
  'HOSPITAL QUALI IPANEMA': { lat: -22.9838, lng: -43.2046 },
  'HOSPITAL DE IRAJA': { lat: -22.8384, lng: -43.3248 },
  PROCOR: { lat: -22.9516, lng: -43.1859 },
  'CASA SAUDE PINHEIRO MACHADO': { lat: -22.9355, lng: -43.1864 },
  'HOSPITAL RIO LARANJEIRAS': { lat: -22.9334, lng: -43.1872 },
  'HOSP ISRAELITA ALBERT SABIN': { lat: -22.9146, lng: -43.2305 },
  'HOSPITAL DR BADIM': { lat: -22.9182, lng: -43.2268 },
  'HOSPITAL MARCOS MORAES': { lat: -22.9025, lng: -43.2812 },
  'HOSPITAL PSTEUR': { lat: -22.9022, lng: -43.2788 },
  'HOSP DE CLINICAS DR BALBINO': { lat: -22.8632, lng: -43.2614 },
  'CLINICA SAO LOURENCO': { lat: -22.8781, lng: -43.4682 },
  'HOSPITAL CASA DE PORTUGAL': { lat: -22.9212, lng: -43.2102 },
  'HOSPITAL QUINTA D OR': { lat: -22.9056, lng: -43.2228 },
  CEMERU: { lat: -22.9188, lng: -43.6845 },
  'HOSPITAL DE CLIN SANTA CRUZ': { lat: -22.9195, lng: -43.6861 },
  'CASA DE SAUDE SAINT ROMAN': { lat: -22.9522, lng: -43.1886 },
  'HOSP DE CLIN DE JACAREPAGUA': { lat: -22.9234, lng: -43.3728 },
  'HOSPITAL ILHA DO GOVERNADOR': { lat: -22.8058, lng: -43.2046 },
  'CASA DE S SANTA THEREZINHA': { lat: -22.9235, lng: -43.2268 },
  'HOSP SAO FRANCISCO NA PROVIDENCIA DE DEUS': { lat: -22.9295, lng: -43.2398 },
  'HOSPITAL CASA EVANGELICO': { lat: -22.9293, lng: -43.2371 },
  'HOSPITAL SAO VICENTE DE PAULO': { lat: -22.9271, lng: -43.2319 },
  PRONTOBABY: { lat: -22.9241, lng: -43.2314 },
  // Polos do Interior / Baixada
  'HOSPITAL DANIEL LIPP': { lat: -22.7862, lng: -43.3119 },
  'HOSPITAL MARIO LIONI': { lat: -22.7894, lng: -43.3075 },
  'HOSPITAL CAXIAS DOR': { lat: -22.7921, lng: -43.3025 },
  'HOSPITAL SANTA TERESA': { lat: -22.5078, lng: -43.1755 },
  'Hospital da FOA - HFOA': { lat: -22.5194, lng: -44.0958 },
  HINJA: { lat: -22.5214, lng: -44.1072 },
  'HOSPITAL SANTA CECILIA': { lat: -22.5172, lng: -44.1045 },
};

const DISPLAY_AND_ALIASES: Record<string, { displayName: string; aliases: string[] }> = {
  'CHN (alias: HOSPITAL DE CLINICAS DE NITEROI)': {
    displayName: 'Hospital de Clínicas de Niterói (CHN)',
    aliases: ['CHN', 'HCN', 'Hospital de Clínicas de Niterói', 'Complexo Hospitalar de Niterói'],
  },
  'HOSPITAL E CLINICA SÃO GONÇALO': {
    displayName: 'Hospital e Clínica São Gonçalo (HCSG)',
    aliases: ['HCSG', 'Hospital São Gonçalo', 'Hospital e Clínica São Gonçalo'],
  },
  'Hospital da FOA - HFOA': {
    displayName: 'Hospital da FOA (HFOA)',
    aliases: ['HFOA', 'Hospital da FOA', 'FOA'],
  },
  'HOSPITAL PSTEUR': {
    displayName: 'Hospital Pasteur',
    aliases: ['HOSPITAL PSTEUR', 'Pasteur', 'Pasteur Méier'],
  },
  'NITEROI D OR': {
    displayName: "Niterói D'Or",
    aliases: ['NITEROI D OR', 'Hospital Niterói DOr', 'Rede Dor Niterói'],
  },
  'HOSPITAL BARRA D OR': {
    displayName: "Hospital Barra D'Or",
    aliases: ['HOSPITAL BARRA D OR', 'Barra Dor', 'Rede Dor Barra'],
  },
  'HOSPITAL BARRA DOR II': {
    displayName: "Hospital Barra D'Or II",
    aliases: ['HOSPITAL BARRA DOR II', 'Barra Dor II'],
  },
  'HOSPITAL COPA D OR': {
    displayName: "Hospital Copa D'Or",
    aliases: ['HOSPITAL COPA D OR', 'Copa Dor'],
  },
  'HOSPITAL COPA DOR STAR': {
    displayName: "Hospital Copa Star (Copa D'Or Star)",
    aliases: ['HOSPITAL COPA DOR STAR', 'Copa Star', 'Copa Dor Star'],
  },
  'HOSPITAL QUINTA D OR': {
    displayName: "Hospital Quinta D'Or",
    aliases: ['HOSPITAL QUINTA D OR', 'Quinta Dor'],
  },
  'HOSPITAL RIOS D OR': {
    displayName: "Hospital Rios D'Or",
    aliases: ['HOSPITAL RIOS D OR', 'Rios Dor'],
  },
  'HOSPITAL NORTE DOR': {
    displayName: "Hospital Norte D'Or",
    aliases: ['HOSPITAL NORTE DOR', 'Norte Dor'],
  },
  'HOSPITAL OESTE D OR': {
    displayName: "Hospital Oeste D'Or",
    aliases: ['HOSPITAL OESTE D OR', 'Oeste Dor'],
  },
  'HOSPITAL GLORIA D OR': {
    displayName: "Hospital Glória D'Or",
    aliases: ['HOSPITAL GLORIA D OR', 'Glória Dor'],
  },
  'HOSPITAL CAXIAS DOR': {
    displayName: "Hospital Caxias D'Or",
    aliases: ['HOSPITAL CAXIAS DOR', 'Caxias Dor'],
  },
  'HOSPITAL PRO CARDIACO': {
    displayName: 'Hospital Pró-Cardíaco',
    aliases: ['HOSPITAL PRO CARDIACO', 'Pró-Cardíaco', 'Pro Cardiaco'],
  },
  'HOSPITAL ICARAI': {
    displayName: 'Hospital Icaraí',
    aliases: ['HOSPITAL ICARAI', 'Icaraí'],
  },
  'HOSP DE OLHOS STA BEATRIZ': {
    displayName: 'Hospital de Olhos Santa Beatriz',
    aliases: ['HOSP DE OLHOS STA BEATRIZ', 'Santa Beatriz'],
  },
  'HOSPITAL CLINICAS ALAMEDA': {
    displayName: 'Hospital de Clínicas Alameda',
    aliases: ['HOSPITAL CLINICAS ALAMEDA', 'Alameda'],
  },
  'CENTRO HOSPITALAR SAO LUCAS': {
    displayName: 'Centro Hospitalar São Lucas',
    aliases: ['CENTRO HOSPITALAR SAO LUCAS', 'São Lucas Niterói'],
  },
  'CLIPE CLINICA PEDIATRICA': {
    displayName: 'CLIPE Clínica Pediátrica',
    aliases: ['CLIPE', 'CLIPE CLINICA PEDIATRICA'],
  },
  'CASA SAUDE E MAT STA MARTHA': {
    displayName: 'Casa de Saúde e Maternidade Santa Martha',
    aliases: ['CASA SAUDE E MAT STA MARTHA', 'Santa Martha'],
  },
  'MATERNIDADE SAO FRANCISCO': {
    displayName: 'Maternidade São Francisco',
    aliases: ['MATERNIDADE SAO FRANCISCO', 'São Francisco'],
  },
  'CASA DE SAUDE E MATSANTA MONICA': {
    displayName: 'Casa de Saúde e Maternidade Santa Mônica',
    aliases: ['CASA DE SAUDE E MATSANTA MONICA', 'Santa Mônica'],
  },
};

type RawBradescoRow = [string, string, readonly string[]];

// Base verbatim das 12 colunas:
// [Ef-Enf, Ef-Qto, EfP-Enf, EfP-Qto, Flex-Enf, Flex-Qto, Id-Enf, Id-Qto, NacII, NacIII, NacPlus, Premium]
const BRADESCO_RAW_ROWS: RawBradescoRow[] = [
  ['ANGRA DOS REIS', 'HOSP UNIMED VOLTA REDONDA - UNIDADE LITORAL', ['—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['ANGRA DOS REIS', 'HOSPITAL DE PRAIA BRAVA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['ARARUAMA', 'HC LAGOS', ['H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['BARRA DO PIRAI', 'ANTONIO F FILHOS CLIN MED', ['—', '—', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['BARRA DO PIRAI', 'SANTA CASA', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['BARRA DO PIRAI', 'HOSP E MATER MARIA NAZARE', ['H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['BARRA MANSA', 'CASA CL DE ATENCAO A SAUDE AMPLIADA', ['—', '—', '—', '—', '—', '—', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['BARRA MANSA', 'CASA DE SAUDE SANTA MARIA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['BARRA MANSA', 'INTENSIBARRA', ['H', 'H', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['BARRA MANSA', 'STA CASA DE MIS BARRA MANSA', ['H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['BELFORD ROXO', 'CASA SAUDE NS DA GLORIA', ['H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', '—', '—', '—', '—', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['BOM JESUS DO ITABAPOANA', 'HOSP SAO VICENTE DE PAULO', ['H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['CABO FRIO', 'CLINERP', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['CABO FRIO', 'CLINICA SANTA HELENA', ['H', 'H', 'H', 'H', 'H/P.S', 'H/P.S', 'H', 'H', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['CABO FRIO', 'HOSPITAL SANTA IZABEL', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['CAMPOS DOS GOYTACAZES', 'CENTROCOR SERV MED', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['CAMPOS DOS GOYTACAZES', 'CEPLIN', ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['CAMPOS DOS GOYTACAZES', 'CLINICA LILIA NEVES', ['H/M', 'H/M', 'H/M', 'H/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['CAMPOS DOS GOYTACAZES', 'HOSP ESCOLA ALVARO ALVIM', ['H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['CAMPOS DOS GOYTACAZES', 'HOSPITAL DR BEDA', ['H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['CAMPOS DOS GOYTACAZES', 'HOSPITAL DR.BEDA', ['H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['CAMPOS DOS GOYTACAZES', 'PAPE', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['CAMPOS DOS GOYTACAZES', 'PRONTO CARDIO', ['H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['CAMPOS DOS GOYTACAZES', 'SOC PORTUGUESA BENEF CAMPOS', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['CAMPOS DOS GOYTACAZES', 'HOSPITAL NURSING CARE', ['H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA']],
  ['CAMPOS DOS GOYTACAZES', 'AFAMCI', ['H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['CAMPOS DOS GOYTACAZES', 'CAD', ['—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['CAMPOS DOS GOYTACAZES', 'CLINICA SANTA MARIA', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['CAMPOS DOS GOYTACAZES', 'NOVOS RUMOS SAUDE MENTAL VILA VERDE', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['CANTAGALO', 'HOSPITAL DE CANTAGALO', ['H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['CARMO', 'HOSP NOSSA SENHORA DO CARMO', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['DUQUE DE CAXIAS', 'HOSPITAL DANIEL LIPP', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['DUQUE DE CAXIAS', 'HOSPITAL MARIO LIONI', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['DUQUE DE CAXIAS', 'HOSPITAL CAXIAS DOR', ['—', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['DUQUE DE CAXIAS', 'HOSP CLINICAS S VICENTE', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['GUAPIMIRIM', 'CLINICA ESPACO VILLAGE', ['H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['ITABORAI', 'HOSPITAL ADVENTISTA SILVESTRE', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['ITAGUAI', 'GRUPO CEMERU SAUDE HOSP ITAGUAI', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['ITAGUAI', 'HOSPITAL UNIMED COSTA VERDE', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['ITAOCARA', 'CASA DE SAUDE JOAO XXIII', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['ITAPERUNA', 'CLINICA SAO CAMILO', ['—', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['ITAPERUNA', 'HOSPITAL SAO JOSE DO AVAI', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['MACAE', 'IRM SAO J BATISTA DE MACAE', ['H/P.S/M/A', 'H/P.S/M/A', 'H/M', 'H/M', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['MACAE', 'HOSPITAL MACAE', ['H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['MACAE', 'UTI NEONATAL NICOLA ALBANO', ['—', '—', '—', '—', '—', '—', 'H', 'H', 'H', 'H', '—', '—']],
  ['MARICA', 'H OLHOS MARICA', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['MESQUITA', 'HOSP DAS CLIN NOVA IGUACU', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['MIRACEMA', 'HOSPITAL DE MIRACEMA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['NILOPOLIS', 'HOSP E MAT DOMINGOS LOURENCO', ['H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M', 'H/M']],
  ['NILOPOLIS', 'PRONIL', ['—', '—', 'H/P.S', 'H/P.S', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['NITEROI', 'CLINICA PATER LTDA', ['H', 'H', 'H', 'H', 'H/P.S', 'H/P.S', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['NITEROI', 'CHN (alias: HOSPITAL DE CLINICAS DE NITEROI)', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['NITEROI', 'HOSPITAL ICARAI', ['—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['NITEROI', 'HOSP DE OLHOS STA BEATRIZ', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['NITEROI', 'HOSPITAL CLINICAS ALAMEDA', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NITEROI', 'CENTRO HOSPITALAR SAO LUCAS', ['—', '—', '—', 'H/P.S', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NITEROI', 'CLINICA INFANTIL DR ANTONIO AZIZ LT', ['—', '—', 'H/P.S', 'H/P.S', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NITEROI', 'HOSPITAL DE OLHOS NITEROI', ['H/A', 'H/A', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['NITEROI', 'INST OFTALMOLOGIA NITEROI', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['NITEROI', 'NITEROI D OR', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['NITEROI', 'CLIPE CLINICA PEDIATRICA', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['NITEROI', 'I DE UROLOGIA E NEFROLOGIA', ['—', '—', '—', 'H', 'H/P.S/A', 'H/P.S/A', 'H', 'H', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['NITEROI', 'MATERNIDADE SAO FRANCISCO', ['—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['NITEROI', 'CASA SAUDE E MAT STA MARTHA', ['H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['NITEROI', 'CASA SAUDE N S AUXILIADORA', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NITEROI', 'OFTALMOCLINICA ICARAI', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['NOVA FRIBURGO', 'HOSPITAL SERRANO', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['NOVA FRIBURGO', 'HOSPITAL UNIMED DE NOVA FRIBURGO', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NOVA FRIBURGO', 'HOSPITAL SAO LUCAS', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['NOVA FRIBURGO', 'CLINICA OLHOS NOVA FRIBURGO', ['—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['NOVA IGUACU', 'CASA DE SAUDE N S DE FATIMA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['NOVA IGUACU', 'EMCOR', ['—', '—', 'H/P.S', 'H/P.S', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NOVA IGUACU', 'HOSPITAL GERAL PRONTONIL', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['NOVA IGUACU', 'MATERNIDADE NEOMATER', ['H/P.S/M', 'H/P.S/M', 'H/M', 'H/M', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['NOVA IGUACU', 'CENTRO MEDICO SAO PAULO', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['NOVA IGUACU', 'RC MEDICAL CENTER', ['—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['PARACAMBI', 'CASA SAUDE NS APARECIDA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['PARAIBA DO SUL', 'IRM NOSSA SRA DA PIEDADE', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['PETROPOLIS', 'CLINICA REVITALIS', ['H/P.S', 'H/P.S', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['PETROPOLIS', 'HOSPITAL SANTA TERESA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['PETROPOLIS', 'SANATORIO OSWALDO CRUZ', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['PETROPOLIS', 'SOCIEDADE MEDICO HOSPITALAR', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['PETROPOLIS', 'TRAUMA CENTER', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['PIRAI', 'HOSPITAL FLAVIO LEAL', ['H/P.S/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RESENDE', 'APMIR', ['H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['RESENDE', 'SANTA CASA DE MISERICORDIA', ['—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RESENDE', 'HOSPITAL UNIMED RESENDE', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RESENDE', 'UTI INFANTIL DO MEDIO PARAIBA', ['—', 'H/P.S', '—', '—', '—', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RESENDE', 'HOSPITAL SAMER', ['—', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RESENDE', 'MONTE SINAI', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO BONITO', 'HOSP REGIONAL DARCY VARGAS', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DAS OSTRAS', 'HOSPITAL GRAND MATER', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'CLINICA PERINATAL BARRA', ['—', '—', '—', '—', '—', '—', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'HOSP CLINICAS RIO MAR BARRA', ['H/P.S', 'H/P.S', '—', '—', '—', '—', 'H', 'H', 'H', 'H', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL BARRA D OR', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL OFTALMOLOGICO DA BARRA', ['H/A', 'H/A', 'H', 'H', 'H/A', 'H/A', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL SAMARITANO BARRA', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL VITORIA', ['—', '—', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'UNIMED RIO EMPREENDIMENTOS MED E HOSPITALARES', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL BANGU', ['—', '—', '—', '—', 'H/P.S', 'H/P.S', 'H', 'H', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL DE CLINICAS SAO MATHEUS', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL BARRA DOR II', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL CASA SAO BERNARDO', ['H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CLIN CIRURGICA STA BARBARA', ['H/P.S/M', 'H/P.S/M', 'H/P.S', 'H/P.S', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['RIO DE JANEIRO', 'ESPACO CLIF', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/HDIA', 'H/HDIA']],
  ['RIO DE JANEIRO', 'HOSPITAL E MATERNIDADE SANTA LUCIA', ['H/A', 'H/A', 'H', 'H', 'H/A', 'H/A', 'H', 'H', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL PRO CARDIACO', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL PRO CRIANCA JUTTA BATISTA', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL SAMARITANO', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'IBOL BOTAFOGO', ['—', '—', 'H', 'H', 'H/A', 'H/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'POLICLINICA DE BOTAFOGO', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'PRO OFTALMO', ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'HOSPITAL ADVENTISTA SILVESTRE', ['H/A', 'H/A', 'H/A', 'H/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL NORTE DOR', ['—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CTO DE MICROCIR BENCHIMOL', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'H/A/HDIA', 'H/A/HDIA', 'H/A/HDIA', 'H/A/HDIA']],
  ['RIO DE JANEIRO', 'HOSPITAL COPA D OR', ['—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL COPA DOR STAR', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL SAO LUCAS', ['—', '—', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'CASA DE SAUDE N S CARMO', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'HOSPITAL DI CAMP', ['H/P.S/A', 'H/P.S/A', 'H', 'H', 'H', 'H', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL OESTE D OR', ['—', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'AMERICAN COR', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['RIO DE JANEIRO', 'HOSPITAL INTERMEDICA JACAREPAGUA', ['H/P.S/M', 'H/P.S/M', 'H/P.S', 'H/P.S', 'H/P.S/M', 'H/P.S/M', '—', '—', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['RIO DE JANEIRO', 'HOSPITAL RIOS D OR', ['—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CLINICA DA GAVEA', ['—', '—', '—', '—', 'H', 'H', 'H', 'H', '—', '—', 'H', 'H']],
  ['RIO DE JANEIRO', 'CLINICA SAO VICENTE', ['—', '—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL GLORIA D OR', ['—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'HOSPITAL CASA MENSSANA', ['—', '—', '—', '—', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL CLINICA GRAJAU', ['—', '—', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CASA DE SAUDE SAO JOSE', ['—', '—', '—', 'H/P.S/M/A', '—', 'H/P.S/M', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'CLINICA SAO CARLOS', ['H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL QUALI IPANEMA', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL DE IRAJA', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CLINICA REVITALIS', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'PERINATAL BARRA', ['—', '—', '—', '—', '—', '—', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['RIO DE JANEIRO', 'INTERCLINICA JARDIM BOTANICO', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'PROCOR', ['—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'CENTRO PEDIATRICO DA LAGOA', ['—', '—', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'CASA SAUDE PINHEIRO MACHADO', ['H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CLINICA ENIO SERRA', ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'HOSPITAL RIO LARANJEIRAS', ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'UTI NEONATAL', ['—', '—', '—', '—', '—', '—', 'H/M', 'H/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['RIO DE JANEIRO', 'HOSP ISRAELITA ALBERT SABIN', ['—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL DR BADIM', ['—', '—', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'VILA SERENA', ['—', '—', 'H/A/HDIA', 'H/A/HDIA', '—', '—', 'H/A/HDIA', 'H/A/HDIA', 'H/A/HDIA', 'H/A/HDIA', 'H/A/HDIA', 'H/A/HDIA']],
  ['RIO DE JANEIRO', 'CIOM - CTO INTEG OFTALMO-OTORRINO DO MEIER', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL DE OLHOS DO MEIER', ['H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL MARCOS MORAES', ['H/A', 'H/A', 'H', 'H', 'H/A', 'H/A', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL PSTEUR', ['H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M']],
  ['RIO DE JANEIRO', 'HOSP DE CLINICAS DR BALBINO', ['H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'CLINICA SAO LOURENCO', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CALREN HOSPITAL DO CALCULO RENAL', ['H/A', 'H/A', 'H/A', 'H/A', '—', '—', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL CASA DE PORTUGAL', ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'CLINICA DR ALOAN', ['—', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'HOSPITAL QUINTA D OR', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSPITAL CASA SANTA CRUZ', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'CEMERU', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['RIO DE JANEIRO', 'HOSPITAL DE CLIN SANTA CRUZ', ['—', '—', '—', '—', '—', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CASA DE SAUDE SAINT ROMAN', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'HOSP DE CLIN DE JACAREPAGUA', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSPITAL ILHA DO GOVERNADOR', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'CASA DE S SANTA THEREZINHA', ['H', 'H', 'H', 'H', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'CLIN REUNIDAS SAO VICTOR', ['—', '—', '—', '—', '—', '—', 'H', 'H', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'HOSP SAO FRANCISCO NA PROVIDENCIA DE DEUS', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A', 'H/A']],
  ['RIO DE JANEIRO', 'HOSPITAL CASA EVANGELICO', ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H']],
  ['RIO DE JANEIRO', 'HOSPITAL SAO VICENTE DE PAULO', ['—', '—', '—', 'H/P.S/A', '—', 'H/P.S/A', '—', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['RIO DE JANEIRO', 'PRONTOBABY', ['H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'CLINICA JORGE JABER', ['H', 'H', '—', '—', 'H/P.S', 'H/P.S', 'H', 'H', 'H', 'H', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'CASA DE SAUDE SAO BENTO', ['—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['RIO DE JANEIRO', 'CENTRO OFTALMOLOGICO CITTA', ['—', '—', '—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'CLINICA WALDYR TOSTES', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'ORTOBARRA', ['—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'CLINICA REVITALIS', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'IDTO', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'HDIA']],
  ['RIO DE JANEIRO', 'OFTALMO RIO CENTRO DE MICROCIRURGIA', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'NUCLEO INTEGRADO', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'CLIN DE OFTALM INTEGRADA- COI', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'CLIN CIR OFTALMO LG MACHADO', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'CENTRO MEDICO ESPEC SAMARITANO IPANEMA', ['A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'JARDIM DE ALAH CENTRO CIRURGICO', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'RIO VISION HOSPITAL', ['—', '—', '—', '—', '—', '—', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'HOSPITAL DIA - PSIQUIATRIA VILLA IPANEMA', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'DAY CLINIC MADUREIRA', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'ORTHOS CLIN DO AP LOCOMOTOR', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'NUCLEO INTEGRADO', ['—', '—', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'AMERICAS OFTALMOCENTER TIJUCA', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['RIO DE JANEIRO', 'RIO DAY HOSPITAL', ['—', '—', '—', '—', '—', '—', '—', '—', '—', '—', '—', 'H']],
  ['SANTO ANTONIO DE PADUA', 'CASA DE SAUDE E MATSANTA MONICA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M', 'H/P.S/M', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['SANTO ANTONIO DE PADUA', 'CASA DE SAUDE PIO XII', ['H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/P.S/M/A', 'H/M/A', 'H/M/A']],
  ['SAO FIDELIS', 'HOSPITAL ARMANDO VIDAL', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['SAO GONCALO', 'HOSPITAL E CLINICA SÃO GONÇALO', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['SAO GONCALO', 'SAMCORDIS', ['H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['SAO GONCALO', 'CLINICA SANTA TEREZINHA', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['SAO GONCALO', 'H. OLHOS SAO GONCALO', ['—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['SAO JOAO DE MERITI', 'CASA SAUDE TEREZINHA JESUS', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['SAO JOAO DE MERITI', 'DATBABY-CENTRO MEDICO E MEDICINA REPRODUTIVA', ['A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['SAO PEDRO DA ALDEIA', 'HOSPITAL PEDIATRICO LAGOS', ['H/P.S', 'H/P.S', '—', '—', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S', 'H/P.S']],
  ['SAO PEDRO DA ALDEIA', 'HOSPITAL DO OLHO LAGOS', ['A/HDIA', 'A/HDIA', 'HDIA', 'HDIA', 'A/HDIA', 'A/HDIA', '—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
  ['TERESOPOLIS', 'HOSPITAL SAO JOSE', ['H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['TERESOPOLIS', 'BENEFICENCIA PORTUGUESA TERESOPOLIS', ['—', '—', 'H/M/A', 'H/M/A', '—', '—', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['TERESOPOLIS', 'HOSP DAS CLIN TERESOPOLIS', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['TRES RIOS', 'HOSP CLINICAS NS CONCEICAO', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['VASSOURAS', 'FUSVE', ['—', '—', '—', '—', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A', 'H/M/A']],
  ['VOLTA REDONDA', 'HOSPITAL UNIMED', ['H/P.S/A', 'H/P.S/A', 'H/P.S', 'H/P.S', 'H/P.S/A', 'H/P.S/A', '—', '—', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A', 'H/P.S/A']],
  ['VOLTA REDONDA', 'Hospital da FOA - HFOA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['VOLTA REDONDA', 'HINJA', ['H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['VOLTA REDONDA', 'HOSPITAL VIVER MAIS', ['H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA', 'H/P.S/A/HDIA']],
  ['VOLTA REDONDA', 'HOSPITAL SANTA CECILIA', ['—', '—', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', '—', '—', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A', 'H/P.S/M/A']],
  ['VOLTA REDONDA', 'CENTRO OFTALMO VOLTA REDONDA', ['—', '—', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA', 'A/HDIA']],
];

function parseBradescoCell(cell: string): SpecialtyKey[] {
  const clean = cell.trim();
  if (!clean || clean === '—' || clean === '-') return [];

  const tokens = clean.split('/').map((t) => t.trim().toUpperCase());
  const result: SpecialtyKey[] = [];

  for (const token of tokens) {
    if (token === 'H') result.push('H');
    else if (token === 'P.S' || token === 'PS') result.push('PS');
    else if (token === 'M') result.push('MAT');
    else if (token === 'A') result.push('AMB');
    else if (token === 'HDIA') result.push('HDIA');
  }

  return result;
}

function getBradescoRegionGroup(city: string): RegionGroupKey {
  if (city === 'Niterói') return 'niteroi';
  if (city === 'Rio de Janeiro') return 'rio_de_janeiro';
  if (city === 'São Gonçalo') return 'sao_goncalo';
  return 'demais_rj';
}

function buildBradescoUnits(): NetworkUnit[] {
  return BRADESCO_RAW_ROWS.map(([rawCity, rawName, cols], index) => {
    const city = CITY_DISPLAY_MAP[rawCity] || rawCity;
    const regionGroup = getBradescoRegionGroup(city);

    const planSpecialties: Record<string, SpecialtyKey[]> = {};
    const plans: string[] = [];
    const unionSpecialties = new Set<SpecialtyKey>();

    BRADESCO_PLAN_IDS.forEach((planId, colIdx) => {
      const specs = parseBradescoCell(cols[colIdx] || '—');
      if (specs.length > 0) {
        plans.push(planId);
        planSpecialties[planId] = specs;
        specs.forEach((s) => unionSpecialties.add(s));
      }
    });

    const allSpecs = Array.from(unionSpecialties);
    const hasHospital = unionSpecialties.has('H') || unionSpecialties.has('PS') || unionSpecialties.has('MAT');
    const customMeta = DISPLAY_AND_ALIASES[rawName];
    const displayName = customMeta?.displayName || rawName;
    const aliases = customMeta
      ? Array.from(new Set([...customMeta.aliases, rawName]))
      : [rawName];

    return {
      id: `bradesco-rj-${index + 1}`,
      name: displayName,
      aliases,
      city,
      cities: [city],
      state: 'RJ',
      regionGroups: [regionGroup],
      category: hasHospital ? 'hospital_pronto_socorro' : 'clinica_especializada',
      specialties: allSpecs,
      planSpecialties,
      hasEmergency: unionSpecialties.has('PS'),
      plans,
      coords: BRADESCO_KNOWN_COORDS[rawName],
      note: SPECIAL_ATTENTION_UNITS.has(rawName) ? SPECIAL_ATTENTION_NOTE : undefined,
    };
  });
}

export const BRADESCO_SAUDE_DATASET: OperatorNetworkDataset = {
  id: 'bradesco_saude',
  name: 'Bradesco Saúde',
  ansRegister: 'ANS nº 00571-1',
  documentReference: 'Rede Referenciada Bradesco Saúde — Estado do RJ (Referência: setembro/2026)',
  status: 'active',
  brandColor: '#CC092F',
  nationalEmergencyNotice:
    'Consulte também a cobertura detalhada e a rede atualizada em todo o Brasil pelos canais oficiais da Bradesco Saúde (bradescosaude.com.br > Busca de referenciados).',
  officialVerificationNotice:
    'Este resumo lista os hospitais e referenciados da Bradesco Saúde por linha de plano (Referência: setembro/2026). As especialidades médicas detalhadas habilitadas em cada modalidade (Hospital, Pronto-Socorro, Maternidade, Ambulatório e Hospital Dia) devem ser consultadas também nos canais oficiais em bradescosaude.com.br > Busca de referenciados.',
  plans: BRADESCO_PLANS,
  units: buildBradescoUnits(),
};
