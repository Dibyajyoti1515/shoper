import { Router } from 'express';
import { createUser, getUser, login } from '../services/users.js';
import { loginSchema, userCreateSchema } from '../schemas/users.js';

const router = Router();
router.post('/login', async (req, res, next) => { try { const parsed = loginSchema.parse(req.body); res.json(await login(req.app.locals.db, parsed)); } catch (e) { next(e); } });
router.post('/', async (req, res, next) => { try { res.json(await createUser(req.app.locals.db, userCreateSchema.parse(req.body))); } catch (e) { next(e); } });
router.get('/:user_id', async (req, res, next) => { try { const user = await getUser(req.app.locals.db, req.params.user_id); if (!user) return res.status(404).json({ detail: 'User not found' }); res.json(user); } catch (e) { next(e); } });
export default router;
