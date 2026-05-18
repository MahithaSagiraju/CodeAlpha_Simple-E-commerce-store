import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { formatPrice, getDiscount, getEffectivePrice } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const inWishlist = isInWishlist(product._id);
  const discount = getDiscount(product.price, product.discountPrice);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group glass rounded-2xl overflow-hidden card-hover"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Link to={`/products/${product._id}`}>
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/400'}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-3 left-3 px-2 py-1 text-xs font-bold bg-red-500 text-white rounded-lg">
            -{discount}%
          </span>
        )}
        <button
          onClick={() => toggleWishlist(product)}
          className="absolute top-3 right-3 p-2 rounded-full glass hover:scale-110 transition-transform"
        >
          {inWishlist ? <FaHeart className="text-red-500" /> : <FiHeart />}
        </button>
      </div>

      <div className="p-4">
        <p className="text-xs text-indigo-500 font-medium uppercase tracking-wide">{product.brand}</p>
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-sm mt-1 line-clamp-2 hover:text-indigo-600 transition-colors">
            {product.title}
          </h3>
        </Link>
        <div className="flex items-center gap-1 mt-2 text-amber-500">
          <FiStar className="fill-current" />
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {product.ratings?.toFixed(1) || '0.0'} ({product.numReviews || 0})
          </span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-lg font-bold text-indigo-600">{formatPrice(getEffectivePrice(product))}</span>
          {product.discountPrice && (
            <span className="text-sm text-slate-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        <button
          onClick={() => addToCart(product)}
          className="w-full mt-3 btn-primary text-sm py-2.5"
        >
          <FiShoppingCart /> Add to Cart
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
