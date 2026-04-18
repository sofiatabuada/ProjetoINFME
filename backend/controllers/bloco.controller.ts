import { Request, Response } from 'express';
import Bloco from '../models/bloco.model';
import Utilizador from '../models/utilizador.model';

export const getBlocos = async (req: Request, res: Response): Promise<void> => {
  try {
    const blocos = await Bloco.find({}).sort({ numero: 1 });

    // Enriquecer com nomes do médico e enfermeiro
    const resultado = await Promise.all(
      blocos.map(async (b) => {
        const medico     = b.medicoId     ? await Utilizador.findById(b.medicoId).select('nome')     : null;
        const enfermeiro = b.enfermeiroId ? await Utilizador.findById(b.enfermeiroId).select('nome') : null;
        return { ...b.toObject(), medico, enfermeiro };
      })
    );

    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getBloco = async (req: Request, res: Response): Promise<void> => {
  try {
    const bloco = await Bloco.findById(req.params.id);
    if (!bloco) { res.status(404).json({ message: 'Bloco não encontrado' }); return; }
    res.status(200).json(bloco);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const putBloco = async (req: Request, res: Response): Promise<void> => {
  try {
    const { medicoId, enfermeiroId } = req.body;
    const bloco = await Bloco.findByIdAndUpdate(
      req.params.id,
      { medicoId: medicoId || null, enfermeiroId: enfermeiroId || null },
      { new: true }
    );
    if (!bloco) { res.status(404).json({ message: 'Bloco não encontrado' }); return; }
    res.status(200).json(bloco);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
