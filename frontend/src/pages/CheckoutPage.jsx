import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCreditCard, FiTruck } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, getEffectivePrice } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const emptyAddress = { fullName: '', phone: '', street: '', city: '', state: '', zipCode: '', country: 'India' };

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, prices, loading, fetchCart } = useCart();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [shipping, setShipping] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetchCart();
    const loadAddresses = async () => {
      try {
        const { data } = await api.get('/users/addresses');
        setAddresses(data.data);
        const def = data.data.find((a) => a.isDefault) || data.data[0];
        if (def) {
          setShipping({
            fullName: def.fullName,
            phone: def.phone,
            street: def.street,
            city: def.city,
            state: def.state,
            zipCode: def.zipCode,
            country: def.country || 'India',
          });
        } else if (user) {
          setShipping((s) => ({ ...s, fullName: user.name, phone: user.phone || '' }));
        }
      } catch { /* empty */ }
    };
    loadAddresses();
  }, [fetchCart, user]);

  const handleChange = (e) => setShipping({ ...shipping, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cart?.items?.length) {
      toast.error('Your cart is empty');
      return;
    }
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', { shippingAddress: shipping, paymentMethod });
      navigate(`/order-success/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const items = cart?.items || [];
  if (!items.length) {
    navigate('/cart');
    return null;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {addresses.length > 0 && (
            <div className="glass rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Saved Addresses</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {addresses.map((a) => (
                  <button
                    key={a._id}
                    type="button"
                    onClick={() => setShipping({
                      fullName: a.fullName,
                      phone: a.phone,
                      street: a.street,
                      city: a.city,
                      state: a.state,
                      zipCode: a.zipCode,
                      country: a.country || 'India',
                    })}
                    className="text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-colors"
                  >
                    <p className="font-medium">{a.fullName}</p>
                    <p className="text-sm text-slate-500 mt-1">{a.street}, {a.city}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="glass rounded-2xl p-6">
            <h2 className="font-semibold mb-4">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <input name="fullName" required value={shipping.fullName} onChange={handleChange} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <input name="phone" required value={shipping.phone} onChange={handleChange} className="input-field mt-1" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium">Street Address</label>
                <input name="street" required value={shipping.street} onChange={handleChange} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">City</label>
                <input name="city" required value={shipping.city} onChange={handleChange} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">State</label>
                <input name="state" required value={shipping.state} onChange={handleChange} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">ZIP Code</label>
                <input name="zipCode" required value={shipping.zipCode} onChange={handleChange} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Country</label>
                <input name="country" required value={shipping.country} onChange={handleChange} className="input-field mt-1" />
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <h2 className="font-semibold mb-4">Payment Method</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="sr-only" />
                <FiTruck className="text-xl" />
                <div>
                  <p className="font-medium">Cash on Delivery</p>
                  <p className="text-xs text-slate-500">Pay when you receive</p>
                </div>
              </label>
              <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'online' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="sr-only" />
                <FiCreditCard className="text-xl" />
                <div>
                  <p className="font-medium">Pay Online</p>
                  <p className="text-xs text-slate-500">Simulated secure payment</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 h-fit sticky top-24">
          <h2 className="font-semibold mb-4">Order Items</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {items.map((item) => (
              <div key={item._id} className="flex gap-3 text-sm">
                <img src={item.product.images?.[0]} alt="" className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="line-clamp-1 font-medium">{item.product.title}</p>
                  <p className="text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-medium">{formatPrice(getEffectivePrice(item.product) * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(prices.itemsPrice)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatPrice(prices.taxPrice)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{prices.deliveryFee ? formatPrice(prices.deliveryFee) : 'Free'}</span></div>
            {prices.discountAmount > 0 && (
              <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(prices.discountAmount)}</span></div>
            )}
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span><span className="text-indigo-600">{formatPrice(prices.totalAmount)}</span>
            </div>
          </div>
          <button type="submit" disabled={placing} className="w-full btn-primary mt-6">
            {placing ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default CheckoutPage;
