import { useEffect, useState } from 'react';
import { useShop } from '../context/useShop';
import ProductItem from '../components/ProductItem';
import Searchbar from '../components/Searchbar';

export default function Collection() {
  const { products, search } = useShop();
  const [query, setQuery] = useState(search.trim().toLowerCase());
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('featured');
  const categories = [...new Set(products.map((product) => product.category))];

  useEffect(() => {
    const timeout = setTimeout(() => setQuery(search.trim().toLowerCase()), 400);
    return () => clearTimeout(timeout);
  }, [search]);

  const visible = products.filter((product) =>
    (!category || product.category === category) &&
    `${product.name} ${product.category}`.toLowerCase().includes(query),
  );
  if (sort === 'low') visible.sort((a, b) => a.price - b.price);
  if (sort === 'high') visible.sort((a, b) => b.price - a.price);

  return (
    <section className="page">
      <h1>Shop kidswear</h1>
      <div className="catalog-controls">
        <Searchbar />
        <div className="field"><label htmlFor="catalog-category">Category</label><select id="catalog-category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select></div>
        <div className="field"><label htmlFor="catalog-sort">Sort by</label><select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select></div>
      </div>
      <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
      {visible.length ? <div className="product-grid">{visible.map((product) => <ProductItem key={product.id} product={product} />)}</div> : <p className="panel">No products match your search or category.</p>}
    </section>
  );
}
