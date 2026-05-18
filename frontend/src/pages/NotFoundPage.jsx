import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

const NotFoundPage = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center"
  >
    <p className="text-8xl font-extrabold gradient-text">404</p>
    <h1 className="text-3xl font-bold mt-4">Page Not Found</h1>
    <p className="text-slate-500 mt-2 max-w-md">
      The page you are looking for does not exist or has been moved.
    </p>
    <div className="flex flex-wrap gap-4 mt-8">
      <Link to="/" className="btn-primary"><FiHome /> Go Home</Link>
      <button type="button" onClick={() => window.history.back()} className="btn-secondary">
        <FiArrowLeft /> Go Back
      </button>
    </div>
  </motion.div>
);

export default NotFoundPage;
