import { Router } from 'express';
import { getDoentes, getDoente, postDoente, putDoente, deleteDoente } from '../controllers/doente.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();

const todos = ['admin', 'enfermeiro_triagem', 'medico_bloco', 'enfermeiro_bloco', 'medico_exames'];

router.get('/',    verifyToken, checkRole(todos), getDoentes);
router.get('/:id', verifyToken, checkRole(todos), getDoente);
router.post('/',   verifyToken, checkRole(['admin', 'enfermeiro_triagem']), postDoente);
router.put('/:id', verifyToken, checkRole(['admin', 'enfermeiro_triagem']), putDoente);
router.delete('/:id', verifyToken, checkRole(['admin']), deleteDoente);

export default router;
