import { Router } from 'express';
import { getDoentes, getDoente, postDoente, putDoente, deleteDoente } from '../controllers/doente.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();

const todos = ['enfermeiro_triagem', 'medico_bloco', 'medico_exames'];

router.get('/',    verifyToken, checkRole(todos), getDoentes);
router.get('/:id', verifyToken, checkRole(todos), getDoente);
router.post('/',   verifyToken, checkRole(['enfermeiro_triagem']), postDoente);
router.put('/:id', verifyToken, checkRole(['enfermeiro_triagem']), putDoente);
router.delete('/:id', verifyToken, checkRole(['enfermeiro_triagem']), deleteDoente);

export default router;
