
import React, { useState } from 'react';
// Split imports to handle missing export errors from react-router-dom
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';
import { loginUser } from '../api';
import { HeartPulse, Mail, Lock, ArrowRight } from 'lucide-react';

interface Props {
  onLogin: (user: any) => void;
}

const Login: React.FC<Props> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await loginUser(email, password);
      onLogin(user);
      navigate('/');
    } catch (err) {
      setError('Invalid email or password. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-200 mb-6">
            <HeartPulse size={40} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">MedPulse HMS</h1>
          <p className="mt-3 text-slate-500 font-medium">Advanced Hospital Management Solution</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 p-8 md:p-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-900"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-900"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              New patient? <Link to="/register" className="text-emerald-600 font-bold hover:underline">Create an account</Link>
            </p>
          </div>
        </div>
        
        <div className="mt-8 grid grid-cols-1 gap-3">
          <div className="text-xs text-center text-slate-400 uppercase font-bold tracking-widest mb-1">Demo Accounts</div>
          <div className="flex gap-2 justify-center">
            <button onClick={() => {setEmail('admin@medpulse.com'); setPassword('password123')}} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-600 hover:border-emerald-500 hover:text-emerald-600 transition-all">ADMIN</button>
            <button onClick={() => {setEmail('sarah@medpulse.com'); setPassword('password123')}} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-600 hover:border-emerald-500 hover:text-emerald-600 transition-all">DOCTOR</button>
            <button onClick={() => {setEmail('john@gmail.com'); setPassword('password123')}} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-600 hover:border-emerald-500 hover:text-emerald-600 transition-all">PATIENT</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
