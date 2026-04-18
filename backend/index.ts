import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import loginRoute      from './routes/login.route';
import utilizadorRoute from './routes/utilizador.route';
import doenteRoute    from './routes/doente.route';
import sintomaRoute    from './routes/sintoma.route';
import blocoRoute      from './routes/bloco.route';
import avaliacaoRoute  from './routes/avaliacao.route';
import exameRoute      from './routes/exame.route';
import diagnosticoRoute from './routes/diagnostico.route';

const app = express();

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Substitui pela tua connection string do MongoDB Atlas
mongoose.connect('mongodb+srv://sofiatabuada_db_user:Aknax9HRHbB9V2iL@patients.zw5udvs.mongodb.net/triagem?retryWrites=true&w=majority&appName=patients')
    .then(() => console.log('Conectado ao MongoDB!'))
    .catch((error) => console.error('Erro ao conectar ao MongoDB:', error));

app.use('/api/login',       loginRoute);
app.use('/api/utilizadores', utilizadorRoute);
app.use('/api/doentes',     doenteRoute);
app.use('/api/sintomas',    sintomaRoute);
app.use('/api/blocos',      blocoRoute);
app.use('/api/avaliacoes',  avaliacaoRoute);
app.use('/api/exames',      exameRoute);
app.use('/api/diagnosticos', diagnosticoRoute);

app.get('/', (req: Request, res: Response) => {
  res.send('Triagem Clínica API - INFME ISEP 2025/2026');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor a correr na porta ${PORT}`);
});
