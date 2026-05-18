import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import api from '../../services/api';
import { formatPrice, getEffectivePrice } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (search) params.set('search', search);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link to="/admin/products/new" className="btn-primary text-sm py-2 px-4">
          <FiPlus /> Add Product
        </Link>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products..."
        className="input-field max-w-md mb-6"
      />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-left text-slate-500">
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-4">
                      <motion.div className="flex items-center gap-3">
                        <img src={p.images?.[0]} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                        <div>
                          <p className="font-medium line-clamp-1">{p.title}</p>
                          <p className="text-xs text-slate-500">{p.brand}</p>
                        </div>
                      </motion.div>
                    </td>
                    <td className="p-4">{p.category}</td>
                    <td className="p-4 font-medium">{formatPrice(getEffectivePrice(p))}</td>
                    <td className="p-4">
                      <span className={p.stock < 10 ? 'text-red-600 font-medium' : ''}>{p.stock}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Link to={`/admin/products/${p._id}/edit`} className="p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-indigo-600">
                          <FiEdit2 />
                        </Link>
                        <button type="button" onClick={() => handleDelete(p._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {products.length === 0 && <p className="p-8 text-center text-slate-500">No products found</p>}
        </div>
      )}
    </motion.div>
  );
};

export default AdminProducts;
