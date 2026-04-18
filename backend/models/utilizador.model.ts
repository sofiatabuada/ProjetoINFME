import mongoose, { Document, Schema } from 'mongoose';

export type RoleUtilizador = 'admin' | 'enfermeiro_triagem' | 'medico_bloco' | 'enfermeiro_bloco' | 'medico_exames';

export interface IUtilizador extends Document {
  nome: string;
  email: string;
  password: string;
  role: RoleUtilizador;
  blocoId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const UtilizadorSchema: Schema = new Schema(
  {
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
    },
    email: {
      type: String,
      required: [true, 'O email é obrigatório'],
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'A password é obrigatória'],
    },
    role: {
      type: String,
      required: [true, 'O role é obrigatório'],
      enum: ['admin', 'enfermeiro_triagem', 'medico_bloco', 'enfermeiro_bloco', 'medico_exames'],
    },
    blocoId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const Utilizador = mongoose.model<IUtilizador>('Utilizador', UtilizadorSchema);

export default Utilizador;
