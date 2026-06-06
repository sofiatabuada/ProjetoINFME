export type RoleUtilizador = 'admin' | 'enfermeiro_triagem' | 'medico_bloco' | 'medico_exames';
export type CorTriagem     = 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul';
export type EstadoAvaliacao = 'em_espera' | 'no_bloco' | 'em_exames' | 'alta' | 'internado';
export type TipoDestino    = 'alta' | 'internamento' | 'transferencia' | 'aguarda_exames';

export interface Utilizador {
  _id: string;
  nome: string;
  email: string;
  role: RoleUtilizador;
  blocoId?: string;
}

export interface Doente {
  _id: string;
  nome: string;
  idade: number;
  sexo: 'M' | 'F' | 'Outro';
  nProcesso?: string;
  nif?: string;
  nUtente?: string;
  nBI?: string;
  createdAt: string;
}

export interface Bloco {
  _id: string;
  numero: number;
  cor: CorTriagem;
  medicoId?: string;
  enfermeiroId?: string;
  medico?: { _id: string; nome: string };
  enfermeiro?: { _id: string; nome: string };
}

export interface Sintoma {
  _id: string;
  nome: string;
  descricao: string;
  gravidade: 1 | 2 | 3 | 4 | 5;
  categoria: string;
}

export interface SinaisVitais {
  temperatura?: number;
  frequenciaCardiaca?: number;
  pressaoSistolica?: number;
  pressaoDiastolica?: number;
  saturacaoOxigenio?: number;
}

export interface Avaliacao {
  _id: string;
  doente: Doente;
  enfermeiro: Utilizador;
  bloco?: Bloco;
  sintomas: Sintoma[];
  sinaisVitais: SinaisVitais;
  corTriagem: CorTriagem;
  explicacaoTriagem: string;
  notasTriagem?: string;
  estado: EstadoAvaliacao;
  prioridade: number;
  createdAt: string;
}

export interface Exame {
  _id: string;
  avaliacao: any;
  solicitadoPor: Utilizador;
  realizadoPor?: Utilizador;
  examesSolicitados: string[];
  contextoClinico?: string;
  estado: 'pendente' | 'em_curso' | 'concluido';
  resultado?: string;
  notasResultado?: string;
  relatorioPDF?: string;        // ← adicionar esta linha
  concluidoEm?: string;
  createdAt: string;
}

export interface Diagnostico {
  _id: string;
  avaliacaoId: string;
  medico: Utilizador;
  diagnosticoClinico: string;
  tipoDestino: TipoDestino;
  notasAlta?: string;
  prescricao?: string;
  servicoInternamento?: string;
  motivoInternamento?: string;
  medicacaoIV?: string;
  tratamentos?: string;
  observacoes?: string;
  createdAt: string;
}

export const COR_LABEL: Record<CorTriagem, string> = {
  vermelho: 'Emergente', laranja: 'Muito Urgente',
  amarelo: 'Urgente', verde: 'Pouco Urgente', azul: 'Não Urgente'
};

export const ESTADO_LABEL: Record<EstadoAvaliacao, string> = {
  em_espera: 'Em Espera', no_bloco: 'No Bloco',
  em_exames: 'Em Exames', alta: 'Alta', internado: 'Internado'
};

export const ROLE_LABEL: Record<RoleUtilizador, string> = {
  admin: 'Administrador', enfermeiro_triagem: 'Enf. Triagem',
  medico_bloco: 'Méd. Bloco', medico_exames: 'Méd. Exames'
};
