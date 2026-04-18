import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import Utilizador from '../models/utilizador.model';

export const getUtilizadores = async (req: Request, res: Response): Promise<void> => {
  try {
    const utilizadores = await Utilizador.find({}).select('-password').sort({ role: 1, nome: 1 });
    res.status(200).json(utilizadores);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getUtilizador = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const utilizador = await Utilizador.findById(id).select('-password');
    if (!utilizador) { res.status(404).json({ message: 'Utilizador não encontrado' }); return; }
    res.status(200).json(utilizador);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const postUtilizador = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nome, email, password, role, blocoId } = req.body;
    if (!nome || !email || !password || !role) {
      res.status(400).json({ message: 'nome, email, password e role são obrigatórios' }); return;
    }
    const existe = await Utilizador.findOne({ email });
    if (existe) { res.status(400).json({ message: 'Email já registado' }); return; }

    const passwordHash = await bcrypt.hash(password, 10);
    const utilizador = await Utilizador.create({ nome, email, password: passwordHash, role, blocoId: blocoId || null });

    const { password: _, ...safe } = utilizador.toObject();
    res.status(201).json(safe);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const putUtilizador = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { nome, email, role, password, blocoId } = req.body;
    const update: any = { nome, email, role, blocoId: blocoId || null };
    if (password) update.password = await bcrypt.hash(password, 10);

    const utilizador = await Utilizador.findByIdAndUpdate(id, update, { new: true }).select('-password');
    if (!utilizador) { res.status(404).json({ message: 'Utilizador não encontrado' }); return; }
    res.status(200).json(utilizador);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteUtilizador = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const utilizador = await Utilizador.findByIdAndDelete(id);
    if (!utilizador) { res.status(404).json({ message: 'Utilizador não encontrado' }); return; }
    res.status(200).json({ message: 'Utilizador eliminado com sucesso' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
