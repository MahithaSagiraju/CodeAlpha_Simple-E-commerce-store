import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiStar, FiMinus, FiPlus } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import api from '../services/api';
import { formatPrice, getDiscount, getEffectivePrice } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { addToCart, buyNow } = useCart();
  const navigate = useNavigate();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [prodRes, simRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/products/${id}/similar`),
        ]);
        setProduct(prodRes.data.data);
        setSimilar(simRes.data.data);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to leave a review');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/reviews/${id}`, reviewForm);
      setProduct(data.data);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!product) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">😕</p>
        <h2 className="text-2xl font-bold">Product not found</h2>
        <Link to="/products" className="btn-primary mt-6 inline-flex">Browse Products</Link>
      </motion.div>
    );
  }

  const discount = getDiscount(product.price, product.discountPrice);
  const inWishlist = isInWishlist(product._id);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 py-8">
      <motion.div className="grid lg:grid-cols-2 gap-10">
        <div>
          <div className="aspect-square rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src={product.images?.[activeImage] || 'https://via.placeholder.com/600'}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 ${activeImage === i ? 'border-indigo-600' : 'border-transparent'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-indigo-500 font-medium uppercase">{product.brand}</p>
          <h1 className="text-3xl font-bold mt-2">{product.title}</h1>
          <div className="flex items-center gap-2 mt-3 text-amber-500">
            <FiStar className="fill-current" />
            <span className="text-slate-600 dark:text-slate-400">
              {product.ratings?.toFixed(1) || '0.0'} ({product.numReviews || 0} reviews)
            </span>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-3xl font-bold text-indigo-600">{formatPrice(getEffectivePrice(product))}</span>
            {product.discountPrice && (
              <>
                <span className="text-xl text-slate-400 line-through">{formatPrice(product.price)}</span>
                <span className="px-2 py-1 text-sm font-bold bg-red-500 text-white rounded-lg">-{discount}%</span>
              </>
            )}
          </div>
          <p className="mt-6 text-slate-600 dark:text-slate-400 leading-relaxed">{product.description}</p>
          <p className="mt-4 text-sm">
            <span className="font-medium">Category:</span> {product.category} ·{' '}
            <span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </p>

          <div className="flex items-center gap-4 mt-8">
            <motion.div className="flex items-center glass rounded-xl">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-xl">
                <FiMinus />
              </button>
              <span className="px-4 font-semibold min-w-[3rem] text-center">{qty}</span>
              <button type="button" onClick={() => setQty(Math.min(product.stock, qty + 1))} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-xl">
                <FiPlus />
              </button>
            </motion.div>
            <button type="button" onClick={() => toggleWishlist(product)} className="p-3 glass rounded-xl hover:scale-110 transition-transform">
              {inWishlist ? <FaHeart className="text-red-500 text-xl" /> : <FiHeart className="text-xl" />}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <button
              type="button"
              disabled={product.stock < 1}
              onClick={() => addToCart(product, qty)}
              className="flex-1 btn-secondary py-3"
            >
              <FiShoppingCart /> Add to Cart
            </button>
            <button
              type="button"
              disabled={product.stock < 1}
              onClick={async () => {
                const result = await buyNow(product, qty);
                if (result.needsLogin) {
                  toast('Login to complete your purchase', { icon: '🔐' });
                  navigate('/login', { state: { from: '/checkout' } });
                } else if (!result.error) {
                  navigate('/checkout');
                }
              }}
              className="flex-1 btn-primary py-3"
            >
              Buy Now
            </button>
          </div>
        </div>
      </motion.div>

      <section className="mt-16">
        <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
        {product.reviews?.length > 0 ? (
          <div className="space-y-4 mb-8">
            {product.reviews.map((r) => (
              <div key={r._id} className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{r.name || r.user?.name}</p>
                    <motion.div className="flex gap-0.5 text-amber-400 mt-1">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</motion.div>
                  </div>
                  <span className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-3 text-slate-600 dark:text-slate-400">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 mb-8">No reviews yet. Be the first to review!</p>
        )}

        <div className="glass rounded-2xl p-6 max-w-xl">
          <h3 className="font-semibold mb-4">Write a Review</h3>
          <form onSubmit={handleReview} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="input-field mt-1"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Comment</label>
              <textarea
                required
                rows={4}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="input-field mt-1 resize-none"
                placeholder="Share your experience..."
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-8">Similar Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {similar.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </motion.div>
  );
};

export default ProductDetailPage;
