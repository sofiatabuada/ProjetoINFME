import { Request, Response, NextFunction } from 'express';

export const checkRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const auth = res.locals.auth;

    if (!auth) {
      res.status(401).json({ message: 'Utilizador não autenticado' });
      return;
    }

    if (!roles.includes(auth.role)) {
      res.status(403).json({ message: 'Acesso negado: permissões insuficientes' });
      return;
    }

    next();
  };
};
