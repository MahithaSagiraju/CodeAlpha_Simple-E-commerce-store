import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const USER_DELETABLE = ['Pending', 'Cancelled'];

const DeleteOrderButton = ({ orderId, orderStatus, onDeleted, variant = 'button' }) => {
  const { isAdmin } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const canDelete = isAdmin || USER_DELETABLE.includes(orderStatus);
  if (!canDelete) return null;

  const handleDelete = async () => {
    const msg = isAdmin
      ? 'Delete this order permanently? Stock will be restored if not delivered.'
      : 'Delete this order? This cannot be undone.';
    if (!window.confirm(msg)) return;

    setDeleting(true);
    try {
      await api.delete(`/orders/${orderId}`);
      toast.success('Order deleted');
      onDeleted?.(orderId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete order');
    } finally {
      setDeleting(false);
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        title="Delete order"
        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors disabled:opacity-50"
      >
        <FiTrash2 size={18} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 border border-red-200 dark:border-red-900 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
    >
      <FiTrash2 size={16} />
      {deleting ? 'Deleting...' : 'Delete Order'}
    </button>
  );
};

export default DeleteOrderButton;
