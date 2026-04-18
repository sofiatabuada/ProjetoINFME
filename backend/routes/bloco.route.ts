import { Router } from 'express';
import { getBlocos, getBloco, putBloco } from '../controllers/bloco.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();
const todos = ['admin', 'enfermeiro_triagem', 'medico_bloco', 'enfermeiro_bloco', 'medico_exames'];

router.get('/',    verifyToken, checkRole(todos), getBlocos);
router.get('/:id', verifyToken, checkRole(todos), getBloco);
router.put('/:id', verifyToken, checkRole(['admin']), putBloco);

export default router;
