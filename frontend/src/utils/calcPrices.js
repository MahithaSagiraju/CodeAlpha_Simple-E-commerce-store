export const TAX_RATE = 0.18;
export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_THRESHOLD = 999;

export const calcOrderPrices = (items, discountPercent = 0) => {
  const itemsPrice = items.reduce((acc, item) => {
    const price = item.product?.discountPrice ?? item.product?.price ?? item.price ?? 0;
    return acc + price * item.quantity;
  }, 0);

  const taxPrice = Math.round(itemsPrice * TAX_RATE);
  const deliveryFee = itemsPrice >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const discountAmount = Math.round((itemsPrice * discountPercent) / 100);
  const totalAmount = itemsPrice + taxPrice + deliveryFee - discountAmount;

  return { itemsPrice, taxPrice, deliveryFee, discountAmount, totalAmount };
};
