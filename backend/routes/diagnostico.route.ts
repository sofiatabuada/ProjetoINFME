import { Router } from 'express';
import { getDiagnosticoPorAvaliacao, postDiagnostico, putDiagnostico } from '../controllers/diagnostico.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();

router.get('/avaliacao/:avaliacaoId', verifyToken, checkRole(['admin', 'medico_bloco', 'enfermeiro_bloco']), getDiagnosticoPorAvaliacao);
router.post('/',    verifyToken, checkRole(['admin', 'medico_bloco']), postDiagnostico);
router.put('/:id',  verifyToken, checkRole(['admin', 'medico_bloco']), putDiagnostico);

export default router;
