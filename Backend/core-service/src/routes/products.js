import { Router } from 'express';
import { createProduct, getProduct, listProducts } from '../services/products.js';
import { productCreateSchema } from '../schemas/products.js';

const router = Router();
router.post('/', async (req, res, next) => { try { res.json(await createProduct(req.app.locals.db, productCreateSchema.parse(req.body))); } catch (e) { next(e); } });
router.get('/', async (req, res, next) => { try { res.json(await listProducts(req.app.locals.db)); } catch (e) { next(e); } });
router.get('/:product_id', async (req, res, next) => { try { const product = await getProduct(req.app.locals.db, req.params.product_id); if (!product) return res.status(404).json({ detail: 'Product not found' }); res.json(product); } catch (e) { next(e); } });
export default router;
