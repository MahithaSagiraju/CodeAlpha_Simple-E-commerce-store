import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUpload, FiX } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const emptyForm = {
  title: '',
  description: '',
  price: '',
  discountPrice: '',
  category: '',
  brand: '',
  stock: '',
  featured: false,
  trending: false,
};

const AdminProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(data.data.categories));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/products/${id}`)
      .then(({ data }) => {
        const p = data.data;
        setForm({
          title: p.title,
          description: p.description,
          price: String(p.price),
          discountPrice: p.discountPrice ? String(p.discountPrice) : '',
          category: p.category,
          brand: p.brand,
          stock: String(p.stock),
          featured: p.featured,
          trending: p.trending,
        });
        setExistingImages(p.images || []);
      })
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleImages = (e) => {
    setNewImages(Array.from(e.target.files));
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (typeof val === 'boolean') formData.append(key, String(val));
        else if (val !== '') formData.append(key, val);
      });
      newImages.forEach((file) => formData.append('images', file));

      if (isEdit) {
        await api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated');
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Product' : 'Add Product'}</h1>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
        <div>
          <label className="text-sm font-medium">Title</label>
          <input name="title" required value={form.title} onChange={handleChange} className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Description</label>
          <textarea name="description" required rows={4} value={form.description} onChange={handleChange} className="input-field mt-1 resize-none" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Price (₹)</label>
            <input name="price" type="number" required min="0" value={form.price} onChange={handleChange} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Discount Price (₹)</label>
            <input name="discountPrice" type="number" min="0" value={form.discountPrice} onChange={handleChange} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Category</label>
            <input name="category" required list="categories" value={form.category} onChange={handleChange} className="input-field mt-1" />
            <datalist id="categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className="text-sm font-medium">Brand</label>
            <input name="brand" required value={form.brand} onChange={handleChange} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Stock</label>
            <input name="stock" type="number" required min="0" value={form.stock} onChange={handleChange} className="input-field mt-1" />
          </div>
        </div>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="trending" checked={form.trending} onChange={handleChange} />
            Trending
          </label>
        </div>

        <div>
          <label className="text-sm font-medium">Images</label>
          {existingImages.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-2 mb-3">
              {existingImages.map((img, i) => (
                <div key={i} className="relative">
                  <img src={img} alt="" className="w-20 h-20 rounded-lg object-cover" />
                  <button type="button" onClick={() => removeExistingImage(i)} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full">
                    <FiX size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <label className="mt-2 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer hover:border-indigo-500 transition-colors">
            <FiUpload className="text-2xl text-slate-400" />
            <span className="text-sm text-slate-500 mt-2">Upload images (max 5)</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImages} />
          </label>
          {newImages.length > 0 && <p className="text-sm text-slate-500 mt-2">{newImages.length} file(s) selected</p>}
        </div>

        <div className="flex gap-4 pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </motion.div>
  );
};

export default AdminProductForm;
