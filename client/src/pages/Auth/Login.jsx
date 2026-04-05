import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import api from '../../api/axiosInstance';
import { UserCircle, ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setCredentials } = useAuthStore();

  const isSuperadminPath = location.pathname === '/superadmin';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
  useAuthStore.getState().logout();

  const res = await api.post('auth/login', { identifier, password });
      const { token, ...user } = res.data;
      
      if (isSuperadminPath && user.role !== 'superadmin') {
        setError('Unauthorized path for this role.');
        setLoading(false);
        return;
      }

      setCredentials(user, token);

      if (user.role === 'superadmin') navigate('/superadmin/dashboard');
      else if (user.role === 'staff') navigate('/staff/dashboard');
      else navigate('/student/dashboard');

    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-50 antialiased overflow-hidden relative">
      {/* Background blobs for aesthetics */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full blur-[100px] opacity-20 -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-100 rounded-full blur-[100px] opacity-20 -ml-48 -mb-48" />

      <div className="w-full max-w-md animate-fade-in relative z-10 px-4">
        <div className="bg-white p-10 rounded-[32px] shadow-2xl shadow-slate-200 border border-slate-100 flex flex-col">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl flex justify-center items-center mb-6 shadow-xl shadow-blue-500/20 group hover:rotate-6 transition-transform duration-500">
              {isSuperadminPath ? <ShieldCheck size={40} className="text-white" /> : <UserCircle size={40} className="text-white" />}
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isSuperadminPath ? 'Secure Access' : 'SmartPortal'}
            </h2>
            <p className="text-slate-400 mt-2 text-sm font-medium">
              {isSuperadminPath ? 'Administrator Control Panel' : 'Welcome back! Please enter your details.'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-xs font-bold border border-red-100 text-center animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-1.5 capitalize">
              <label className="text-[11px] font-bold text-slate-400 flex items-center gap-2 px-1 uppercase tracking-widest leading-none mb-1">
                 <Mail size={12} /> Email or Username
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="input-field normal-case h-12"
                required
                placeholder="mail@student.com"
              />
            </div>
            <div className="space-y-1.5 capitalize">
              <label className="text-[11px] font-bold text-slate-400 flex items-center gap-2 px-1 uppercase tracking-widest leading-none mb-1">
                 <Lock size={12} /> Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field normal-case h-12"
                required
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="primary-button w-full h-12 flex items-center justify-center gap-2 mt-4 text-sm uppercase tracking-widest"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          {!isSuperadminPath && (
            <div className="mt-10 pt-8 border-t border-slate-50 text-center">
              <p className="text-sm text-slate-500 font-medium hover:text-slate-600 transition-colors">
                New to the portal?{' '}
                <Link to="/register" className="text-blue-600 font-bold hover:text-blue-700 decoration-none group inline-flex items-center gap-1">
                  Create an account <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </p>
            </div>
          )}
        </div>
        
        <p className="text-center mt-8 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] opacity-40">
           SmartRequest Management System • 2026
        </p>
      </div>
    </div>
  );
};

export default Login;
