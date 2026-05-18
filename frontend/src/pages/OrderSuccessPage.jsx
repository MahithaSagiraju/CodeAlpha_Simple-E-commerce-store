import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiPackage } from 'react-icons/fi';
import api from '../services/api';
import { formatPrice } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import DeleteOrderButton from '../components/DeleteOrderButton';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto px-4 py-16 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.2 }}
        className="w-20 h-20 mx-auto rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center"
      >
        <FiCheckCircle className="text-5xl text-green-600" />
      </motion.div>
      <h1 className="text-3xl font-bold mt-6">Order Placed Successfully!</h1>
      <p className="text-slate-500 mt-2">Thank you for shopping with ShopVerse</p>

      {order ? (
        <div className="glass rounded-2xl p-6 mt-8 text-left">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-4">
            <div>
              <p className="text-sm text-slate-500">Order ID</p>
              <p className="font-bold text-lg text-indigo-600">{order.orderId}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
              {order.orderStatus}
            </span>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <p><span className="text-slate-500">Payment:</span> {order.paymentMethod === 'online' ? 'Paid Online' : 'Cash on Delivery'}</p>
            <p><span className="text-slate-500">Total:</span> <span className="font-bold">{formatPrice(order.totalAmount)}</span></p>
            <p><span className="text-slate-500">Items:</span> {order.orderedProducts?.length || 0}</p>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-slate-500">Order details could not be loaded.</p>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
        <Link to="/orders" className="btn-primary"><FiPackage /> View Orders</Link>
        <Link to="/products" className="btn-secondary">Continue Shopping</Link>
        {order && (
          <DeleteOrderButton
            orderId={order._id}
            orderStatus={order.orderStatus}
            onDeleted={() => navigate('/orders')}
          />
        )}
      </div>
    </motion.div>
  );
};

export default OrderSuccessPage;
