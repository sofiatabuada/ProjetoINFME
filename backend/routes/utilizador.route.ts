import { Router } from 'express';
import { getUtilizadores, getUtilizador, postUtilizador, putUtilizador, deleteUtilizador } from '../controllers/utilizador.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();

router.get('/',    verifyToken, checkRole(['admin']), getUtilizadores);
router.get('/:id', verifyToken, checkRole(['admin']), getUtilizador);
router.post('/',   verifyToken, checkRole(['admin']), postUtilizador);
router.put('/:id', verifyToken, checkRole(['admin']), putUtilizador);
router.delete('/:id', verifyToken, checkRole(['admin']), deleteUtilizador);

export default router;
