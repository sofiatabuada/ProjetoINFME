import mongoose, { Document, Schema } from 'mongoose';

export interface ISintoma extends Document {
  nome: string;
  descricao: string;
  gravidade: 1 | 2 | 3 | 4 | 5;
  categoria: string;
  createdAt?: Date;
}

const SintomaSchema: Schema = new Schema(
  {
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
      unique: true,
      trim: true,
    },
    descricao: {
      type: String,
      default: '',
    },
    gravidade: {
      type: Number,
      required: [true, 'A gravidade é obrigatória'],
      enum: [1, 2, 3, 4, 5],
    },
    categoria: {
      type: String,
      required: [true, 'A categoria é obrigatória'],
      default: 'Geral',
    },
  },
  { timestamps: true }
);

const Sintoma = mongoose.model<ISintoma>('Sintoma', SintomaSchema);

export default Sintoma;
