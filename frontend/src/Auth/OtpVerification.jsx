import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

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
        const response = await axios.post(`${BACKEND_URL}/api/auth/verify-reset-otp`, { email, otp }, {
          withCredentials: true,
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        const data = response.data;
        sessionStorage.setItem('app_password_reset_email', email);
        if (data.resetToken) {
          sessionStorage.setItem('app_password_reset_token', data.resetToken);
        }
        navigate('/forgot-password', { replace: true, state: { step: 3, email: email, resetReady: true } });
        return;
      }

      const response = await axios.post(`${BACKEND_URL}/api/auth/verify-otp`, { email, otp }, {
        withCredentials: true,
        headers: { 'ngrok-skip-browser-warning': 'true' }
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
      if (role === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (role === 'instructor') navigate('/instructor/dashboard', { replace: true });
      else navigate('/student/dashboard', { replace: true });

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
    <div className="min-h-screen bg-[#040613] flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      <LearnHubSphereBackground />
      
      {/* ULTRA-TRANSPARENT GLASS FORM CARD */}
      <div className="bg-slate-950/15 backdrop-blur-md rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-[0_12px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(0,225,255,0.25)] border border-cyan-300/40 ring-1 ring-white/15 text-center relative z-10 transition-colors duration-300">
        
        <div className="w-14 h-14 bg-cyan-500/10 border border-cyan-400/40 rounded-2xl flex items-center justify-center mx-auto mb-6 text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.35)]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>

        <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight drop-shadow-[0_2px_12px_rgba(0,225,255,0.5)]">
          {purpose === 'password-reset' ? 'Verify Reset Code' : 'Enter 2FA Code'}
        </h2>
        <p className="text-sm text-cyan-100/85 mb-8 font-medium drop-shadow">
          {purpose === 'password-reset' ? 'We sent a password reset code to' : 'We sent a 6-digit code to'} <br/>
          <strong className="text-white">{email}</strong>
        </p>

        <form onSubmit={handleVerifyOTP} className="flex flex-col gap-5">
          <input type="text" placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} maxLength="6" required className="w-full h-14 px-4 text-center tracking-[0.5em] rounded-xl border border-cyan-300/35 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 bg-slate-950/35 backdrop-blur-sm text-white placeholder-slate-300/70 transition-all text-xl font-bold" />
          <button type="submit" className="w-full h-12 rounded-xl text-white font-bold text-lg shadow-[0_0_25px_rgba(0,200,255,0.45)] mt-2 transition-all flex justify-center items-center bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 hover:scale-[1.02]">
            Verify Code
          </button>
        </form>

        <p className="mt-8 text-sm text-slate-200 font-medium drop-shadow">
          Didn't receive it or want to use a different account?{' '}
          <Link to="/login" className="text-cyan-300 font-bold hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}