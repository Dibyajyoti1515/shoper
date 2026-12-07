import { Router } from 'express';
import { businessSummary, chartData, createOrder, getOrder, getUserOrders } from '../services/orders.js';
import { orderCreateSchema } from '../schemas/orders.js';

const router = Router();
router.post('/', async (req, res, next) => { try { res.json(await createOrder(req.app.locals.db, orderCreateSchema.parse(req.body))); } catch (e) { next(e); } });
router.get('/chart-data', async (req, res, next) => { try { res.json(await chartData(req.app.locals.db)); } catch (e) { next(e); } });
router.get('/user/:user_id', async (req, res, next) => { try { res.json(await getUserOrders(req.app.locals.db, req.params.user_id)); } catch (e) { next(e); } });
router.get('/:order_id', async (req, res, next) => { try { const order = await getOrder(req.app.locals.db, req.params.order_id); if (!order) return res.status(404).json({ detail: 'Order not found' }); res.json(order); } catch (e) { next(e); } });
export default router;
