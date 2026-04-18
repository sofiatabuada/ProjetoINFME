import mongoose, { Document, Schema } from 'mongoose';

export type TipoDestino = 'alta' | 'internamento' | 'transferencia' | 'aguarda_exames';

export interface IDiagnostico extends Document {
  avaliacaoId: string;
  medicoId: string;
  diagnosticoClinico: string;
  tipoDestino: TipoDestino;
  notasAlta?: string;
  prescricao?: string;
  servicoInternamento?: string;
  motivoInternamento?: string;
  medicacaoIV?: string;
  tratamentos?: string;
  observacoes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const DiagnosticoSchema: Schema = new Schema(
  {
    avaliacaoId:          { type: String, required: [true, 'O avaliacaoId é obrigatório'], unique: true },
    medicoId:             { type: String, required: [true, 'O medicoId é obrigatório'] },
    diagnosticoClinico:   { type: String, required: [true, 'O diagnóstico clínico é obrigatório'] },
    tipoDestino:          { type: String, enum: ['alta', 'internamento', 'transferencia', 'aguarda_exames'], required: true },
    notasAlta:            { type: String, default: '' },
    prescricao:           { type: String, default: '' },
    servicoInternamento:  { type: String, default: '' },
    motivoInternamento:   { type: String, default: '' },
    medicacaoIV:          { type: String, default: '' },
    tratamentos:          { type: String, default: '' },
    observacoes:          { type: String, default: '' },
  },
  { timestamps: true }
);

const Diagnostico = mongoose.model<IDiagnostico>('Diagnostico', DiagnosticoSchema);

export default Diagnostico;
