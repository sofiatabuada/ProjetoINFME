import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Utilizador from '../models/utilizador.model';
import { SECRET } from '../auth/verifyToken';

export const loginUtilizador = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Email e password são obrigatórios' });
      return;
    }

    const utilizador = await Utilizador.findOne({ email });

    if (!utilizador) {
      res.status(401).json({ message: 'Credenciais inválidas' });
      return;
    }

    const passwordValida = await bcrypt.compare(password, utilizador.password);

    if (!passwordValida) {
      res.status(401).json({ message: 'Credenciais inválidas' });
      return;
    }

    const token = jwt.sign(
      { id: utilizador._id, nome: utilizador.nome, role: utilizador.role, blocoId: utilizador.blocoId },
      SECRET,
      { expiresIn: '12h' }
    );

    res.status(200).json({
      token,
      role: utilizador.role,
      utilizador: {
        id: utilizador._id,
        nome: utilizador.nome,
        email: utilizador.email,
        role: utilizador.role,
        blocoId: utilizador.blocoId,
      },
    });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
