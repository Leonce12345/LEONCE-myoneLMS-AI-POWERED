import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { secureFetch } from '../utils/authApi';

const LearnHubSphereBackground = () => {
  const canvasRef = useRef(null);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      setIsMobile(width < 768);
    };
    window.addEventListener('resize', handleResize);

    const clusters = [];
    const makeCluster = (latMin, latMax, lonMin, lonMax, count) => {
      for (let i = 0; i < count; i++) {
        const lat = latMin + Math.random() * (latMax - latMin);
        const lon = lonMin + Math.random() * (lonMax - lonMin);
        clusters.push({ lat, lon, size: 1.2 + Math.random() * 2.4 });
      }
    };
    makeCluster(-42, 58, -125, -35, 160);
    makeCluster(-36, 48, -22, 52, 170);
    makeCluster(-5, 64, 48, 145, 190);
    makeCluster(-38, 12, 110, 158, 75);

    const particles = Array.from({ length: 85 }, () => ({
      x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.0004, vy: (Math.random() - 0.5) * 0.0004,
      color: Math.random() > 0.5 ? '#00f0ff' : '#ff2ec4', alpha: 0.25 + Math.random() * 0.6,
    }));

    const binaryBits = Array.from({ length: 28 }, () => ({
      x: Math.random(), y: Math.random(), text: Math.random() > 0.5 ? '01' : '10', alpha: 0.15 + Math.random() * 0.28,
    }));

    let rotY = 0; let time = 0;
    const project = (latDeg, lonDeg, radius, rot) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180 + rot;
      const x = Math.cos(lat) * Math.sin(lon);
      const y = Math.sin(lat);
      const z = Math.cos(lat) * Math.cos(lon);
      return { x: x * radius, y: -y * radius, z };
    };

    const draw = () => {
      time += 0.008; rotY += 0.0026;
      const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.02, width * 0.5, height * 0.5, Math.max(width, height) * 0.85);
      bgGrad.addColorStop(0, '#0a1235'); bgGrad.addColorStop(0.55, '#07091c'); bgGrad.addColorStop(1, '#02030a');
      ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, width, height);

      const cx = width / 2; const cy = height / 2;
      const R = width < 768 ? Math.min(width, height) * 0.46 : Math.max(width, height) * 0.44;

      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.045)'; ctx.lineWidth = 1;
      const gridSize = Math.max(48, width / 24);
      for (let gx = 0; gx < width; gx += gridSize) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke(); }
      for (let gy = 0; gy < height; gy += gridSize) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke(); }
      ctx.restore();

      ctx.save(); ctx.font = '12px monospace';
      binaryBits.forEach((b) => { ctx.fillStyle = `rgba(120, 220, 255, ${b.alpha})`; ctx.fillText(b.text, b.x * width, b.y * height); });
      ctx.restore();

      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
        ctx.save(); ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color; ctx.shadowBlur = 14; ctx.shadowColor = p.color;
        ctx.beginPath(); ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });

      const auraLeft = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.18, R * 0.1, cx - R * 0.42, cy - R * 0.18, R * 0.98);
      auraLeft.addColorStop(0, 'rgba(0, 225, 255, 0.4)'); auraLeft.addColorStop(1, 'rgba(0, 225, 255, 0)');
      ctx.fillStyle = auraLeft; ctx.beginPath(); ctx.arc(cx, cy, R * 1.4, 0, Math.PI * 2); ctx.fill();

      const auraRight = ctx.createRadialGradient(cx + R * 0.42, cy + R * 0.18, R * 0.1, cx + R * 0.42, cy + R * 0.18, R * 0.98);
      auraRight.addColorStop(0, 'rgba(255, 46, 196, 0.44)'); auraRight.addColorStop(1, 'rgba(255, 46, 196, 0)');
      ctx.fillStyle = auraRight; ctx.beginPath(); ctx.arc(cx, cy, R * 1.4, 0, Math.PI * 2); ctx.fill();

      const earthGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      earthGrad.addColorStop(0, 'rgba(0, 200, 255, 0.28)');
      earthGrad.addColorStop(0.45, 'rgba(12, 22, 62, 0.58)');
      earthGrad.addColorStop(0.75, 'rgba(135, 30, 180, 0.34)');
      earthGrad.addColorStop(1, 'rgba(255, 46, 190, 0.38)');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = earthGrad; ctx.fill(); ctx.clip();

      for (let lat = -78; lat <= 78; lat += 12) {
        ctx.beginPath(); let started = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = project(lat, lon, R, rotY);
          if (!started) { ctx.moveTo(cx + p.x, cy + p.y); started = true; } else ctx.lineTo(cx + p.x, cy + p.y);
        }
        const g = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
        g.addColorStop(0, 'rgba(0, 240, 255, 0.38)'); g.addColorStop(0.5, 'rgba(80, 140, 255, 0.22)'); g.addColorStop(1, 'rgba(255, 46, 196, 0.38)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.stroke();
      }

      for (let lon = -180; lon < 180; lon += 12) {
        ctx.beginPath(); let started = false;
        for (let lat = -90; lat <= 90; lat += 4) {
          const p = project(lat, lon, R, rotY);
          if (p.z < -0.12) continue;
          if (!started) { ctx.moveTo(cx + p.x, cy + p.y); started = true; } else ctx.lineTo(cx + p.x, cy + p.y);
        }
        const g = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
        g.addColorStop(0, 'rgba(0, 225, 255, 0.4)'); g.addColorStop(1, 'rgba(255, 46, 196, 0.4)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.stroke();
      }

      const projectedPts = clusters.map((c) => ({ ...project(c.lat, c.lon, R, rotY), size: c.size }));
      for (let i = 0; i < projectedPts.length; i++) {
        const a = projectedPts[i]; if (a.z < 0) continue;
        for (let j = i + 1; j < projectedPts.length; j++) {
          const b = projectedPts[j]; if (b.z < 0) continue;
          if (Math.hypot(a.x - b.x, a.y - b.y) < R * 0.085) {
            const isRight = a.x + b.x > 0;
            ctx.strokeStyle = isRight ? `rgba(255, 60, 200, ${0.28 * a.z})` : `rgba(0, 235, 255, ${0.3 * a.z})`;
            ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx + a.x, cy + a.y); ctx.lineTo(cx + b.x, cy + b.y); ctx.stroke();
          }
        }
      }
      projectedPts.forEach((p) => {
        if (p.z < -0.1) return;
        const color = p.x > 0 ? '#ff3ec8' : '#00f0ff';
        ctx.save(); ctx.globalAlpha = Math.max(0.18, p.z); ctx.fillStyle = color; ctx.shadowBlur = 12; ctx.shadowColor = color;
        ctx.beginPath(); ctx.arc(cx + p.x, cy + p.y, p.size * (0.65 + p.z * 0.55), 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });

      for (let k = 0; k < 3; k++) {
        const t = time * (1 + k * 0.3) + k * 2;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 1.5; a += 0.07) {
          const rx = R * (0.58 + k * 0.16), ry = R * (0.24 + k * 0.1);
          const px = cx + Math.cos(a + t) * rx, py = cy + Math.sin(a + t * 0.8) * ry;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(0, 240, 255, 0.45)' : 'rgba(255, 46, 196, 0.45)';
        ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();

      const rimGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      rimGrad.addColorStop(0, '#00f0ff'); rimGrad.addColorStop(0.5, '#6366f1'); rimGrad.addColorStop(1, '#ff2ec4');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = rimGrad; ctx.lineWidth = 4; ctx.shadowBlur = 35; ctx.shadowColor = '#00e5ff'; ctx.stroke(); ctx.restore();

      const drawOrbit = (rx, ry, angle, color1, color2, speed) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
        const grad = ctx.createLinearGradient(-rx, 0, rx, 0);
        grad.addColorStop(0, color1); grad.addColorStop(1, color2);
        ctx.strokeStyle = grad; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        const pulseAngle = time * speed;
        ctx.fillStyle = '#fff'; ctx.shadowBlur = 18; ctx.shadowColor = color2;
        ctx.beginPath(); ctx.arc(Math.cos(pulseAngle) * rx, Math.sin(pulseAngle) * ry, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      drawOrbit(R * 1.08, R * 0.32, -0.35, 'rgba(0,240,255,0.6)', 'rgba(255,46,196,0.6)', 1.4);
      drawOrbit(R * 1.18, R * 0.26, 0.42, 'rgba(255,46,196,0.55)', 'rgba(0,240,255,0.55)', -1.1);
      drawOrbit(R * 0.98, R * 0.98, 0, 'rgba(0,240,255,0.25)', 'rgba(255,46,196,0.25)', 0.8);

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => { cancelAnimationFrame(animationFrameId); window.removeEventListener('resize', handleResize); };
  }, []);

  const outerRing = Array.from({ length: 12 });
  const innerRing = Array.from({ length: 10 });

  const outerSize = isMobile ? Math.min(window.innerWidth, window.innerHeight) * 0.86 : Math.max(window.innerWidth, window.innerHeight) * 0.88;
  const innerSize = isMobile ? Math.min(window.innerWidth, window.innerHeight) * 0.74 : Math.max(window.innerWidth, window.innerHeight) * 0.76;

  return (
    <>
      <style>{`
        @keyframes globeSpinCW { from { transform: rotateZ(0deg); } to { transform: rotateZ(360deg); } }
        @keyframes globeSpinCCW { from { transform: rotateZ(360deg); } to { transform: rotateZ(0deg); } }
        @keyframes globeFloat { 0%, 100% { transform: translateY(-10px); } 50% { transform: translateY(10px); } }
      `}</style>
      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0">
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: '1200px', transformStyle: 'preserve-3d', animation: 'globeFloat 7s ease-in-out infinite' }}>
          <div className="absolute rounded-full" style={{ width: `${outerSize}px`, height: `${outerSize}px`, transformStyle: 'preserve-3d', transform: 'rotateX(68deg) rotateY(-12deg)', animation: 'globeSpinCW 38s linear infinite' }}>
            {outerRing.map((_, i) => (
              <div key={i} className="absolute top-1/2 left-1/2" style={{ transform: `rotate(${(360 / outerRing.length) * i}deg) translateY(-${outerSize / 2}px) translate(-50%, -50%)` }}>
                <span className={`px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-full bg-slate-950/90 border-2 font-black tracking-widest text-sm sm:text-base md:text-lg whitespace-nowrap backdrop-blur-md ${i % 2 === 0 ? 'border-cyan-400/80 text-cyan-200 shadow-[0_0_22px_rgba(0,240,255,0.9)]' : 'border-fuchsia-400/80 text-fuchsia-200 shadow-[0_0_22px_rgba(255,46,196,0.9)]'}`}>LearnHub</span>
              </div>
            ))}
          </div>
          <div className="absolute rounded-full" style={{ width: `${innerSize}px`, height: `${innerSize}px`, transformStyle: 'preserve-3d', transform: 'rotateX(60deg) rotateY(34deg)', animation: 'globeSpinCCW 30s linear infinite' }}>
            {innerRing.map((_, i) => (
              <div key={i} className="absolute top-1/2 left-1/2" style={{ transform: `rotate(${(360 / innerRing.length) * i}deg) translateY(-${innerSize / 2}px) translate(-50%, -50%)` }}>
                <span className={`px-3 py-1 sm:px-3.5 sm:py-1 rounded-full bg-slate-950/92 border-2 font-extrabold tracking-wider text-xs sm:text-sm md:text-base whitespace-nowrap backdrop-blur-md ${i % 2 === 0 ? 'border-cyan-300/85 text-cyan-100 shadow-[0_0_20px_rgba(0,225,255,0.95)]' : 'border-purple-400/85 text-pink-200 shadow-[0_0_20px_rgba(255,46,196,0.95)]'}`}>LearnHub</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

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
    if (!email || !resetReady) { navigate('/login'); return; }
    if (password !== confirmPassword) return alert('Passwords do not match');
    if (passwordStrength.score < 4) return alert('Weak password: need 8+, uppercase, number, special');
    setIsLoading(true);
    try {
      const token = sessionStorage.getItem('app_password_reset_token') || '';
      await secureFetch('/api/auth/reset-password', { method: 'POST', body: { email: email.trim().toLowerCase(), newPassword: password, ...(token ? { resetToken: token } : {}) } });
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
        <div className="min-h-screen bg-[#040613] flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
          <LearnHubSphereBackground />
          
          <div className="bg-slate-950/15 backdrop-blur-md rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-[0_12px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(0,225,255,0.25)] border border-cyan-300/40 ring-1 ring-white/15 text-center relative z-10 transition-colors duration-300">
            <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight drop-shadow-[0_2px_12px_rgba(0,225,255,0.5)]">Reset Password</h2>
            <p className="text-sm text-cyan-300 mb-8 font-medium drop-shadow">{email}</p>
            
            <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full h-12 pl-4 pr-16 rounded-xl border border-cyan-300/35 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 bg-slate-950/35 backdrop-blur-sm text-white placeholder-slate-300/70 transition-all text-sm" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-cyan-300 font-bold hover:underline">{showPassword ? 'Hide' : 'Show'}</button>
              </div>
              
              <div className="relative">
                <input type={showConfirmPassword ? 'text' : 'password'} placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full h-12 pl-4 pr-16 rounded-xl border border-cyan-300/35 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 bg-slate-950/35 backdrop-blur-sm text-white placeholder-slate-300/70 transition-all text-sm" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-cyan-300 font-bold hover:underline">{showConfirmPassword ? 'Hide' : 'Show'}</button>
              </div>

              <button type="submit" disabled={isLoading} className={`w-full h-12 rounded-xl text-white font-bold text-lg shadow-[0_0_25px_rgba(0,200,255,0.45)] mt-2 transition-all flex justify-center items-center ${isLoading ? 'bg-cyan-600/50 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 hover:scale-[1.02]'}`}>
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#040613] flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      <LearnHubSphereBackground />
      
      <div className="bg-slate-950/15 backdrop-blur-md rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-[0_12px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(0,225,255,0.25)] border border-cyan-300/40 ring-1 ring-white/15 text-center relative z-10 transition-colors duration-300">
        <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight drop-shadow-[0_2px_12px_rgba(0,225,255,0.5)]">Forgot Password</h2>
        <p className="text-sm text-cyan-100/85 mb-8 font-medium drop-shadow">Enter your email and we'll send you a verification code.</p>
        
        <form onSubmit={handleRequestReset} className="flex flex-col gap-5">
          <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required className="w-full h-12 px-4 rounded-xl border border-cyan-300/35 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 bg-slate-950/35 backdrop-blur-sm text-white placeholder-slate-300/70 transition-all text-sm" />
          
          <button type="submit" disabled={isLoading} className={`w-full h-12 rounded-xl text-white font-bold text-lg shadow-[0_0_25px_rgba(0,200,255,0.45)] mt-2 transition-all flex justify-center items-center ${isLoading ? 'bg-cyan-600/50 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 hover:scale-[1.02]'}`}>
            {isLoading ? 'Sending...' : 'Send Code'}
          </button>
          
          <div className="text-center text-sm text-slate-200 font-medium mt-2 drop-shadow">
            <span>Remember your password? </span>
            <Link to="/login" className="text-cyan-300 font-bold hover:underline">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;