import { Router } from 'express';
import { getSintomas, getSintoma, postSintoma, putSintoma, deleteSintoma } from '../controllers/sintoma.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();
const todos = ['admin', 'enfermeiro_triagem', 'medico_bloco', 'enfermeiro_bloco', 'medico_exames'];

router.get('/',    verifyToken, checkRole(todos), getSintomas);
router.get('/:id', verifyToken, checkRole(todos), getSintoma);
router.post('/',   verifyToken, checkRole(['admin']), postSintoma);
router.put('/:id', verifyToken, checkRole(['admin']), putSintoma);
router.delete('/:id', verifyToken, checkRole(['admin']), deleteSintoma);

export default router;
