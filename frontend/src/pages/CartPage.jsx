import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMinus, FiPlus, FiTrash2, FiTag } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, getEffectivePrice } from '../utils/format';
import { calcOrderPrices } from '../utils/calcPrices';
import LoadingSpinner from '../components/LoadingSpinner';

const CartPage = () => {
  const { isAuthenticated } = useAuth();
  const {
    cart,
    prices,
    loading,
    guestCart,
    hasValidAuth,
    updateQuantity,
    updateGuestQuantity,
    removeFromCart,
    applyCoupon,
  } = useCart();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState('');

  const items = hasValidAuth ? cart?.items || [] : guestCart;
  const guestPrices = !hasValidAuth ? calcOrderPrices(guestCart) : prices;
  const p = hasValidAuth ? prices : guestPrices;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!coupon.trim()) return;
    await applyCoupon(coupon.trim());
    setCoupon('');
  };

  const changeQty = (item, delta) => {
    const newQty = Math.max(1, Math.min(item.product.stock, item.quantity + delta));
    if (hasValidAuth) {
      updateQuantity(item._id, newQty);
    } else {
      updateGuestQuantity(item.product._id, newQty);
    }
  };

  if (loading && hasValidAuth) return <LoadingSpinner fullScreen />;

  if (!items.length) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">🛒</p>
        <h2 className="text-2xl font-bold">Your cart is empty</h2>
        <p className="text-slate-500 mt-2">Add some products to get started</p>
        <Link to="/products" className="btn-primary mt-6 inline-flex">Shop Now</Link>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const product = item.product;
            const itemId = item._id || product._id;
            return (
              <div key={itemId} className="glass rounded-2xl p-4 flex gap-4">
                <Link to={`/products/${product._id}`} className="shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img src={product.images?.[0] || 'https://via.placeholder.com/96'} alt={product.title} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${product._id}`} className="font-semibold hover:text-indigo-600 line-clamp-2">{product.title}</Link>
                  <p className="text-indigo-600 font-bold mt-1">{formatPrice(getEffectivePrice(product))}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center glass rounded-lg">
                      <button
                        type="button"
                        onClick={() => changeQty(item, -1)}
                        disabled={item.quantity <= 1}
                        className="p-2 disabled:opacity-50"
                      >
                        <FiMinus size={16} />
                      </button>
                      <span className="px-3 text-sm font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQty(item, 1)}
                        disabled={item.quantity >= product.stock}
                        className="p-2 disabled:opacity-50"
                      >
                        <FiPlus size={16} />
                      </button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(itemId)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg">
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass rounded-2xl p-6 h-fit sticky top-24">
          <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
          {hasValidAuth && (
            <form onSubmit={handleApplyCoupon} className="flex gap-2 mb-6">
              <div className="relative flex-1">
                <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Coupon code"
                  className="input-field pl-9 py-2 text-sm"
                />
              </div>
              <button type="submit" className="btn-secondary py-2 px-4 text-sm">Apply</button>
            </form>
          )}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(p.itemsPrice)}</span></div>
            <div className="flex justify-between"><span>Tax (18%)</span><span>{formatPrice(p.taxPrice)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{p.deliveryFee ? formatPrice(p.deliveryFee) : 'Free'}</span></div>
            {p.discountAmount > 0 && (
              <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(p.discountAmount)}</span></div>
            )}
            <div className="flex justify-between font-bold text-lg pt-3 border-t border-slate-200 dark:border-slate-700">
              <span>Total</span><span className="text-indigo-600">{formatPrice(p.totalAmount)}</span>
            </div>
          </div>
          {hasValidAuth ? (
            <button type="button" onClick={() => navigate('/checkout')} className="w-full btn-primary mt-6">
              Proceed to Checkout
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/login', { state: { from: '/checkout' } })}
                className="w-full btn-primary mt-6"
              >
                Login & Checkout
              </button>
              <p className="text-xs text-slate-500 text-center mt-3">
                New here?{' '}
                <Link to="/register" state={{ from: '/checkout' }} className="text-indigo-600 font-medium">
                  Create an account
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default CartPage;
