import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();
const LOCAL_KEY = 'guest_wishlist';

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [guestWishlist, setGuestWishlist] = useState(() => JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'));

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.data);
    } catch {
      setWishlist([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) fetchWishlist();
  }, [isAuthenticated, fetchWishlist]);

  useEffect(() => {
    if (!isAuthenticated) localStorage.setItem(LOCAL_KEY, JSON.stringify(guestWishlist));
  }, [guestWishlist, isAuthenticated]);

  const isInWishlist = (productId) => {
    if (isAuthenticated) return wishlist.some((p) => p._id === productId);
    return guestWishlist.some((p) => p._id === productId);
  };

  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      setGuestWishlist((prev) => {
        const exists = prev.some((p) => p._id === product._id);
        if (exists) {
          toast.success('Removed from wishlist');
          return prev.filter((p) => p._id !== product._id);
        }
        toast.success('Added to wishlist');
        return [...prev, product];
      });
      return;
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId: product._id });
      setWishlist(data.data);
      toast.success(data.inWishlist ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Wishlist update failed');
    }
  };

  const wishlistItems = isAuthenticated ? wishlist : guestWishlist;

  return (
    <WishlistContext.Provider value={{ wishlist: wishlistItems, isInWishlist, toggleWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
