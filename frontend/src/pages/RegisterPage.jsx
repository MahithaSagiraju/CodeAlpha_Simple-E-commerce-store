import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validators';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(form.email)) return toast.error('Invalid email address');
    const passErrors = validatePassword(form.password);
    if (passErrors.length) return toast.error(passErrors[0]);
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');

    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name', label: 'Full Name', icon: FiUser, type: 'text' },
    { key: 'email', label: 'Email', icon: FiMail, type: 'email' },
    { key: 'phone', label: 'Phone Number', icon: FiPhone, type: 'tel' },
  ];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass rounded-3xl p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-center">Create Account</h1>
          <p className="text-center text-slate-500 mt-2">Join ShopVerse today</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {fields.map(({ key, label, icon: Icon, type }) => (
              <div key={key}>
                <label className="text-sm font-medium mb-1 block">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-field pl-11" />
                </div>
              </div>
            ))}
            {['password', 'confirmPassword'].map((key) => (
              <div key={key}>
                <label className="text-sm font-medium mb-1 block">{key === 'password' ? 'Password' : 'Confirm Password'}</label>
                <motion.div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPass ? 'text' : 'password'} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-field pl-11 pr-11" />
                  {key === 'password' && (
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPass ? <FiEyeOff /> : <FiEye />}
                    </button>
                  )}
                </motion.div>
              </div>
            ))}
            <button type="submit" disabled={loading} className="w-full btn-primary mt-2">
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center mt-6 text-sm text-slate-500">
            Already have an account? <Link to="/login" className="text-indigo-600 font-medium">Login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
