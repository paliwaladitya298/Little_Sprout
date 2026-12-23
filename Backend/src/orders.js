import { createHash } from 'node:crypto';
import { z } from 'zod';
import { Order, Product } from './models.js';

const deliveryFee = 49;
const orderInput = z.object({
  requestId: z.uuid({ version: 'v4' }),
  items: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]{1,80}$/),
    size: z.string().trim().min(1).max(20),
    quantity: z.number().int().min(1).max(999),
  })).min(1).max(40),
  delivery: z.object({
    name: z.string().trim().min(1).max(100),
    address: z.string().trim().min(1).max(250),
    city: z.string().trim().min(1).max(100),
    postalCode: z.string().trim().regex(/^\d{6}$/),
  }),
});

function presentOrder(order) {
  const { _id, date, items, subtotal, deliveryFee, total, status } = order;
  return { id: _id, date, items, subtotal, deliveryFee, total, status };
}

function replyToRetry(response, order, fingerprint) {
  if (order.fingerprint !== fingerprint) {
    return response.status(409).json({ error: 'This checkout reference has already been used.' });
  }
  return response.json(presentOrder(order));
}

export async function createOrder(request, response) {
  const result = orderInput.safeParse(request.body);
  if (!result.success) {
    return response.status(400).json({ error: 'Check the delivery details and item quantities (1–999 per size).' });
  }

  const { requestId, delivery } = result.data;
  const items = result.data.items.sort((a, b) => a.id.localeCompare(b.id) || a.size.localeCompare(b.size));
  if (new Set(items.map(({ id, size }) => JSON.stringify([id, size]))).size !== items.length) {
    return response.status(400).json({ error: 'Combine duplicate bag items before checkout.' });
  }

  const fingerprint = createHash('sha256').update(JSON.stringify({ delivery, items })).digest('hex');
  const previous = await Order.findById(requestId).lean();
  if (previous) return replyToRetry(response, previous, fingerprint);

  const products = await Product.find({ _id: { $in: items.map(({ id }) => id) } }).lean();
  const byId = new Map(products.map((product) => [product._id, product]));
  const snapshots = [];

  for (const item of items) {
    const product = byId.get(item.id);
    if (!product?.sizes.includes(item.size)) {
      return response.status(400).json({ error: 'An item or size is no longer available.' });
    }
    snapshots.push({ ...item, name: product.name, unitPrice: product.price });
  }

  const subtotal = snapshots.reduce((total, item) => total + item.unitPrice * item.quantity, 0);

  try {
    const order = await Order.create({
      _id: requestId, fingerprint, delivery, items: snapshots, subtotal, deliveryFee, total: subtotal + deliveryFee,
    });
    return response.status(201).json(presentOrder(order.toObject()));
  } catch (error) {
    if (error.code !== 11000) throw error;
    const concurrentOrder = await Order.findById(requestId).lean();
    if (!concurrentOrder) throw error;
    return replyToRetry(response, concurrentOrder, fingerprint);
  }
}
