import { Request, Response } from 'express';
import Sintoma from '../models/sintoma.model';

export const getSintomas = async (req: Request, res: Response): Promise<void> => {
  try {
    const sintomas = await Sintoma.find({}).sort({ gravidade: -1, nome: 1 });
    res.status(200).json(sintomas);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getSintoma = async (req: Request, res: Response): Promise<void> => {
  try {
    const sintoma = await Sintoma.findById(req.params.id);
    if (!sintoma) { res.status(404).json({ message: 'Sintoma não encontrado' }); return; }
    res.status(200).json(sintoma);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const postSintoma = async (req: Request, res: Response): Promise<void> => {
  try {
    const sintoma = await Sintoma.create(req.body);
    res.status(201).json(sintoma);
  } catch (error: any) {
    if (error.code === 11000) { res.status(400).json({ message: 'Sintoma já existe' }); return; }
    res.status(500).json({ message: error.message });
  }
};

export const putSintoma = async (req: Request, res: Response): Promise<void> => {
  try {
    const sintoma = await Sintoma.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sintoma) { res.status(404).json({ message: 'Sintoma não encontrado' }); return; }
    res.status(200).json(sintoma);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteSintoma = async (req: Request, res: Response): Promise<void> => {
  try {
    const sintoma = await Sintoma.findByIdAndDelete(req.params.id);
    if (!sintoma) { res.status(404).json({ message: 'Sintoma não encontrado' }); return; }
    res.status(200).json({ message: 'Sintoma eliminado com sucesso' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
