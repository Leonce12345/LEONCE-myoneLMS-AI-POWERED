import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/auth/login`, {
        email,
        password,
      }, {
        withCredentials: true,
        headers: {
          'ngrok-skip-browser-warning': 'true' 
        }
      });

      const data = response.data;
      console.log("LOGIN RESPONSE:", data);

      const token = data.token || data.accessToken;
      if (token) {
        localStorage.setItem('jwt_token', token);
        localStorage.setItem('token', token);
      }

      const userObj = data.user || data.staff || data.data?.user || data.data || null;
      
      if (userObj) {
        localStorage.setItem('user_data', JSON.stringify(userObj));
        localStorage.setItem('user', JSON.stringify(userObj));
      }

      if (data.requiresOTP || data.requiresOtp) {
        navigate('/otp-verification', { state: { email: email } });
      } else {
        const rawRole = userObj?.role || data.role || data.userRole || 'student';
        const role = String(rawRole).toLowerCase().trim();
        
        console.log("FINAL ROLE FOR REDIRECT:", role);

        if (role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else if (role === 'instructor') {
          navigate('/instructor/dashboard', { replace: true });
        } else {
          navigate('/student/dashboard', { replace: true });
        }
      }
    } catch (error) {
      if (error.response) {
        alert(`Login failed: ${error.response.data?.message || error.response.data?.error || 'Invalid credentials'}`);
      } else {
        alert("Could not connect to the server.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // MATCHED DASHBOARD BACKGROUND & LAYOUT
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex items-center justify-center p-4 relative transition-colors duration-300">
      
      {/* DARK MODE OVERLAY */}
      <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-950/80 pointer-events-none transition-colors duration-300"></div>

      {/* GLASSMORPHISM CARD */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-2xl border border-white/50 dark:border-slate-700 text-center relative z-10 transition-colors duration-300">
        
        {/* ICON */}
        <div className="w-14 h-14 bg-cyan-100 dark:bg-cyan-900/50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-cyan-600 dark:text-cyan-400 shadow-sm">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>

        {/* HEADINGS */}
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2 tracking-tight">Welcome to LeanHub LMS</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">Please enter your credentials to sign in.</p>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="text-left">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
            <div className="relative">
              <input 
                type="email" 
                placeholder="you@example.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-500 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white transition-colors text-sm"
              />
            </div>
          </div>
          
          <div className="text-left">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="w-full h-12 pl-4 pr-12 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-500 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white transition-colors text-sm"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-500 transition-colors flex"
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
            
            <div className="text-right mt-2">
              <Link to="/forgot-password" className="text-sm text-cyan-600 dark:text-cyan-400 font-bold hover:underline">
                Forgot Password?
              </Link>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading} 
            className={`w-full h-12 rounded-xl text-white font-bold text-lg shadow-md mt-2 transition-all flex justify-center items-center ${
              isLoading 
                ? 'bg-cyan-300 dark:bg-cyan-800 cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-lg hover:scale-[1.02]'
            }`}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-8">
          <div className="flex items-center mb-6">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
            <span className="px-4 text-sm text-slate-500 dark:text-slate-400 font-medium">Or</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
          </div>

          {/* KEPT GOOGLE LOGIN, RESTYLED TO MATCH SYSTEM */}
          <a 
            href={`${BACKEND_URL}/auth/google`} 
            className="flex items-center justify-center w-full h-12 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 mr-3" />
            Continue with Google
          </a>
          
          {/* REMOVED FACEBOOK AND TIKTOK AS REQUESTED */}
        </div>
        
        <p className="mt-8 text-sm text-slate-600 dark:text-slate-400 font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}