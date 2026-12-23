import mongoose from 'mongoose';

let connection;

export function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    return Promise.reject(new Error('MongoDB is not configured'));
  }

  connection ??= mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB || 'little_sprout',
    // Each warm API instance reuses a small pool for this storefront's short queries.
    maxPoolSize: 5,
    // Fail an HTTP request quickly when the cluster is unavailable.
    serverSelectionTimeoutMS: 5000,
  }).then((client) => client.connection).catch((error) => {
    connection = undefined;
    throw error;
  });

  return connection;
}
