import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { secureFetch } from '../utils/authApi';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resetReady, setResetReady] = useState(false);

  useEffect(() => {
    const stateEmail = location.state?.email;
    const purpose = location.state?.purpose;
    if (stateEmail) setEmail(stateEmail);
    else {
      const stored = sessionStorage.getItem('app_password_reset_email');
      if (stored) setEmail(stored);
    }
    if (purpose === 'password-reset' || sessionStorage.getItem('app_password_reset_token')) {
      setResetReady(true);
    }
  }, [location.state]);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, checks: {} };
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    };
    return { score: Object.values(checks).filter(Boolean).length, checks };
  }, [password]);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return alert('Enter email');
    setIsLoading(true);
    try {
      await secureFetch('/api/auth/forgot-password', { method: 'POST', body: { email: cleanEmail } });
      sessionStorage.setItem('app_password_reset_email', cleanEmail);
      navigate('/otp-verification', { replace: true, state: { email: cleanEmail, purpose: 'password-reset' } });
    } catch (err) { alert(err.message); }
    finally { setIsLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    if (!email ||!resetReady) { navigate('/login'); return; }
    if (password!== confirmPassword) return alert('Passwords do not match');
    if (passwordStrength.score < 4) return alert('Weak password: need 8+, uppercase, number, special');
    setIsLoading(true);
    try {
      const token = sessionStorage.getItem('app_password_reset_token') || '';
      await secureFetch('/api/auth/reset-password', { method: 'POST', body: { email: email.trim().toLowerCase(), newPassword: password,...(token? { resetToken: token } : {}) } });
      localStorage.clear();
      sessionStorage.removeItem('app_password_reset_email');
      sessionStorage.removeItem('app_password_reset_token');
      alert('Password reset successful!');
      navigate('/login', { replace: true });
    } catch (err) { alert(err.message); }
    finally { setIsLoading(false); }
  };

  if (resetReady) {
    const isResetMode = location.pathname.includes('reset') || location.state?.purpose === 'password-reset' || sessionStorage.getItem('app_password_reset_token');
    if (isResetMode) {
      return (
        <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex items-center justify-center p-4 relative transition-colors duration-300">
          <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-950/80 pointer-events-none transition-colors duration-300"></div>
          
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-2xl border border-white/50 dark:border-slate-700 text-center relative z-10 transition-colors duration-300">
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2 tracking-tight">Reset Password</h2>
            <p className="text-sm text-cyan-600 dark:text-cyan-400 mb-8 font-medium">{email}</p>
            
            <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
              <div className="relative">
                <input 
                  type={showPassword? 'text' : 'password'} 
                  placeholder="New Password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                  className="w-full h-12 pl-4 pr-16 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-500 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white transition-colors text-sm"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-cyan-600 dark:text-cyan-400 font-bold hover:underline"
                >
                  {showPassword? 'Hide' : 'Show'}
                </button>
              </div>
              
              <div className="relative">
                <input 
                  type={showConfirmPassword? 'text' : 'password'} 
                  placeholder="Confirm Password" 
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  required 
                  className="w-full h-12 pl-4 pr-16 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-500 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white transition-colors text-sm"
                />
                <button 
                  type="button" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-cyan-600 dark:text-cyan-400 font-bold hover:underline"
                >
                  {showConfirmPassword? 'Hide' : 'Show'}
                </button>
              </div>

              <button 
                type="submit" 
                disabled={isLoading} 
                className={`w-full h-12 rounded-xl text-white font-bold text-lg shadow-md mt-2 transition-all flex justify-center items-center ${isLoading ? 'bg-cyan-300 dark:bg-cyan-800 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-lg hover:scale-[1.02]'}`}
              >
                {isLoading? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex items-center justify-center p-4 relative transition-colors duration-300">
      <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-950/80 pointer-events-none transition-colors duration-300"></div>
      
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-2xl border border-white/50 dark:border-slate-700 text-center relative z-10 transition-colors duration-300">
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2 tracking-tight">Forgot Password</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">Enter your email and we'll send you a verification code.</p>
        
        <form onSubmit={handleRequestReset} className="flex flex-col gap-5">
          <input 
            type="email" 
            placeholder="you@example.com" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
            className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-500 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white transition-colors text-sm"
          />
          
          <button 
            type="submit" 
            disabled={isLoading} 
            className={`w-full h-12 rounded-xl text-white font-bold text-lg shadow-md mt-2 transition-all flex justify-center items-center ${isLoading ? 'bg-cyan-300 dark:bg-cyan-800 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-lg hover:scale-[1.02]'}`}
          >
            {isLoading? 'Sending...' : 'Send Code'}
          </button>
          
          <div className="text-center text-sm text-slate-600 dark:text-slate-400 font-medium mt-2">
            <span>Remember your password? </span>
            <Link to="/login" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;