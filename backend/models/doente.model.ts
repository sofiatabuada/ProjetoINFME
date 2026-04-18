import mongoose, { Document, Schema } from 'mongoose';

export interface IDoente extends Document {
  nome: string;
  idade: number;
  sexo: 'M' | 'F' | 'Outro';
  nProcesso?: string;
  criadoPor: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const DoenteSchema: Schema = new Schema(
  {
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
      trim: true,
    },
    idade: {
      type: Number,
      required: [true, 'A idade é obrigatória'],
      min: 0,
      max: 150,
    },
    sexo: {
      type: String,
      required: [true, 'O sexo é obrigatório'],
      enum: ['M', 'F', 'Outro'],
    },
    nProcesso: {
      type: String,
      default: null,
    },
    criadoPor: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Doente = mongoose.model<IDoente>('Doente', DoenteSchema);

export default Doente;
