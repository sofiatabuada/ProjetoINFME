import { Request, Response } from 'express';
import Doente from '../models/doente.model';

export const getDoentes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nome } = req.query;
    const query: any = {};
    if (nome) query.nome = { $regex: String(nome), $options: 'i' };
    const doentes = await Doente.find(query).sort({ nome: 1 });
    res.status(200).json(doentes);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getDoente = async (req: Request, res: Response): Promise<void> => {
  try {
    const doente = await Doente.findById(req.params.id);
    if (!doente) { res.status(404).json({ message: 'Doente não encontrado' }); return; }
    res.status(200).json(doente);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const postDoente = async (req: Request, res: Response): Promise<void> => {
  try {
    const auth = res.locals.auth;
    const { nome, idade, sexo, nProcesso } = req.body;
    if (!nome || idade === undefined || !sexo) {
      res.status(400).json({ message: 'nome, idade e sexo são obrigatórios' }); return;
    }

    // Gerar nº processo automático se não for fornecido
    let numeroProcesso = nProcesso;
    if (!numeroProcesso) {
      const ano = new Date().getFullYear();
      const totalDoentes = await Doente.countDocuments({});
      const seq = String(totalDoentes + 1).padStart(3, '0');
      numeroProcesso = `P-${ano}-${seq}`;
    }

    const doente = await Doente.create({ nome, idade, sexo, nProcesso: numeroProcesso, criadoPor: auth.id });
    res.status(201).json(doente);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const putDoente = async (req: Request, res: Response): Promise<void> => {
  try {
    const doente = await Doente.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doente) { res.status(404).json({ message: 'Doente não encontrado' }); return; }
    res.status(200).json(doente);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteDoente = async (req: Request, res: Response): Promise<void> => {
  try {
    const doente = await Doente.findByIdAndDelete(req.params.id);
    if (!doente) { res.status(404).json({ message: 'Doente não encontrado' }); return; }
    res.status(200).json({ message: 'Doente eliminado com sucesso' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
