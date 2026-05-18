import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || '',
    page: searchParams.get('page') || '1',
    featured: searchParams.get('featured') || '',
    trending: searchParams.get('trending') || '',
  };

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(data.data.categories));
  }, []);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
        params.set('limit', '12');
        const { data } = await api.get(`/products?${params}`);
        setProducts(data.data);
        setPagination(data.pagination);
      } catch { setProducts([]); }
      finally { setLoading(false); }
    };
    fetch();
  }, [searchParams]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium">Category</label>
        <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)} className="input-field mt-1">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium">Min Price</label>
          <input type="number" value={filters.minPrice} onChange={(e) => updateFilter('minPrice', e.target.value)} className="input-field mt-1" placeholder="0" />
        </div>
        <div>
          <label className="text-sm font-medium">Max Price</label>
          <input type="number" value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)} className="input-field mt-1" placeholder="100000" />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Sort By</label>
        <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)} className="input-field mt-1">
          <option value="">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="name">Name A-Z</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-slate-500 mt-1">{pagination.total || 0} products found</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden btn-secondary py-2 px-4">
          <FiFilter /> Filters
        </button>
      </div>

      <div className="flex gap-8">
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="glass rounded-2xl p-6 sticky top-24">
            <h3 className="font-semibold mb-4">Filters</h3>
            <FilterPanel />
          </div>
        </aside>

        {showFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilters(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-80 glass p-6 overflow-y-auto">
              <h3 className="font-semibold mb-4">Filters</h3>
              <FilterPanel />
            </div>
          </div>
        )}

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {Array(6).fill(0).map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-6xl mb-4">🔍</p>
              <h3 className="text-xl font-semibold">No products found</h3>
              <p className="text-slate-500 mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-10">
              <button
                disabled={pagination.page <= 1}
                onClick={() => updateFilter('page', String(pagination.page - 1))}
                className="btn-secondary py-2 px-4 disabled:opacity-50"
              >
                <FiChevronLeft />
              </button>
              <span className="text-sm">Page {pagination.page} of {pagination.pages}</span>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => updateFilter('page', String(pagination.page + 1))}
                className="btn-secondary py-2 px-4 disabled:opacity-50"
              >
                <FiChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
