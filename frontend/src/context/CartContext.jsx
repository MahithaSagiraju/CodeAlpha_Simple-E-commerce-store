import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api, { getAuthToken } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();
const LOCAL_CART_KEY = 'guest_cart';

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(false);
  const [guestCart, setGuestCart] = useState(() => JSON.parse(localStorage.getItem(LOCAL_CART_KEY) || '[]'));
  const wasAuthenticated = useRef(false);

  const hasValidAuth = () => !!(isAuthenticated && getAuthToken());

  const fetchCart = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data.data.cart);
      setPrices({
        itemsPrice: data.data.itemsPrice,
        taxPrice: data.data.taxPrice,
        deliveryFee: data.data.deliveryFee,
        discountAmount: data.data.discountAmount,
        totalAmount: data.data.totalAmount,
      });
    } catch {
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasValidAuth()) fetchCart();
    else setCart(null);
  }, [isAuthenticated, fetchCart]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(guestCart));
    }
  }, [guestCart, isAuthenticated]);

  useEffect(() => {
    const mergeGuestCart = async () => {
      if (!isAuthenticated || !getAuthToken()) return;
      if (wasAuthenticated.current) return;

      const guest = JSON.parse(localStorage.getItem(LOCAL_CART_KEY) || '[]');
      if (guest.length > 0) {
        for (const item of guest) {
          try {
            await api.post('/cart/add', {
              productId: item.product._id,
              quantity: item.quantity,
            });
          } catch {
            /* skip failed items */
          }
        }
        localStorage.removeItem(LOCAL_CART_KEY);
        setGuestCart([]);
        toast.success('Cart synced to your account');
      }
      await fetchCart();
    };

    if (isAuthenticated && getAuthToken()) {
      mergeGuestCart();
      wasAuthenticated.current = true;
    } else {
      wasAuthenticated.current = false;
    }
  }, [isAuthenticated, fetchCart]);

  const cartCount = hasValidAuth()
    ? cart?.items?.reduce((a, i) => a + i.quantity, 0) || 0
    : guestCart.reduce((a, i) => a + i.quantity, 0);

  const addToGuestCart = (product, quantity) => {
    setGuestCart((prev) => {
      const idx = prev.findIndex((i) => i.product._id === product._id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity }];
    });
  };

  const addToCart = async (product, quantity = 1) => {
    if (!hasValidAuth()) {
      addToGuestCart(product, quantity);
      toast.success('Added to cart');
      return;
    }
    try {
      await api.post('/cart/add', { productId: product._id, quantity });
      await fetchCart();
      toast.success('Added to cart');
    } catch (err) {
      if (err.response?.status === 401) {
        addToGuestCart(product, quantity);
        toast.success('Added to cart (login to sync across devices)');
        return;
      }
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const updateGuestQuantity = (productId, quantity) => {
    setGuestCart((prev) =>
      prev.map((i) => (i.product._id === productId ? { ...i, quantity } : i))
    );
  };

  const updateQuantity = async (itemId, quantity) => {
    if (!hasValidAuth()) {
      const item = guestCart.find((i) => i.product._id === itemId);
      if (item) updateGuestQuantity(itemId, quantity);
      return;
    }
    try {
      await api.put(`/cart/${itemId}`, { quantity });
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const removeFromCart = async (itemId) => {
    if (!hasValidAuth()) {
      setGuestCart((prev) => prev.filter((i) => i.product._id !== itemId));
      toast.success('Removed from cart');
      return;
    }
    try {
      await api.delete(`/cart/${itemId}`);
      await fetchCart();
      toast.success('Removed from cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Remove failed');
    }
  };

  const applyCoupon = async (code) => {
    if (!hasValidAuth()) {
      toast.error('Please login to apply a coupon');
      return;
    }
    try {
      await api.post('/cart/coupon', { code });
      await fetchCart();
      toast.success('Coupon applied!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const buyNow = async (product, quantity = 1) => {
    if (!hasValidAuth()) {
      addToGuestCart(product, quantity);
      return { needsLogin: true };
    }
    try {
      await api.post('/cart/add', { productId: product._id, quantity });
      await fetchCart();
      return { needsLogin: false };
    } catch (err) {
      if (err.response?.status === 401) {
        addToGuestCart(product, quantity);
        return { needsLogin: true };
      }
      toast.error(err.response?.data?.message || 'Could not proceed to checkout');
      return { needsLogin: false, error: true };
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        prices,
        loading,
        cartCount,
        guestCart,
        hasValidAuth: hasValidAuth(),
        fetchCart,
        addToCart,
        buyNow,
        updateQuantity,
        updateGuestQuantity,
        removeFromCart,
        applyCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
