import Coupon from '../models/Coupon.js';

export const validateCoupon = async (req, res) => {
  const coupon = await Coupon.findOne({ code: req.params.code.toUpperCase(), isActive: true });
  if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon' });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return res.status(400).json({ success: false, message: 'Coupon expired' });
  }
  res.json({
    success: true,
    data: { code: coupon.code, discountPercent: coupon.discountPercent, minOrderAmount: coupon.minOrderAmount },
  });
};
