import 'dotenv/config';
import express from 'express';
import { db } from './config/database.js';
import { internalAuth } from './middleware/internalAuth.js';
import { errors, notFound } from './middleware/errors.js';
import users from './routes/users.js';
import products from './routes/products.js';

const app = express();
app.use(express.json());
app.locals.db = db;
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'core-service' }));
app.use(internalAuth);
app.use('/users', users);
app.use('/products', products);
app.use(notFound);
app.use(errors);
app.listen(Number(process.env.PORT || 8080), '0.0.0.0', () => console.log(JSON.stringify({ level: 'info', message: 'core-service listening' })));
