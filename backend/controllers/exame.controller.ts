import { Request, Response } from 'express';
import Exame from '../models/exame.model';
import Avaliacao from '../models/avaliacao.model';
import Doente from '../models/doente.model';
import Utilizador from '../models/utilizador.model';

const enriquecerExame = async (ex: any) => {
  const avaliacao = await Avaliacao.findById(ex.avaliacaoId);
  const doente    = avaliacao ? await Doente.findById(avaliacao.doenteId) : null;
  const solicitadoPor = await Utilizador.findById(ex.solicitadoPor).select('nome');
  const realizadoPor  = ex.realizadoPor ? await Utilizador.findById(ex.realizadoPor).select('nome') : null;
  return { ...ex.toObject(), avaliacao: { ...avaliacao?.toObject(), doente }, solicitadoPor, realizadoPor };
};

export const getExamesPendentes = async (req: Request, res: Response): Promise<void> => {
  try {
    const exames  = await Exame.find({ estado: { $in: ['pendente', 'em_curso'] } }).sort({ createdAt: 1 });
    const resultado = await Promise.all(exames.map(enriquecerExame));
    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getExamesPorAvaliacao = async (req: Request, res: Response): Promise<void> => {
  try {
    const exames = await Exame.find({ avaliacaoId: req.params.avaliacaoId }).sort({ createdAt: -1 });
    const resultado = await Promise.all(exames.map(enriquecerExame));
    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const postExame = async (req: Request, res: Response): Promise<void> => {
  try {
    const auth = res.locals.auth;
    const { avaliacaoId, examesSolicitados, contextoClinico } = req.body;

    if (!avaliacaoId || !examesSolicitados?.length) {
      res.status(400).json({ message: 'avaliacaoId e examesSolicitados são obrigatórios' }); return;
    }

    const exame = await Exame.create({
      avaliacaoId,
      solicitadoPor: auth.id,
      examesSolicitados,
      contextoClinico: contextoClinico ?? '',
    });

    await Avaliacao.findByIdAndUpdate(avaliacaoId, { estado: 'em_exames' });

    res.status(201).json(await enriquecerExame(exame));
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const patchResultadoExame = async (req: Request, res: Response): Promise<void> => {
  try {
    const auth = res.locals.auth;
    const { resultado, notasResultado, relatorioPDF } = req.body;

    if (!resultado) { res.status(400).json({ message: 'resultado é obrigatório' }); return; }

    const exame = await Exame.findByIdAndUpdate(
      req.params.id,
      {
        resultado,
        notasResultado: notasResultado ?? '',
        relatorioPDF: relatorioPDF ?? null,   // ← adicionar isto
        estado: 'concluido',
        realizadoPor: auth.id,
        concluidoEm: new Date()
      },
      { new: true }
    );
    if (!exame) { res.status(404).json({ message: 'Exame não encontrado' }); return; }

    // Se todos os exames desta avaliação estiverem concluídos → voltar a no_bloco
    const pendentes = await Exame.countDocuments({ avaliacaoId: exame.avaliacaoId, estado: { $ne: 'concluido' } });
    if (pendentes === 0) await Avaliacao.findByIdAndUpdate(exame.avaliacaoId, { estado: 'no_bloco' });

    res.status(200).json(await enriquecerExame(exame));
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
