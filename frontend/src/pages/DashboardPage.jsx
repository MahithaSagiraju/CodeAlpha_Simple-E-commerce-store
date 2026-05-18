import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMapPin, FiPackage, FiHeart, FiPlus, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { formatPrice } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import DeleteOrderButton from '../components/DeleteOrderButton';
import toast from 'react-hot-toast';

const emptyAddress = { fullName: '', phone: '', street: '', city: '', state: '', zipCode: '', country: 'India', isDefault: false };

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-800',
  Processing: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-purple-100 text-purple-800',
  Delivered: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800',
};

const DashboardPage = () => {
  const { user, updateProfile } = useAuth();
  const { wishlist } = useWishlist();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', password: '' });
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '', phone: user.phone || '', password: '' });
    }
  }, [user]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [addrRes, ordersRes] = await Promise.all([
          api.get('/users/addresses'),
          api.get('/orders/myorders'),
        ]);
        setAddresses(addrRes.data.data);
        setOrders(ordersRes.data.data);
      } catch { /* empty */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: profile.name, email: profile.email, phone: profile.phone };
      if (profile.password) payload.password = profile.password;
      await updateProfile(payload);
      setProfile((p) => ({ ...p, password: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users/addresses', addressForm);
      setAddresses(data.data);
      setAddressForm(emptyAddress);
      setShowAddressForm(false);
      toast.success('Address added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const { data } = await api.delete(`/users/addresses/${id}`);
      setAddresses(data.data);
      toast.success('Address removed');
    } catch {
      toast.error('Failed to delete address');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'addresses', label: 'Addresses', icon: FiMapPin },
    { id: 'orders', label: 'Orders', icon: FiPackage },
    { id: 'wishlist', label: 'Wishlist', icon: FiHeart },
  ];

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">My Dashboard</h1>
      <p className="text-slate-500 mb-8">Welcome back, {user?.name}</p>

      <div className="flex flex-wrap gap-2 mb-8">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-colors ${tab === id ? 'bg-indigo-600 text-white' : 'glass hover:bg-indigo-50 dark:hover:bg-indigo-950/30'}`}
          >
            <Icon /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="glass rounded-2xl p-6 max-w-lg">
          <h2 className="font-semibold text-lg mb-4">Edit Profile</h2>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Phone</label>
              <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">New Password (optional)</label>
              <input type="password" value={profile.password} onChange={(e) => setProfile({ ...profile, password: e.target.value })} className="input-field mt-1" placeholder="Leave blank to keep current" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {tab === 'addresses' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">Saved Addresses</h2>
            <button type="button" onClick={() => setShowAddressForm(!showAddressForm)} className="btn-secondary py-2 px-4 text-sm">
              <FiPlus /> Add Address
            </button>
          </div>
          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="glass rounded-2xl p-6 mb-6 grid sm:grid-cols-2 gap-4">
              {['fullName', 'phone', 'street', 'city', 'state', 'zipCode', 'country'].map((field) => (
                <div key={field} className={field === 'street' ? 'sm:col-span-2' : ''}>
                  <label className="text-sm font-medium capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                  <input
                    required={field !== 'country'}
                    value={addressForm[field]}
                    onChange={(e) => setAddressForm({ ...addressForm, [field]: e.target.value })}
                    className="input-field mt-1"
                  />
                </div>
              ))}
              <label className="sm:col-span-2 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} />
                Set as default address
              </label>
              <button type="submit" className="btn-primary sm:col-span-2">Save Address</button>
            </form>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            {addresses.map((a) => (
              <div key={a._id} className="glass rounded-2xl p-5 relative">
                {a.isDefault && <span className="absolute top-3 right-3 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Default</span>}
                <p className="font-semibold">{a.fullName}</p>
                <p className="text-sm text-slate-500 mt-2">{a.street}</p>
                <p className="text-sm text-slate-500">{a.city}, {a.state} {a.zipCode}</p>
                <p className="text-sm text-slate-500">{a.phone}</p>
                <button type="button" onClick={() => handleDeleteAddress(a._id)} className="mt-3 text-red-500 text-sm flex items-center gap-1 hover:underline">
                  <FiTrash2 size={14} /> Remove
                </button>
              </div>
            ))}
            {addresses.length === 0 && <p className="text-slate-500 col-span-2">No addresses saved yet.</p>}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-slate-500">No orders yet. <Link to="/products" className="text-indigo-600">Shop now</Link></p>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="glass rounded-2xl p-5 flex flex-wrap justify-between gap-4">
                <div>
                  <p className="font-bold text-indigo-600">{order.orderId}</p>
                  <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold h-fit ${statusStyles[order.orderStatus]}`}>{order.orderStatus}</span>
                <p className="font-bold">{formatPrice(order.totalAmount)}</p>
                <DeleteOrderButton
                  orderId={order._id}
                  orderStatus={order.orderStatus}
                  onDeleted={(orderId) => setOrders((prev) => prev.filter((o) => o._id !== orderId))}
                  variant="icon"
                />
              </div>
            ))
          )}
          <Link to="/orders" className="text-indigo-600 text-sm font-medium">View all orders →</Link>
        </div>
      )}

      {tab === 'wishlist' && (
        <div>
          {wishlist.length === 0 ? (
            <p className="text-slate-500">Your wishlist is empty. <Link to="/products" className="text-indigo-600">Browse products</Link></p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {wishlist.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default DashboardPage;
