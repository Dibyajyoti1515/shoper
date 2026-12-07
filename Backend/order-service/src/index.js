import 'dotenv/config';
import express from 'express';
import { db } from './config/database.js';
import { internalAuth } from './middleware/internalAuth.js';
import { errors, notFound } from './middleware/errors.js';
import orders from './routes/orders.js';
import internal from './routes/internal.js';

const app = express();
app.use(express.json());
app.locals.db = db;
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'order-service' }));
app.use(internalAuth);
app.use('/orders', orders);
app.use('/internal', internal);
app.use(notFound);
app.use(errors);
app.listen(Number(process.env.PORT || 8080), '0.0.0.0', () => console.log(JSON.stringify({ level: 'info', message: 'order-service listening' })));
