import { useShop } from '../context/useShop';

export default function Searchbar() {
  const { search, setSearch } = useShop();
  return (
    <label className="field search-field">
      <span>Search the collection</span>
      <input type="search" placeholder="Try hoodie or joggers" value={search} onChange={(event) => setSearch(event.target.value)} />
    </label>
  );
}
