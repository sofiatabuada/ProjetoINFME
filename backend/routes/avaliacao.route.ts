import { Router } from 'express';
import {
  getAvaliacoes, getListaEspera, getAvaliacoesPorBloco,
  getAvaliacao, postAvaliacao, patchEstadoAvaliacao,
  getAvaliacaoXML, getXSD
} from '../controllers/avaliacao.controller';
import { verifyToken } from '../auth/verifyToken';
import { checkRole } from '../middleware/checkRole';

const router = Router();
const todos = ['admin', 'enfermeiro_triagem', 'medico_bloco', 'enfermeiro_bloco', 'medico_exames'];

router.get('/lista-espera',         verifyToken, checkRole(todos), getListaEspera);
router.get('/bloco/:blocoId',        verifyToken, checkRole(todos), getAvaliacoesPorBloco);
router.get('/schema/xsd',            verifyToken, checkRole(todos), getXSD);
router.get('/:id/xml',               verifyToken, checkRole(todos), getAvaliacaoXML);
router.get('/',                      verifyToken, checkRole(todos), getAvaliacoes);
router.get('/:id',                   verifyToken, checkRole(todos), getAvaliacao);
router.post('/',                     verifyToken, checkRole(['admin', 'enfermeiro_triagem']), postAvaliacao);
router.patch('/:id/estado',          verifyToken, checkRole(todos), patchEstadoAvaliacao);

export default router;
