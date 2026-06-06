import { Router } from 'express';
import { getDiagnosticoPorAvaliacao, postDiagnostico, putDiagnostico } from '../controllers/diagnostico.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();

router.get('/avaliacao/:avaliacaoId', verifyToken, checkRole(['medico_bloco']), getDiagnosticoPorAvaliacao);
router.post('/',    verifyToken, checkRole(['medico_bloco']), postDiagnostico);
router.put('/:id',  verifyToken, checkRole(['medico_bloco']), putDiagnostico);

export default router;
