import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiChevronRight } from 'react-icons/fi';
import api from '../services/api';
import { formatPrice } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import DeleteOrderButton from '../components/DeleteOrderButton';

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  Processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  Delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  Cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    setLoading(true);
    api.get('/orders/myorders')
      .then(({ data }) => setOrders(data.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleDeleted = (orderId) => {
    setOrders((prev) => prev.filter((o) => o._id !== orderId));
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">My Orders</h1>
      <p className="text-slate-500 text-sm mb-8">Pending and cancelled orders can be deleted.</p>

      {orders.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl">
          <FiPackage className="mx-auto text-5xl text-slate-400" />
          <h2 className="text-xl font-semibold mt-4">No orders yet</h2>
          <Link to="/products" className="btn-primary mt-6 inline-flex">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-indigo-600">{order.orderId}</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[order.orderStatus] || statusStyles.Pending}`}>
                  {order.orderStatus}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {order.orderedProducts?.slice(0, 4).map((item) => (
                  <img key={item._id} src={item.image} alt={item.title} className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                ))}
                {(order.orderedProducts?.length || 0) > 4 && (
                  <span className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sm font-medium">
                    +{order.orderedProducts.length - 4}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <span className="font-bold">{formatPrice(order.totalAmount)}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <DeleteOrderButton
                    orderId={order._id}
                    orderStatus={order.orderStatus}
                    onDeleted={handleDeleted}
                  />
                  <Link to={`/order-success/${order._id}`} className="text-indigo-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
                    View Details <FiChevronRight />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default OrdersPage;
