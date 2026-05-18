import { motion } from 'framer-motion';

const LoadingSpinner = ({ fullScreen = false, size = 'md' }) => {
  const sizes = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-14 h-14' };

  const spinner = (
    <motion.div
      className={`${sizes[size]} border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 rounded-full`}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return <motion.div className="flex justify-center py-12">{spinner}</motion.div>;
};

export default LoadingSpinner;
