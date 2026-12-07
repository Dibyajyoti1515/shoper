import { Router } from 'express';
import { businessSummary } from '../services/orders.js';
const router = Router();
router.get('/business-summary', async (req, res, next) => { try { res.json(await businessSummary(req.app.locals.db)); } catch (e) { next(e); } });
export default router;
