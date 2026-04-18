import { Router } from 'express';
import { getExamesPendentes, getExamesPorAvaliacao, postExame, patchResultadoExame } from '../controllers/exame.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();
const todos = ['admin', 'enfermeiro_triagem', 'medico_bloco', 'enfermeiro_bloco', 'medico_exames'];

router.get('/pendentes',                  verifyToken, checkRole(['admin', 'medico_exames']), getExamesPendentes);
router.get('/avaliacao/:avaliacaoId',     verifyToken, checkRole(todos), getExamesPorAvaliacao);
router.post('/',                          verifyToken, checkRole(['admin', 'medico_bloco']), postExame);
router.patch('/:id/resultado',            verifyToken, checkRole(['admin', 'medico_exames']), patchResultadoExame);

export default router;
