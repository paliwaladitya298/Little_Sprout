# Little Sprout Kidswear

This frontend uses the Forever storefront's React, Vite, Tailwind CSS, and React Router setup. Start it from this directory:

```bash
npm ci
npm run dev
```

Use `npm run build` to build the frontend and `npm run lint` to check the source.

Edit the 10-product catalog in `src/data/products.json`. Each image path points to a local WebP under `public/kidswear`. The shop context keeps bag contents and demo orders in browser storage. The checkout demonstrates placing an order locally and makes no payments.
