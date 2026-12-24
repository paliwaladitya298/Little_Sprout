# Little Sprout API

Node.js 22.9+ or 24, Express, Mongoose, and MongoDB. From this directory:

```bash
npm ci
npm run seed
npm run dev
```

Copy the keys from `.env.example` into your local `.env` and set `MONGODB_URI` before running the seed. Seed reads the 10 records from the sibling `Frontend` directory and only inserts missing products. The default database is `little_sprout`.

To connect the storefront, set `VITE_API_BASE_URL=http://localhost:4000` in `Frontend/.env.local` and restart the frontend. Set `CORS_ORIGINS` to the storefront origins authorized to call the API. The frontend preserves its local catalog and demo checkout when no API URL is configured.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Verify the MongoDB connection |
| `GET /api/products` | List seeded products |
| `GET /api/products/:id` | Retrieve one product by its slug |
| `POST /api/orders` | Save a guest order with server-calculated totals |

Checkout accepts a UUID v4 request ID, product IDs, sizes, quantities, and delivery details. Retry the same payload with the same request ID. Order history on the storefront keeps a local receipt. The API omits delivery details from its response and has no public order-list endpoint. Checkout records orders and does not charge a payment method.

For a standalone Vercel API project, use `Backend` as its root and configure `MONGODB_URI`, `MONGODB_DB`, and `CORS_ORIGINS` through project environment variables. Configure Atlas to accept traffic from your backend's approved network.

## Customer accounts

Set `JWT_SECRET` in the backend environment to a private, random value of at least 32 bytes. For local development, use the Vite development URL so its auth proxy can forward the session cookie. Production auth requests are forwarded by the storefront's Vercel rewrite.

- `POST /api/auth/register` with name, email, and password. Creates an account and signs in.
- `POST /api/auth/login` with email and password.
- `GET /api/auth/me` reads the current account.
- `POST /api/auth/logout` revokes the JWT session and clears the cookie.

Account authentication leaves guest checkout and browser-local order history available.
