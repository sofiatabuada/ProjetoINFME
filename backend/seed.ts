import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Utilizador from './models/utilizador.model';
import Bloco from './models/bloco.model';
import Sintoma from './models/sintoma.model';

const MONGO_URI = 'mongodb+srv://sofiatabuada_db_user:Aknax9HRHbB9V2iL@patients.zw5udvs.mongodb.net/triagem?retryWrites=true&w=majority&appName=patients';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Conectado ao MongoDB');

  // ── Blocos ──────────────────────────────────────────────────
  await Bloco.deleteMany({});
  const blocos = await Bloco.insertMany([
    { numero: 1, cor: 'vermelho' }, { numero: 2, cor: 'laranja' },
    { numero: 3, cor: 'amarelo' }, { numero: 4, cor: 'verde' }, { numero: 5, cor: 'azul' },
  ]);
  console.log('✅ 5 blocos criados');

  // ── Utilizadores ────────────────────────────────────────────
  await Utilizador.deleteMany({});
  const h = (p: string) => bcrypt.hash(p, 10);

  const u = await Promise.all([
    Utilizador.create({ nome: 'Administrador',  email: 'admin@triagem.pt',    password: await h('Admin1234!'),  role: 'admin' }),
    Utilizador.create({ nome: 'Enf. Triagem',   email: 'triagem@triagem.pt',  password: await h('Nurse1234!'),  role: 'enfermeiro_triagem' }),
    Utilizador.create({ nome: 'Dr. Silva',       email: 'doc1@triagem.pt',     password: await h('Doc1234!'),    role: 'medico_bloco',       blocoId: blocos[0]._id.toString() }),
    Utilizador.create({ nome: 'Enf. Ana',        email: 'enf1@triagem.pt',     password: await h('Enf1234!'),    role: 'enfermeiro_bloco',   blocoId: blocos[0]._id.toString() }),
    Utilizador.create({ nome: 'Dra. Costa',      email: 'doc2@triagem.pt',     password: await h('Doc1234!'),    role: 'medico_bloco',       blocoId: blocos[1]._id.toString() }),
    Utilizador.create({ nome: 'Enf. João',       email: 'enf2@triagem.pt',     password: await h('Enf1234!'),    role: 'enfermeiro_bloco',   blocoId: blocos[1]._id.toString() }),
    Utilizador.create({ nome: 'Dr. Ferreira',    email: 'doc3@triagem.pt',     password: await h('Doc1234!'),    role: 'medico_bloco',       blocoId: blocos[2]._id.toString() }),
    Utilizador.create({ nome: 'Dra. Mendes',     email: 'doc4@triagem.pt',     password: await h('Doc1234!'),    role: 'medico_bloco',       blocoId: blocos[3]._id.toString() }),
    Utilizador.create({ nome: 'Dr. Rodrigues',   email: 'doc5@triagem.pt',     password: await h('Doc1234!'),    role: 'medico_bloco',       blocoId: blocos[4]._id.toString() }),
    Utilizador.create({ nome: 'Dr. Exames',      email: 'exames@triagem.pt',   password: await h('Exam1234!'),   role: 'medico_exames' }),
  ]);

  await Bloco.findByIdAndUpdate(blocos[0]._id, { medicoId: u[2]._id.toString(), enfermeiroId: u[3]._id.toString() });
  await Bloco.findByIdAndUpdate(blocos[1]._id, { medicoId: u[4]._id.toString(), enfermeiroId: u[5]._id.toString() });
  await Bloco.findByIdAndUpdate(blocos[2]._id, { medicoId: u[6]._id.toString() });
  await Bloco.findByIdAndUpdate(blocos[3]._id, { medicoId: u[7]._id.toString() });
  await Bloco.findByIdAndUpdate(blocos[4]._id, { medicoId: u[8]._id.toString() });
  console.log('✅ 10 utilizadores criados e associados');

  // ── Sintomas ────────────────────────────────────────────────
  await Sintoma.deleteMany({});
  await Sintoma.insertMany([
    { nome: 'Paragem cardiorrespiratória', gravidade: 5, categoria: 'Cardiovascular',    descricao: 'Ausência de pulso e respiração' },
    { nome: 'Convulsões ativas',           gravidade: 5, categoria: 'Neurológico',       descricao: 'Crise convulsiva em curso' },
    { nome: 'Dispneia grave',              gravidade: 5, categoria: 'Respiratório',      descricao: 'Incapacidade de respirar' },
    { nome: 'Inconsciência',               gravidade: 5, categoria: 'Neurológico',       descricao: 'Sem resposta a estímulos' },
    { nome: 'Hemorragia grave',            gravidade: 5, categoria: 'Trauma',            descricao: 'Sangramento incontrolável' },
    { nome: 'Dor torácica intensa',        gravidade: 4, categoria: 'Cardiovascular',    descricao: 'Dor com possível origem cardíaca' },
    { nome: 'Dispneia moderada',           gravidade: 4, categoria: 'Respiratório',      descricao: 'Dificuldade em respirar em repouso' },
    { nome: 'Confusão mental',             gravidade: 4, categoria: 'Neurológico',       descricao: 'Desorientação espácio-temporal' },
    { nome: 'Febre alta (≥39.5°C)',        gravidade: 4, categoria: 'Geral',             descricao: 'Temperatura ≥ 39.5°C' },
    { nome: 'Vómitos persistentes',        gravidade: 4, categoria: 'Gastrointestinal',  descricao: 'Vómitos que não cedem' },
    { nome: 'Dor abdominal intensa',       gravidade: 3, categoria: 'Gastrointestinal',  descricao: 'Dor abdominal 7-10/10' },
    { nome: 'Febre moderada (38-39.4°C)', gravidade: 3, categoria: 'Geral',             descricao: 'Temperatura 38-39.4°C' },
    { nome: 'Cefaleia intensa',            gravidade: 3, categoria: 'Neurológico',       descricao: 'Dor de cabeça forte' },
    { nome: 'Tonturas',                    gravidade: 3, categoria: 'Neurológico',       descricao: 'Sensação de desequilíbrio' },
    { nome: 'Náuseas',                     gravidade: 2, categoria: 'Gastrointestinal',  descricao: 'Sensação de enjoo' },
    { nome: 'Dor torácica leve',           gravidade: 2, categoria: 'Cardiovascular',    descricao: 'Dor torácica de baixa intensidade' },
    { nome: 'Febre baixa (37-37.9°C)',    gravidade: 1, categoria: 'Geral',             descricao: 'Temperatura 37-37.9°C' },
    { nome: 'Tosse',                       gravidade: 1, categoria: 'Respiratório',      descricao: 'Tosse seca ou produtiva' },
    { nome: 'Dor de garganta',             gravidade: 1, categoria: 'ORL',               descricao: 'Odinofagia' },
    { nome: 'Coriza',                      gravidade: 1, categoria: 'ORL',               descricao: 'Rinorreia' },
    { nome: 'Dor muscular',                gravidade: 1, categoria: 'Musculoesquelético', descricao: 'Mialgia generalizada' },
  ]);
  console.log('✅ 21 sintomas criados');

  await mongoose.disconnect();
  console.log('\n📋 Credenciais:');
  console.log('  Admin:              admin@triagem.pt   / Admin1234!');
  console.log('  Enfermeiro Triagem: triagem@triagem.pt / Nurse1234!');
  console.log('  Médico Bloco 1:     doc1@triagem.pt    / Doc1234!');
  console.log('  Médico Exames:      exames@triagem.pt  / Exam1234!');
}

seed().catch(console.error);
