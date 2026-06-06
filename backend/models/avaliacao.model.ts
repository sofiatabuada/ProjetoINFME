import mongoose, { Document, Schema } from 'mongoose';

export type CorTriagem = 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul';
export type EstadoAvaliacao = 'em_espera' | 'no_bloco' | 'em_exames' | 'alta' | 'internado';

export interface ISinaisVitais {
  temperatura?: number;
  frequenciaCardiaca?: number;
  pressaoSistolica?: number;
  pressaoDiastolica?: number;
  saturacaoOxigenio?: number;
}

export interface IAvaliacao extends Document {
  doenteId: string;
  enfermeiroId: string;
  blocoId?: string;
  sintomasIds: string[];
  sinaisVitais: ISinaisVitais;
  corTriagem: CorTriagem;
  explicacaoTriagem: string;
  notasTriagem?: string;
  estado: EstadoAvaliacao;
  prioridade: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const SinaisVitaisSchema = new Schema<ISinaisVitais>(
  {
    temperatura:        { type: Number, default: null },
    frequenciaCardiaca: { type: Number, default: null },
    pressaoSistolica:   { type: Number, default: null },
    pressaoDiastolica:  { type: Number, default: null },
    saturacaoOxigenio:  { type: Number, default: null, min: 0, max: 100 },
  },
  { _id: false }
);

const AvaliacaoSchema: Schema = new Schema(
  {
    doenteId:          { type: String, required: [true, 'O doenteId é obrigatório'] },
    enfermeiroId:      { type: String, required: [true, 'O enfermeiroId é obrigatório'] },
    blocoId:           { type: String, default: null },
    sintomasIds:       [{ type: String }],
    sinaisVitais:      { type: SinaisVitaisSchema, default: {} },
    corTriagem:        { type: String, enum: ['vermelho', 'laranja', 'amarelo', 'verde', 'azul'], required: true },
    explicacaoTriagem: { type: String, required: true },
    notasTriagem:      { type: String, default: '' },
    estado:            { type: String, enum: ['em_espera', 'no_bloco', 'em_exames', 'alta', 'internado'], default: 'em_espera' },
    prioridade:        { type: Number, required: true },
  },
  { timestamps: true }
);

AvaliacaoSchema.index({ prioridade: 1, createdAt: 1 });

const Avaliacao = mongoose.model<IAvaliacao>('Avaliacao', AvaliacaoSchema);

export default Avaliacao;
