import { Request, Response } from 'express';
import Diagnostico from '../models/diagnostico.model';
import Avaliacao from '../models/avaliacao.model';
import Utilizador from '../models/utilizador.model';

export const getDiagnosticoPorAvaliacao = async (req: Request, res: Response): Promise<void> => {
  try {
    const diagnostico = await Diagnostico.findOne({ avaliacaoId: req.params.avaliacaoId });
    if (!diagnostico) { res.status(404).json({ message: 'Diagnóstico não encontrado' }); return; }
    const medico = await Utilizador.findById(diagnostico.medicoId).select('nome');
    res.status(200).json({ ...diagnostico.toObject(), medico });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const postDiagnostico = async (req: Request, res: Response): Promise<void> => {
  try {
    const auth = res.locals.auth;
    const { avaliacaoId, diagnosticoClinico, tipoDestino, ...resto } = req.body;

    if (!avaliacaoId || !diagnosticoClinico || !tipoDestino) {
      res.status(400).json({ message: 'avaliacaoId, diagnosticoClinico e tipoDestino são obrigatórios' }); return;
    }

    const diagnostico = await Diagnostico.create({
      avaliacaoId,
      medicoId: auth.id,
      diagnosticoClinico,
      tipoDestino,
      ...resto,
    });

    const estadoMap: Record<string, string> = {
      alta: 'alta', internamento: 'internado', transferencia: 'alta', aguarda_exames: 'em_exames',
    };
    await Avaliacao.findByIdAndUpdate(avaliacaoId, { estado: estadoMap[tipoDestino] ?? 'alta' });

    const medico = await Utilizador.findById(auth.id).select('nome');
    res.status(201).json({ ...diagnostico.toObject(), medico });
  } catch (error: any) {
    if (error.code === 11000) { res.status(400).json({ message: 'Diagnóstico já existe para esta avaliação' }); return; }
    res.status(500).json({ message: error.message });
  }
};

export const putDiagnostico = async (req: Request, res: Response): Promise<void> => {
  try {
    const diagnostico = await Diagnostico.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!diagnostico) { res.status(404).json({ message: 'Diagnóstico não encontrado' }); return; }
    const medico = await Utilizador.findById(diagnostico.medicoId).select('nome');
    res.status(200).json({ ...diagnostico.toObject(), medico });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
