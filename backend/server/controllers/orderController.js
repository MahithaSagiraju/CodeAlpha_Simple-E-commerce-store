import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { calcOrderPrices } from '../utils/calcPrices.js';

export const createOrder = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart?.items?.length) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }

  let discountPercent = 0;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true });
    if (coupon) {
      discountPercent = coupon.discountPercent;
      coupon.usedCount += 1;
      await coupon.save();
    }
  }

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    title: item.product.title,
    image: item.product.images?.[0] || '',
    price: item.product.discountPrice || item.product.price,
    quantity: item.quantity,
  }));

  const prices = calcOrderPrices(
    cart.items.map((i) => ({ product: i.product, quantity: i.quantity })),
    discountPercent
  );

  if (req.body.paymentMethod === 'online') {
    await new Promise((r) => setTimeout(r, 1500));
  }

  const order = await Order.create({
    user: req.user._id,
    orderedProducts: orderItems,
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod,
    paymentResult:
      req.body.paymentMethod === 'online'
        ? { id: `PAY-${Date.now()}`, status: 'completed', updateTime: new Date().toISOString() }
        : undefined,
    itemsPrice: prices.itemsPrice,
    taxPrice: prices.taxPrice,
    deliveryFee: prices.deliveryFee,
    discountAmount: prices.discountAmount,
    couponCode: cart.couponCode,
    totalAmount: prices.totalAmount,
    isPaid: req.body.paymentMethod === 'online',
    paidAt: req.body.paymentMethod === 'online' ? new Date() : undefined,
  });

  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  cart.items = [];
  cart.couponCode = null;
  await cart.save();

  res.status(201).json({ success: true, data: order });
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('orderedProducts.product')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
};

export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('orderedProducts.product');
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  res.json({ success: true, data: order });
};

export const getAllOrders = async (req, res) => {
  const orders = await Order.find({})
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
};

export const updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  order.orderStatus = req.body.orderStatus || order.orderStatus;
  if (req.body.orderStatus === 'Delivered') {
    order.isDelivered = true;
    order.deliveredAt = new Date();
  }

  const updated = await order.save();
  res.json({ success: true, data: updated });
};

export const deleteOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  const isOwner = order.user.toString() === req.user._id.toString();
  const isAdminUser = req.user.role === 'admin';

  if (!isOwner && !isAdminUser) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this order' });
  }

  const userDeletable = ['Pending', 'Cancelled'].includes(order.orderStatus);
  if (!isAdminUser && !userDeletable) {
    return res.status(400).json({
      success: false,
      message: 'Only pending or cancelled orders can be deleted. Contact support for other orders.',
    });
  }

  if (order.orderStatus !== 'Delivered') {
    for (const item of order.orderedProducts) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }
  }

  await order.deleteOne();
  res.json({ success: true, message: 'Order deleted successfully' });
};
