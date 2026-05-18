import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { calcOrderPrices } from '../utils/calcPrices.js';

export const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
    cart = await Cart.findById(cart._id).populate('items.product');
  }

  let discountPercent = 0;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true });
    if (coupon) discountPercent = coupon.discountPercent;
  }

  const prices = calcOrderPrices(
    cart.items.map((i) => ({ product: i.product, quantity: i.quantity })),
    discountPercent
  );

  res.json({ success: true, data: { cart, ...prices } });
};

export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: 'Insufficient stock' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const idx = cart.items.findIndex((i) => i.product.toString() === productId);
  if (idx > -1) {
    cart.items[idx].quantity += quantity;
    if (cart.items[idx].quantity > product.stock) {
      return res.status(400).json({ success: false, message: 'Insufficient stock' });
    }
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  cart = await Cart.findById(cart._id).populate('items.product');
  res.json({ success: true, data: cart });
};

export const updateCartItem = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

  const item = cart.items.id(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

  const product = await Product.findById(item.product);
  if (req.body.quantity > product.stock) {
    return res.status(400).json({ success: false, message: 'Insufficient stock' });
  }

  item.quantity = req.body.quantity;
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product');
  res.json({ success: true, data: populated });
};

export const removeFromCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

  cart.items = cart.items.filter((i) => i._id.toString() !== req.params.id);
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product');
  res.json({ success: true, data: populated });
};

export const clearCart = async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: null });
  res.json({ success: true, message: 'Cart cleared' });
};

export const applyCoupon = async (req, res) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon' });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return res.status(400).json({ success: false, message: 'Coupon expired' });
  }
  if (coupon.usedCount >= coupon.maxUses) {
    return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
  }

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { couponCode: coupon.code },
    { new: true, upsert: true }
  ).populate('items.product');

  res.json({ success: true, data: cart, discountPercent: coupon.discountPercent });
};
