import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default function OtpVerification() {
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  
  const email = location.state?.email;
  const purpose = location.state?.purpose || 'login';

  useEffect(() => {
    if (!email) {
      navigate('/login');
    }
  }, [email, navigate]);

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    try {
      if (purpose === 'password-reset') {
        const response = await axios.post(`${BACKEND_URL}/api/auth/verify-reset-otp`, {
          email,
          otp,
        }, {
          withCredentials: true,
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });

        const data = response.data;

        sessionStorage.setItem('app_password_reset_email', email);
        if (data.resetToken) {
          sessionStorage.setItem('app_password_reset_token', data.resetToken);
        }

        navigate('/forgot-password', { 
          replace: true,
          state: { 
            step: 3, 
            email: email, 
            resetReady: true 
          } 
        });
        return;
      }

      const response = await axios.post(`${BACKEND_URL}/api/auth/verify-otp`, {
        email,
        otp,
      }, {
        withCredentials: true,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });

      const data = response.data;

      if (!data.token || !data.user) {
        console.error('OTP verification response is missing the token or user:', data);
        alert('Verification succeeded but the server did not return a valid login session.');
        return;
      }

      localStorage.setItem('jwt_token', data.token);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user_data', JSON.stringify(data.user));
      localStorage.setItem('user', JSON.stringify(data.user));

      const role = String(data.user?.role || 'student').toLowerCase().trim();
      
      if (role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (role === 'instructor') {
        navigate('/instructor/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }

    } catch (error) {
      if (error.response) {
        alert(`Verification failed: ${error.response.data?.error || error.response.data?.message || 'Invalid code'}`);
      } else {
        alert("Could not connect to the server.");
      }
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex items-center justify-center p-4 relative transition-colors duration-300">
      <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-950/80 pointer-events-none transition-colors duration-300"></div>
      
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-2xl border border-white/50 dark:border-slate-700 text-center relative z-10 transition-colors duration-300">
        
        <div className="w-14 h-14 bg-cyan-100 dark:bg-cyan-900/50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-cyan-600 dark:text-cyan-400 shadow-sm">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>

        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2 tracking-tight">
          {purpose === 'password-reset' ? 'Verify Reset Code' : 'Enter 2FA Code'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">
          {purpose === 'password-reset' ? 'We sent a password reset code to' : 'We sent a 6-digit code to'} <br/>
          <strong className="text-slate-800 dark:text-white">{email}</strong>
        </p>

        <form onSubmit={handleVerifyOTP} className="flex flex-col gap-5">
          <input 
            type="text" 
            placeholder="123456" 
            value={otp} 
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            maxLength="6" 
            required 
            className="w-full h-14 px-4 text-center tracking-[0.5em] rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-500 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white transition-colors text-xl font-bold"
          />
          <button 
            type="submit" 
            className="w-full h-12 rounded-xl text-white font-bold text-lg shadow-md mt-2 transition-all flex justify-center items-center bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-lg hover:scale-[1.02]"
          >
            Verify Code
          </button>
        </form>

        <p className="mt-8 text-sm text-slate-600 dark:text-slate-400 font-medium">
          Didn't receive it or want to use a different account?{' '}
          <Link to="/login" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}