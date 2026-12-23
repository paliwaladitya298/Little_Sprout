import { Schema, model } from 'mongoose';

const productSchema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, required: true },
  sizes: { type: [String], required: true },
  description: { type: String, required: true },
  position: { type: Number, required: true },
}, { versionKey: false });

const itemSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  size: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
}, { _id: false });

const orderSchema = new Schema({
  _id: { type: String, required: true },
  fingerprint: { type: String, required: true },
  items: { type: [itemSchema], required: true },
  delivery: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
  },
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, required: true },
  total: { type: Number, required: true },
  status: { type: String, enum: ['received'], default: 'received' },
  date: { type: Date, default: Date.now },
}, { versionKey: false });

export const Product = model('Product', productSchema);
export const Order = model('Order', orderSchema);
