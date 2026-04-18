// routes/login.route.ts
import { Router } from 'express';
import { loginUtilizador } from '../controllers/login.controller';
const loginRouter = Router();
loginRouter.post('/', loginUtilizador);
export default loginRouter;
