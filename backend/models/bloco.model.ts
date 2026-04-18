import mongoose, { Document, Schema } from 'mongoose';

export type CorTriagem = 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul';

export interface IBloco extends Document {
  numero: number;
  cor: CorTriagem;
  medicoId?: string;
  enfermeiroId?: string;
}

const BlocoSchema: Schema = new Schema(
  {
    numero: {
      type: Number,
      required: true,
      unique: true,
    },
    cor: {
      type: String,
      required: true,
      enum: ['vermelho', 'laranja', 'amarelo', 'verde', 'azul'],
      unique: true,
    },
    medicoId: {
      type: String,
      default: null,
    },
    enfermeiroId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const Bloco = mongoose.model<IBloco>('Bloco', BlocoSchema);

export default Bloco;
