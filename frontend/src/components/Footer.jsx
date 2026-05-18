import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiYoutube, FiMail } from 'react-icons/fi';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <h3 className="text-2xl font-extrabold text-white mb-4">ShopVerse</h3>
          <p className="text-sm leading-relaxed">Your one-stop destination for premium products. Quality, speed, and satisfaction guaranteed.</p>
          <div className="flex gap-4 mt-4">
            {[FiFacebook, FiTwitter, FiInstagram, FiYoutube].map((Icon, i) => (
              <a key={i} href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 transition-colors">
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {['/', '/products', '/cart', '/orders'].map((path) => (
              <li key={path}>
                <Link to={path} className="hover:text-indigo-400 transition-colors capitalize">
                  {path === '/' ? 'Home' : path.slice(1)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Categories</h4>
          <ul className="space-y-2 text-sm">
            {['Electronics', 'Fashion', 'Beauty', 'Home', 'Sports'].map((cat) => (
              <li key={cat}>
                <Link to={`/products?category=${cat}`} className="hover:text-indigo-400 transition-colors">{cat}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><FiMail /> support@shopverse.com</li>
            <li>+91 98765 43210</li>
            <li>Mumbai, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} ShopVerse. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
