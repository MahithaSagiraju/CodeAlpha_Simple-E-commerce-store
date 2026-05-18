import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from 'react-icons/fi';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';
import toast from 'react-hot-toast';

const categories = [
  { name: 'Electronics', icon: '📱', color: 'from-blue-500 to-cyan-500' },
  { name: 'Fashion', icon: '👗', color: 'from-pink-500 to-rose-500' },
  { name: 'Beauty', icon: '💄', color: 'from-purple-500 to-violet-500' },
  { name: 'Home', icon: '🏠', color: 'from-amber-500 to-orange-500' },
  { name: 'Sports', icon: '⚽', color: 'from-green-500 to-emerald-500' },
];

const testimonials = [
  { name: 'Priya Sharma', text: 'Amazing quality and fast delivery! ShopVerse is my go-to for online shopping.', rating: 5 },
  { name: 'Rahul Verma', text: 'Best prices and excellent customer service. Highly recommended!', rating: 5 },
  { name: 'Ananya Patel', text: 'Love the product variety and easy checkout process.', rating: 5 },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [f, t] = await Promise.all([
          api.get('/products?featured=true&limit=8'),
          api.get('/products?trending=true&limit=8'),
        ]);
        setFeatured(f.data.data);
        setTrending(t.data.data);
      } catch { /* empty */ }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    try {
      await api.post('/newsletter/subscribe', { email });
      toast.success('Subscribed to newsletter!');
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Subscription failed');
    }
  };

  return (
    <div>
      <section className="relative overflow-hidden gradient-bg min-h-[85vh] flex items-center">
        <motion.div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300 rounded-full blur-3xl" />
        </motion.div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block px-4 py-1.5 rounded-full glass text-sm font-medium mb-6">New Season Collection 2026</span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
              Discover Premium Products at Unbeatable Prices
            </h1>
            <p className="mt-6 text-lg text-white/80 max-w-lg">
              Shop the latest trends in electronics, fashion, beauty, and more. Free delivery on orders above ₹999.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/products" className="btn-primary bg-white text-indigo-600 hover:bg-white/90 shadow-none">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/products?trending=true" className="btn-secondary border-white/30 text-white hover:bg-white/10">
                Trending Deals
              </Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }} className="hidden lg:block">
            <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600" alt="Shopping" className="rounded-3xl shadow-2xl" />
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: FiTruck, title: 'Free Delivery', desc: 'On orders ₹999+' },
            { icon: FiShield, title: 'Secure Payment', desc: '100% protected' },
            { icon: FiRefreshCw, title: 'Easy Returns', desc: '30-day policy' },
            { icon: FiHeadphones, title: '24/7 Support', desc: 'Dedicated help' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-2xl p-4 flex items-center gap-3 card-hover">
              <div className="p-3 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600"><Icon size={24} /></div>
              <div>
                <p className="font-semibold text-sm">{title}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-8">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, i) => (
            <motion.div key={cat.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Link to={`/products?category=${cat.name}`} className={`block p-6 rounded-2xl bg-gradient-to-br ${cat.color} text-white text-center card-hover`}>
                <span className="text-4xl">{cat.icon}</span>
                <p className="mt-2 font-semibold">{cat.name}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <ProductSection title="Featured Products" products={featured} loading={loading} link="/products?featured=true" />
      <ProductSection title="Trending Now" products={trending} loading={loading} link="/products?trending=true" />

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl overflow-hidden relative h-64 bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center p-8">
            <div className="text-white z-10">
              <h3 className="text-2xl font-bold">Summer Sale</h3>
              <p className="mt-2 opacity-90">Up to 50% off on selected items</p>
              <Link to="/products" className="inline-block mt-4 px-6 py-2 bg-white text-indigo-600 rounded-xl font-semibold">Shop Sale</Link>
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden relative h-64 bg-gradient-to-r from-pink-500 to-rose-500 flex items-center p-8">
            <div className="text-white z-10">
              <h3 className="text-2xl font-bold">New Arrivals</h3>
              <p className="mt-2 opacity-90">Fresh styles just dropped</p>
              <Link to="/products" className="inline-block mt-4 px-6 py-2 bg-white text-pink-600 rounded-xl font-semibold">Explore</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-10">What Our Customers Say</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass rounded-2xl p-6">
              <div className="flex gap-1 text-amber-400 mb-4">{'★'.repeat(t.rating)}</div>
              <p className="text-slate-600 dark:text-slate-400 italic">&ldquo;{t.text}&rdquo;</p>
              <p className="mt-4 font-semibold">{t.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="glass rounded-3xl p-8 md:p-12 text-center">
          <h2 className="text-2xl font-bold">Subscribe to Our Newsletter</h2>
          <p className="mt-2 text-slate-500">Get exclusive deals and updates delivered to your inbox</p>
          <form onSubmit={handleNewsletter} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required className="input-field flex-1" />
            <button type="submit" className="btn-primary shrink-0">Subscribe</button>
          </form>
        </div>
      </section>
    </div>
  );
};

const ProductSection = ({ title, products, loading, link }) => (
  <section className="max-w-7xl mx-auto px-4 py-16">
    <div className="flex items-center justify-between mb-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <Link to={link} className="text-indigo-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
        View All <FiArrowRight />
      </Link>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {loading
        ? Array(4).fill(0).map((_, i) => <ProductSkeleton key={i} />)
        : products.map((p) => <ProductCard key={p._id} product={p} />)}
    </div>
  </section>
);

export default HomePage;
