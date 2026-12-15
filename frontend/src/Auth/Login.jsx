import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0004,
      color: Math.random() > 0.5 ? '#00f0ff' : '#ff2ec4',
      alpha: 0.25 + Math.random() * 0.6,
    }));

    const binaryBits = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      text: Math.random() > 0.5 ? '01' : '10',
      alpha: 0.15 + Math.random() * 0.28,
    }));

    let rotY = 0;
    let time = 0;

    const project = (latDeg, lonDeg, radius, rot) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180 + rot;
      const x = Math.cos(lat) * Math.sin(lon);
      const y = Math.sin(lat);
      const z = Math.cos(lat) * Math.cos(lon);
      return { x: x * radius, y: -y * radius, z };
    };

    const draw = () => {
      time += 0.008;
      rotY += 0.0026;

      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.02,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, '#0a1235');
      bgGrad.addColorStop(0.55, '#07091c');
      bgGrad.addColorStop(1, '#02030a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const R = width < 768 ? Math.min(width, height) * 0.46 : Math.max(width, height) * 0.44;

      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.045)';
      ctx.lineWidth = 1;
      const gridSize = Math.max(48, width / 24);
      for (let gx = 0; gx < width; gx += gridSize) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.font = '12px monospace';
      binaryBits.forEach((b) => {
        ctx.fillStyle = `rgba(120, 220, 255, ${b.alpha})`;
        ctx.fillText(b.text, b.x * width, b.y * height);
      });
      ctx.restore();

      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 14;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      const auraLeft = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.18, R * 0.1, cx - R * 0.42, cy - R * 0.18, R * 0.98);
      auraLeft.addColorStop(0, 'rgba(0, 225, 255, 0.4)');
      auraLeft.addColorStop(1, 'rgba(0, 225, 255, 0)');
      ctx.fillStyle = auraLeft;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.4, 0, Math.PI * 2); ctx.fill();

      const auraRight = ctx.createRadialGradient(cx + R * 0.42, cy + R * 0.18, R * 0.1, cx + R * 0.42, cy + R * 0.18, R * 0.98);
      auraRight.addColorStop(0, 'rgba(255, 46, 196, 0.44)');
      auraRight.addColorStop(1, 'rgba(255, 46, 196, 0)');
      ctx.fillStyle = auraRight;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.4, 0, Math.PI * 2); ctx.fill();

      const earthGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      earthGrad.addColorStop(0, 'rgba(0, 200, 255, 0.28)');
      earthGrad.addColorStop(0.45, 'rgba(12, 22, 62, 0.58)');
      earthGrad.addColorStop(0.75, 'rgba(135, 30, 180, 0.34)');
      earthGrad.addColorStop(1, 'rgba(255, 46, 190, 0.38)');
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = earthGrad; ctx.fill(); ctx.clip();

      for (let lat = -78; lat <= 78; lat += 12) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = project(lat, lon, R, rotY);
          if (!started) { ctx.moveTo(cx + p.x, cy + p.y); started = true; }
          else ctx.lineTo(cx + p.x, cy + p.y);
        }
        const g = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
        g.addColorStop(0, 'rgba(0, 240, 255, 0.38)');
        g.addColorStop(0.5, 'rgba(80, 140, 255, 0.22)');
        g.addColorStop(1, 'rgba(255, 46, 196, 0.38)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.stroke();
      }

      for (let lon = -180; lon < 180; lon += 12) {
        ctx.beginPath();
        let started = false;
        for (let lat = -90; lat <= 90; lat += 4) {
          const p = project(lat, lon, R, rotY);
          if (p.z < -0.12) continue;
          if (!started) { ctx.moveTo(cx + p.x, cy + p.y); started = true; }
          else ctx.lineTo(cx + p.x, cy + p.y);
        }
        const g = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
        g.addColorStop(0, 'rgba(0, 225, 255, 0.4)');
        g.addColorStop(1, 'rgba(255, 46, 196, 0.4)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.stroke();
      }

      const projectedPts = clusters.map((c) => ({ ...project(c.lat, c.lon, R, rotY), size: c.size }));
      for (let i = 0; i < projectedPts.length; i++) {
        const a = projectedPts[i];
        if (a.z < 0) continue;
        for (let j = i + 1; j < projectedPts.length; j++) {
          const b = projectedPts[j];
          if (b.z < 0) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < R * 0.085) {
            const isRight = a.x + b.x > 0;
            ctx.strokeStyle = isRight
              ? `rgba(255, 60, 200, ${0.28 * a.z})`
              : `rgba(0, 235, 255, ${0.3 * a.z})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath(); ctx.moveTo(cx + a.x, cy + a.y); ctx.lineTo(cx + b.x, cy + b.y); ctx.stroke();
          }
        }
      }

      projectedPts.forEach((p) => {
        if (p.z < -0.1) return;
        const color = p.x > 0 ? '#ff3ec8' : '#00f0ff';
        ctx.save();
        ctx.globalAlpha = Math.max(0.18, p.z);
        ctx.fillStyle = color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, p.size * (0.65 + p.z * 0.55), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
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
      rimGrad.addColorStop(0, '#00f0ff');
      rimGrad.addColorStop(0.5, '#6366f1');
      rimGrad.addColorStop(1, '#ff2ec4');
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 4;
      ctx.shadowBlur = 35;
      ctx.shadowColor = '#00e5ff';
      ctx.stroke();
      ctx.restore();

      const drawOrbit = (rx, ry, angle, color1, color2, speed) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        const grad = ctx.createLinearGradient(-rx, 0, rx, 0);
        grad.addColorStop(0, color1);
        grad.addColorStop(1, color2);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        const pulseAngle = time * speed;
        const px = Math.cos(pulseAngle) * rx;
        const py = Math.sin(pulseAngle) * ry;
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 18;
        ctx.shadowColor = color2;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawOrbit(R * 1.08, R * 0.32, -0.35, 'rgba(0,240,255,0.6)', 'rgba(255,46,196,0.6)', 1.4);
      drawOrbit(R * 1.18, R * 0.26, 0.42, 'rgba(255,46,196,0.55)', 'rgba(0,240,255,0.55)', -1.1);
      drawOrbit(R * 0.98, R * 0.98, 0, 'rgba(0,240,255,0.25)', 'rgba(255,46,196,0.25)', 0.8);

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const outerRing = Array.from({ length: 12 });
  const innerRing = Array.from({ length: 10 });

  const outerSize = isMobile ? Math.min(window.innerWidth, window.innerHeight) * 0.86 : Math.max(window.innerWidth, window.innerHeight) * 0.88;
  const innerSize = isMobile ? Math.min(window.innerWidth, window.innerHeight) * 0.74 : Math.max(window.innerWidth, window.innerHeight) * 0.76;

  return (
    <>
      <style>{`
        @keyframes globeSpinCW {
          from { transform: rotateZ(0deg); }
          to { transform: rotateZ(360deg); }
        }
        @keyframes globeSpinCCW {
          from { transform: rotateZ(360deg); }
          to { transform: rotateZ(0deg); }
        }
        @keyframes globeFloat {
          0%, 100% { transform: translateY(-10px); }
          50% { transform: translateY(10px); }
        }
      `}</style>

      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0">
        <canvas ref={canvasRef} className="w-full h-full block" />

        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: '1200px', transformStyle: 'preserve-3d', animation: 'globeFloat 7s ease-in-out infinite' }}
        >
          <div
            className="absolute rounded-full"
            style={{
              width: `${outerSize}px`,
              height: `${outerSize}px`,
              transformStyle: 'preserve-3d',
              transform: 'rotateX(68deg) rotateY(-12deg)',
              animation: 'globeSpinCW 38s linear infinite',
            }}
          >
            {outerRing.map((_, i) => {
              const angle = (360 / outerRing.length) * i;
              const isLeft = i % 2 === 0;
              return (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2"
                  style={{
                    transform: `rotate(${angle}deg) translateY(-${outerSize / 2}px) translate(-50%, -50%)`,
                  }}
                >
                  <span
                    className={`px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-full bg-slate-950/90 border-2 font-black tracking-widest text-sm sm:text-base md:text-lg whitespace-nowrap backdrop-blur-md ${
                      isLeft
                        ? 'border-cyan-400/80 text-cyan-200 shadow-[0_0_22px_rgba(0,240,255,0.9)]'
                        : 'border-fuchsia-400/80 text-fuchsia-200 shadow-[0_0_22px_rgba(255,46,196,0.9)]'
                    }`}
                  >
                    LearnHub
                  </span>
                </div>
              );
            })}
          </div>

          <div
            className="absolute rounded-full"
            style={{
              width: `${innerSize}px`,
              height: `${innerSize}px`,
              transformStyle: 'preserve-3d',
              transform: 'rotateX(60deg) rotateY(34deg)',
              animation: 'globeSpinCCW 30s linear infinite',
            }}
          >
            {innerRing.map((_, i) => {
              const angle = (360 / innerRing.length) * i;
              const isCyan = i % 2 === 0;
              return (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2"
                  style={{
                    transform: `rotate(${angle}deg) translateY(-${innerSize / 2}px) translate(-50%, -50%)`,
                  }}
                >
                  <span
                    className={`px-3 py-1 sm:px-3.5 sm:py-1 rounded-full bg-slate-950/92 border-2 font-extrabold tracking-wider text-xs sm:text-sm md:text-base whitespace-nowrap backdrop-blur-md ${
                      isCyan
                        ? 'border-cyan-300/85 text-cyan-100 shadow-[0_0_20px_rgba(0,225,255,0.95)]'
                        : 'border-purple-400/85 text-pink-200 shadow-[0_0_20px_rgba(255,46,196,0.95)]'
                    }`}
                  >
                    LearnHub
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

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
    <div className="min-h-screen bg-[#040613] flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      <LearnHubSphereBackground />

      {/* ULTRA-TRANSPARENT GLASS FORM CARD (Earth clearly visible behind) */}
      <div className="bg-slate-950/15 backdrop-blur-md rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-[0_12px_60px_rgba(0,0,0,0.55),0_0_45px_rgba(0,225,255,0.25)] border border-cyan-300/40 ring-1 ring-white/15 text-center relative z-10 transition-colors duration-300">
        
        <div className="w-14 h-14 bg-cyan-500/10 border border-cyan-400/40 rounded-2xl flex items-center justify-center mx-auto mb-6 text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.35)]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>

        <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight drop-shadow-[0_2px_12px_rgba(0,225,255,0.5)]">Welcome to LeanHub LMS</h2>
        <p className="text-sm text-cyan-100/85 mb-8 font-medium drop-shadow">Please enter your credentials to sign in.</p>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="text-left">
            <label className="block text-sm font-semibold text-cyan-100/95 mb-1.5 drop-shadow">Email Address</label>
            <div className="relative">
              <input 
                type="email" 
                placeholder="you@example.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="w-full h-12 px-4 rounded-xl border border-cyan-300/35 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 bg-slate-950/35 backdrop-blur-sm text-white placeholder-slate-300/70 transition-all text-sm"
              />
            </div>
          </div>
          
          <div className="text-left">
            <label className="block text-sm font-semibold text-cyan-100/95 mb-1.5 drop-shadow">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="w-full h-12 pl-4 pr-12 rounded-xl border border-cyan-300/35 focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 bg-slate-950/35 backdrop-blur-sm text-white placeholder-slate-300/70 transition-all text-sm"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-cyan-300 transition-colors flex"
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
            
            <div className="text-right mt-2">
              <Link to="/forgot-password" className="text-sm text-cyan-300 hover:text-cyan-200 font-bold hover:underline drop-shadow">
                Forgot Password?
              </Link>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading} 
            className={`w-full h-12 rounded-xl text-white font-bold text-lg shadow-[0_0_25px_rgba(0,200,255,0.45)] mt-2 transition-all flex justify-center items-center ${
              isLoading 
                ? 'bg-cyan-600/50 cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 hover:scale-[1.02]'
            }`}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-8">
          <div className="flex items-center mb-6">
            <div className="flex-1 h-px bg-cyan-300/25"></div>
            <span className="px-4 text-sm text-slate-200 font-medium">Or</span>
            <div className="flex-1 h-px bg-cyan-300/25"></div>
          </div>

          <a 
            href={`${BACKEND_URL}/auth/google`} 
            className="flex items-center justify-center w-full h-12 bg-slate-950/35 hover:bg-slate-900/50 text-slate-100 border border-white/25 rounded-xl font-semibold backdrop-blur-sm transition-colors shadow-sm"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 mr-3" />
            Continue with Google
          </a>
        </div>
        
        <p className="mt-8 text-sm text-slate-200 font-medium drop-shadow">
          Don't have an account?{' '}
          <Link to="/register" className="text-cyan-300 font-bold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}