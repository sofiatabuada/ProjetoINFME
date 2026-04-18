import { ISinaisVitais } from '../models/avaliacao.model';
import { ISintoma } from '../models/sintoma.model';

export type CorTriagem = 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul';

export const PRIORIDADE_MAP: Record<CorTriagem, number> = {
  vermelho: 1, laranja: 2, amarelo: 3, verde: 4, azul: 5,
};

export const COR_LABEL: Record<CorTriagem, string> = {
  vermelho: 'EMERGENTE', laranja: 'MUITO URGENTE',
  amarelo: 'URGENTE', verde: 'POUCO URGENTE', azul: 'NÃO URGENTE',
};

/**
 * Motor de Apoio à Decisão para Triagem Clínica
 * Baseado nos princípios do Sistema de Triagem de Manchester (STM)
 */
export const avaliarTriagem = (
  sintomas: ISintoma[],
  sinaisVitais: ISinaisVitais
): { cor: CorTriagem; explicacao: string; prioridade: number } => {

  const razoes: string[] = [];
  let nivel = 0; // 5=vermelho ... 1=azul

  const { temperatura, frequenciaCardiaca, pressaoSistolica, pressaoDiastolica } = sinaisVitais;

  // Temperatura
  if (temperatura != null) {
    if (temperatura >= 41.0)      { nivel = Math.max(nivel, 5); razoes.push(`Febre muito alta (${temperatura}°C)`); }
    else if (temperatura >= 39.5) { nivel = Math.max(nivel, 4); razoes.push(`Febre alta (${temperatura}°C)`); }
    else if (temperatura >= 38.0) { nivel = Math.max(nivel, 3); razoes.push(`Febre moderada (${temperatura}°C)`); }
    else if (temperatura < 35.0)  { nivel = Math.max(nivel, 4); razoes.push(`Hipotermia (${temperatura}°C)`); }
    else if (temperatura >= 37.5) { nivel = Math.max(nivel, 2); razoes.push(`Temperatura elevada (${temperatura}°C)`); }
  }

  // Frequência cardíaca
  if (frequenciaCardiaca != null) {
    if (frequenciaCardiaca > 150 || frequenciaCardiaca < 40)       { nivel = Math.max(nivel, 5); razoes.push(`FC crítica (${frequenciaCardiaca} bpm)`); }
    else if (frequenciaCardiaca > 120 || frequenciaCardiaca < 50)  { nivel = Math.max(nivel, 4); razoes.push(`FC anormal (${frequenciaCardiaca} bpm)`); }
    else if (frequenciaCardiaca > 100 || frequenciaCardiaca < 60)  { nivel = Math.max(nivel, 3); razoes.push(`FC alterada (${frequenciaCardiaca} bpm)`); }
  }

  // Pressão arterial sistólica
  if (pressaoSistolica != null) {
    if (pressaoSistolica >= 180 || pressaoSistolica < 80)      { nivel = Math.max(nivel, 5); razoes.push(`PA sistólica crítica (${pressaoSistolica} mmHg)`); }
    else if (pressaoSistolica >= 160 || pressaoSistolica < 90) { nivel = Math.max(nivel, 4); razoes.push(`PA sistólica anormal (${pressaoSistolica} mmHg)`); }
    else if (pressaoSistolica >= 140)                          { nivel = Math.max(nivel, 3); razoes.push(`PA sistólica elevada (${pressaoSistolica} mmHg)`); }
  }

  // Pressão arterial diastólica
  if (pressaoDiastolica != null) {
    if (pressaoDiastolica >= 120)      { nivel = Math.max(nivel, 5); razoes.push(`PA diastólica em crise (${pressaoDiastolica} mmHg)`); }
    else if (pressaoDiastolica >= 100) { nivel = Math.max(nivel, 4); razoes.push(`PA diastólica muito elevada (${pressaoDiastolica} mmHg)`); }
  }

  // Sintomas
  const gravMax = sintomas.reduce((m, s) => Math.max(m, s.gravidade), 0);
  if (gravMax === 5)      { nivel = Math.max(nivel, 5); razoes.push(`Sintoma crítico: ${sintomas.filter(s => s.gravidade === 5).map(s => s.nome).join(', ')}`); }
  else if (gravMax === 4) { nivel = Math.max(nivel, 4); razoes.push(`Sintoma grave: ${sintomas.filter(s => s.gravidade === 4).map(s => s.nome).join(', ')}`); }
  else if (gravMax === 3) { nivel = Math.max(nivel, 3); razoes.push(`Sintoma moderado-alto: ${sintomas.filter(s => s.gravidade === 3).map(s => s.nome).join(', ')}`); }
  else if (gravMax === 2) { nivel = Math.max(nivel, 2); razoes.push(`Sintoma moderado: ${sintomas.filter(s => s.gravidade === 2).map(s => s.nome).join(', ')}`); }
  else if (gravMax === 1) { nivel = Math.max(nivel, 1); razoes.push('Sintomas ligeiros'); }

  if (nivel === 0) { nivel = 1; razoes.push('Sem alterações significativas'); }

  const corMap: Record<number, CorTriagem> = { 5: 'vermelho', 4: 'laranja', 3: 'amarelo', 2: 'verde', 1: 'azul' };
  const cor = corMap[nivel];

  return {
    cor,
    prioridade: PRIORIDADE_MAP[cor],
    explicacao: `[${COR_LABEL[cor]}] ${razoes.join(' | ')}`,
  };
};
