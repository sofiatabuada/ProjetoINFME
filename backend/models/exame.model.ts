import mongoose, { Document, Schema } from 'mongoose';

export type EstadoExame = 'pendente' | 'em_curso' | 'concluido';

export interface IExame extends Document {
  avaliacaoId: string;
  solicitadoPor: string;
  realizadoPor?: string;
  examesSolicitados: string[];
  contextoClinico?: string;
  estado: EstadoExame;
  resultado?: string;
  notasResultado?: string;
  concluidoEm?: Date;
  createdAt?: Date;
  relatorioPDF?: string;  // base64 ou nome do ficheiro
}

const ExameSchema: Schema = new Schema(
  {
    avaliacaoId:       { type: String, required: [true, 'O avaliacaoId é obrigatório'] },
    solicitadoPor:     { type: String, required: [true, 'O solicitadoPor é obrigatório'] },
    realizadoPor:      { type: String, default: null },
    examesSolicitados: [{ type: String }],
    contextoClinico:   { type: String, default: '' },
    estado:            { type: String, enum: ['pendente', 'em_curso', 'concluido'], default: 'pendente' },
    resultado:         { type: String, default: null },
    notasResultado:    { type: String, default: null },
    concluidoEm:       { type: Date, default: null },
      relatorioPDF: { type: String, default: null },  // base64 do PDF
  },
  { timestamps: true }
);

const Exame = mongoose.model<IExame>('Exame', ExameSchema);

export default Exame;
