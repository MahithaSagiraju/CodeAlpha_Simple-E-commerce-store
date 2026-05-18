import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch, FiShoppingCart, FiUser, FiMenu, FiX, FiSun, FiMoon,
  FiLogOut, FiPackage, FiHeart, FiSettings,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSuggestions([]);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (search.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get(`/products/search/suggestions?q=${search}`);
        setSuggestions(data.data);
      } catch { setSuggestions([]); }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSuggestions([]);
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl font-extrabold gradient-text">ShopVerse</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl relative" ref={searchRef}>
            <div className="relative w-full">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products, brands..."
                className="input-field pl-11 py-2.5"
              />
              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden z-50"
                  >
                    {suggestions.map((s) => (
                      <Link
                        key={s._id}
                        to={`/products/${s._id}`}
                        onClick={() => { setSearch(''); setSuggestions([]); }}
                        className="flex items-center gap-3 p-3 hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                      >
                        <img src={s.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <p className="text-sm font-medium line-clamp-1">{s.title}</p>
                          <p className="text-xs text-slate-500">{s.brand}</p>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>

          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={toggleDarkMode} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {darkMode ? <FiSun size={20} /> : <FiMoon size={20} />}
            </button>

            <Link to="/cart" className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <FiShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setDropdown(!dropdown)}
                  className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                </button>
                <AnimatePresence>
                  {dropdown && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-52 glass rounded-xl py-2 shadow-xl"
                    >
                      <p className="px-4 py-2 text-sm font-semibold border-b border-slate-200 dark:border-slate-700">{user.name}</p>
                      <Link to="/dashboard" onClick={() => setDropdown(false)} className="flex items-center gap-2 px-4 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-sm">
                        <FiUser /> Dashboard
                      </Link>
                      <Link to="/orders" onClick={() => setDropdown(false)} className="flex items-center gap-2 px-4 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-sm">
                        <FiPackage /> Orders
                      </Link>
                      <Link to="/wishlist" onClick={() => setDropdown(false)} className="flex items-center gap-2 px-4 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-sm">
                        <FiHeart /> Wishlist
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setDropdown(false)} className="flex items-center gap-2 px-4 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-sm text-indigo-600">
                          <FiSettings /> Admin Panel
                        </Link>
                      )}
                      <button onClick={() => { logout(); setDropdown(false); }} className="flex items-center gap-2 px-4 py-2 w-full hover:bg-red-50 dark:hover:bg-red-950/30 text-sm text-red-600">
                        <FiLogOut /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Register</Link>
              </div>
            )}

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2">
              {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-slate-200 dark:border-slate-800 overflow-hidden"
          >
            <form onSubmit={handleSearch} className="p-4">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="input-field" />
            </form>
            <div className="px-4 pb-4 space-y-2">
              <Link to="/products" onClick={() => setMenuOpen(false)} className="block py-2">Products</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block py-2">Dashboard</Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)} className="block py-2">Orders</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block py-2">Admin</Link>}
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="block py-2 text-red-600">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2">Login</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="block py-2">Register</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
