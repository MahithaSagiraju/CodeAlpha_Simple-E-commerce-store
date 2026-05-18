import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';
import DeleteOrderButton from '../../components/DeleteOrderButton';
import toast from 'react-hot-toast';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders')
      .then(({ data }) => setOrders(data.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleted = (orderId) => {
    setOrders((prev) => prev.filter((o) => o._id !== orderId));
  };

  const updateStatus = async (orderId, orderStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { orderStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.data : o)));
      toast.success('Order status updated');
    } catch {
      toast.error('Update failed');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="text-2xl font-bold mb-6">Manage Orders</h1>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-left text-slate-500">
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="p-4 font-medium">{o.orderId}</td>
                  <td className="p-4">
                    <p>{o.user?.name}</p>
                    <p className="text-xs text-slate-500">{o.user?.email}</p>
                  </td>
                  <td className="p-4 font-medium">{formatPrice(o.totalAmount)}</td>
                  <td className="p-4 capitalize">{o.paymentMethod}</td>
                  <td className="p-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="input-field py-1.5 text-sm min-w-[130px]"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-4">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">
                    <DeleteOrderButton
                      orderId={o._id}
                      orderStatus={o.orderStatus}
                      onDeleted={handleDeleted}
                      variant="icon"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.length === 0 && <p className="p-8 text-center text-slate-500">No orders yet</p>}
      </div>
    </motion.div>
  );
};

export default AdminOrders;
