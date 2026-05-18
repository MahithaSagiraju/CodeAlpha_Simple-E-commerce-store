import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const getDashboardStats = async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find({}).sort({ createdAt: -1 }),
  ]);

  const revenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1;
    return acc;
  }, {});

  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const month = d.toLocaleString('default', { month: 'short' });
    const monthOrders = orders.filter((o) => {
      const od = new Date(o.createdAt);
      return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
    });
    last6Months.push({
      month,
      revenue: monthOrders.reduce((a, o) => a + o.totalAmount, 0),
      orders: monthOrders.length,
    });
  }

  const categorySales = await Order.aggregate([
    { $unwind: '$orderedProducts' },
    {
      $lookup: {
        from: 'products',
        localField: 'orderedProducts.product',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: '$product' },
    { $group: { _id: '$product.category', count: { $sum: '$orderedProducts.quantity' } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalProducts,
      totalOrders,
      revenue,
      statusCounts,
      monthlyStats: last6Months,
      categorySales,
      recentOrders: orders.slice(0, 10),
    },
  });
};

export const getAllUsers = async (req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 });
  res.json({ success: true, data: users });
};

export const updateUserRole = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.role = req.body.role;
  await user.save();
  res.json({ success: true, data: { _id: user._id, name: user.name, role: user.role } });
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
};
