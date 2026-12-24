import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDatabase } from './db.js';
import { Product } from './models.js';
import { createOrder } from './orders.js';
import { createAuthRouter } from './auth.js';

const app = express();
const origins = (process.env.CORS_ORIGINS || 'http://localhost:5174,http://localhost:5173')
  .split(',').map((origin) => origin.trim());

app.use(helmet());
app.use(cors({ origin: origins, methods: ['GET', 'POST', 'OPTIONS'] }));
app.use(express.json({ limit: '24kb' }));

async function requireDatabase(request, response, next) {
  try {
    request.database = await connectDatabase();
  } catch {
    return response.status(503).json({ error: 'The shop database is temporarily unavailable.' });
  }
  next();
}

function presentProduct({ _id, position: _position, ...product }) {
  return { id: _id, ...product };
}

app.get('/api/health', requireDatabase, async (request, response) => {
  await request.database.db.command({ ping: 1 });
  response.json({ status: 'ok' });
});

app.get('/api/products', requireDatabase, async (_request, response) => {
  const products = await Product.find().sort({ position: 1, _id: 1 }).lean();
  response.json(products.map(presentProduct));
});

app.get('/api/products/:id', requireDatabase, async (request, response) => {
  const product = await Product.findById(request.params.id).lean();
  if (!product) return response.status(404).json({ error: 'Product not found.' });
  response.json(presentProduct(product));
});

app.post('/api/orders', requireDatabase, createOrder);

app.use('/api/auth', (_request, response, next) => {
  response.set('Cache-Control', 'no-store');
  next();
}, requireDatabase, createAuthRouter(origins));

app.use((_request, response) => response.status(404).json({ error: 'Endpoint not found.' }));

app.use((error, _request, response, _next) => {
  if (error.type === 'entity.too.large') return response.status(413).json({ error: 'Request body is too large.' });
  if (error.type === 'entity.parse.failed') return response.status(400).json({ error: 'Invalid JSON.' });
  console.error('Little Sprout API request failed', error.name);
  response.status(500).json({ error: 'An unexpected error occurred.' });
});

export default app;
