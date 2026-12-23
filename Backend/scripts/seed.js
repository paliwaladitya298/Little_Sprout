import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/db.js';
import { Product } from '../src/models.js';

try {
  const source = new URL('../../Frontend/src/data/products.json', import.meta.url);
  const catalog = JSON.parse(await readFile(source, 'utf8'));
  const products = catalog.map(({ id, ...product }, position) => ({ _id: id, ...product, position }));
  await Promise.all(products.map((product) => new Product(product).validate()));

  await connectDatabase();
  // Seed missing products without overwriting products already edited in MongoDB.
  const result = await Product.bulkWrite(products.map(({ _id, ...product }) => ({
    updateOne: { filter: { _id }, update: { $setOnInsert: product }, upsert: true },
  })));
  console.log(`Catalog seed complete: ${result.upsertedCount} added, ${result.matchedCount} already present.`);
} catch (error) {
  console.error('Catalog seed failed. Check the MongoDB environment and connection access.', error.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
