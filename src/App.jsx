import { useState, useEffect, useRef, useCallback } from "react";

// ─── Design tokens ─────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;600&family=Rajdhani:wght@300;400;500;600;700&display=swap');

  :root {
    --cyan:#00f5d4;--cyan-dim:#00b4a0;--purple:#7c3aed;--purple-b:#a855f7;
    --blue:#3b82f6;--blue-b:#60a5fa;--bg:#020817;--bg-card:rgba(10,18,40,0.85);
    --border:rgba(0,245,212,0.15);--border-b:rgba(0,245,212,0.4);
    --text:#e2e8f0;--muted:#64748b;
    --glow-c:0 0 20px rgba(0,245,212,0.4),0 0 40px rgba(0,245,212,0.15);
    --glow-p:0 0 20px rgba(168,85,247,0.4),0 0 40px rgba(168,85,247,0.15);
    --fd:'Rajdhani',sans-serif;--fb:'Space Grotesk',sans-serif;--fm:'JetBrains Mono',monospace;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--bg);font-family:var(--fb);color:var(--text);overflow:hidden}
  ::-webkit-scrollbar{width:3px}
  ::-webkit-scrollbar-thumb{background:var(--cyan-dim);border-radius:4px}

  /* BG */
  .bg-grid{
    position:fixed;inset:0;z-index:0;pointer-events:none;
    background-image:linear-gradient(rgba(0,245,212,0.03) 1px,transparent 1px),
      linear-gradient(90deg,rgba(0,245,212,0.03) 1px,transparent 1px);
    background-size:60px 60px;transition:background-position 0.08s linear;
  }
  .bg-orb1{position:fixed;width:500px;height:500px;border-radius:50%;
    background:radial-gradient(circle,rgba(124,58,237,0.1) 0%,transparent 70%);
    top:-150px;right:-80px;pointer-events:none;z-index:0;
    animation:orbFloat 9s ease-in-out infinite}
  .bg-orb2{position:fixed;width:380px;height:380px;border-radius:50%;
    background:radial-gradient(circle,rgba(0,245,212,0.07) 0%,transparent 70%);
    bottom:-80px;left:-80px;pointer-events:none;z-index:0;
    animation:orbFloat 11s ease-in-out infinite reverse}
  @keyframes orbFloat{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(25px,-25px) scale(1.04)}}

  /* Animations */
  @keyframes pageIn{from{opacity:0;transform:translateY(22px) scale(0.97);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
  @keyframes cardIn{from{opacity:0;transform:translateY(28px) scale(0.93);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
  @keyframes slideL{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
  @keyframes spinSlow{to{transform:rotate(360deg)}}
  @keyframes scanV{0%{top:0%;opacity:0}10%{opacity:1}90%{opacity:1}100%{top:100%;opacity:0}}
  @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes dotPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.2)}}
  @keyframes verifiedGlow{
    0%,100%{box-shadow:var(--glow-c)}
    50%{box-shadow:0 0 32px rgba(0,245,212,0.65),0 0 64px rgba(0,245,212,0.25)}
  }
  @keyframes glowPulse{0%,100%{box-shadow:var(--glow-c)}50%{box-shadow:0 0 40px rgba(0,245,212,0.7),0 0 80px rgba(0,245,212,0.3)}}
  @keyframes rippleOut{from{transform:scale(1);opacity:.8}to{transform:scale(1.9);opacity:0}}
  @keyframes btnRipple{to{transform:scale(4);opacity:0}}
  @keyframes flowAcross{0%{left:-10%;opacity:0;width:60px}20%{opacity:1}80%{opacity:1}100%{left:110%;opacity:0;width:110px}}
  @keyframes badgePop{0%{transform:scale(0.5);opacity:0}60%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}

  .page-enter{animation:pageIn 0.52s cubic-bezier(0.34,1.56,0.64,1) both}
  .card-in{animation:cardIn 0.58s cubic-bezier(0.34,1.56,0.64,1) both}

  /* Glass */
  .glass{
    background:var(--bg-card);backdrop-filter:blur(20px);
    border:1px solid var(--border);border-radius:14px;
    transition:border-color 0.3s,box-shadow 0.3s,transform 0.18s;
    position:relative;overflow:hidden;
  }
  .glass:hover{border-color:var(--border-b);box-shadow:var(--glow-c)}

  /* Nav */
  .nav-item{
    display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;
    cursor:pointer;transition:all 0.2s;color:var(--muted);font-size:13px;
    font-weight:500;position:relative;font-family:var(--fb);
  }
  .nav-item:hover,.nav-item.active{background:rgba(0,245,212,0.08);color:var(--cyan)}
  .nav-item.active::before{
    content:'';position:absolute;left:0;top:50%;transform:translateY(-50%);
    width:3px;height:18px;background:var(--cyan);border-radius:0 2px 2px 0;
    box-shadow:var(--glow-c);
  }

  /* Buttons */
  .btn-cyan{
    background:linear-gradient(135deg,var(--cyan-dim),var(--cyan));color:#020817;
    font-weight:700;padding:10px 20px;border-radius:9px;border:none;cursor:pointer;
    font-size:12px;transition:all 0.2s;font-family:var(--fb);letter-spacing:.5px;
    position:relative;overflow:hidden;
  }
  .btn-cyan:hover{transform:translateY(-2px);box-shadow:var(--glow-c)}
  .btn-cyan:active{transform:scale(0.97)}
  .btn-ghost{
    background:transparent;color:var(--muted);border:1px solid var(--border);
    padding:7px 14px;border-radius:8px;cursor:pointer;font-size:12px;
    transition:all 0.2s;font-family:var(--fb);
  }
  .btn-ghost:hover{border-color:var(--cyan);color:var(--cyan)}
  .btn-ripple{
    position:absolute;border-radius:50%;background:rgba(255,255,255,0.4);
    transform:scale(0);animation:btnRipple 0.52s ease-out forwards;pointer-events:none;
  }

  /* Progress */
  .progress-bar{height:5px;border-radius:4px;background:rgba(255,255,255,0.06);overflow:hidden}
  .progress-fill{height:100%;border-radius:4px;transition:width 1.6s cubic-bezier(0.34,1.56,0.64,1)}

  /* Metric */
  .metric-val{font-family:var(--fd);font-size:28px;font-weight:700;line-height:1;letter-spacing:1px}

  /* Graph bar */
  .graph-bar{width:100%;display:flex;align-items:flex-end;gap:3px;height:76px}
  .bar-col{flex:1;border-radius:3px 3px 0 0;transition:height 0.48s cubic-bezier(0.34,1.56,0.64,1),opacity 0.3s;opacity:.7}
  .bar-col:hover{opacity:1}

  /* Activity */
  .act-item{
    display:flex;align-items:center;gap:10px;padding:9px 0;
    border-bottom:1px solid rgba(255,255,255,0.04);
    animation:slideL 0.4s cubic-bezier(0.34,1.56,0.64,1) both;
  }

  /* IC */
  .ic-outer{position:absolute;inset:-20px;border-radius:50%;border:1px solid rgba(0,245,212,0.18);animation:spinSlow 13s linear infinite}
  .ic-mid{
    position:absolute;inset:-8px;border-radius:50%;border:1.5px solid transparent;
    border-top-color:var(--cyan);animation:spinSlow 7s linear infinite reverse;
  }
  .ic-ring{position:absolute;inset:0;border-radius:50%;border:2px solid var(--cyan);box-shadow:var(--glow-c)}
  .ic-scan{
    position:absolute;left:0;right:0;height:2px;
    background:linear-gradient(90deg,transparent,var(--cyan),transparent);
    animation:scanV 2.5s ease-in-out infinite;box-shadow:0 0 8px var(--cyan);
  }
  .ic-ripple{position:absolute;inset:0;border-radius:50%;border:2px solid var(--cyan);animation:rippleOut 1.1s ease-out forwards;pointer-events:none}

  /* Data flow */
  .data-flow{
    position:absolute;height:1px;
    background:linear-gradient(90deg,transparent,var(--cyan),transparent);
    animation:flowAcross 2.2s ease-in-out infinite;pointer-events:none;opacity:0;
  }

  /* Terminal */
  .terminal{background:rgba(2,8,20,0.95);border:1px solid rgba(0,245,212,0.2);border-radius:11px;overflow:hidden;font-family:var(--fm)}
  .term-bar{background:rgba(0,245,212,0.05);padding:9px 14px;border-bottom:1px solid rgba(0,245,212,0.1);display:flex;align-items:center;gap:7px}

  /* Hash */
  .hash-chip{
    background:rgba(0,245,212,0.06);border:1px solid rgba(0,245,212,0.2);
    border-radius:8px;padding:10px 14px;font-family:var(--fm);font-size:11px;
    color:var(--cyan);word-break:break-all;line-height:1.6;cursor:pointer;transition:all 0.3s;
  }
  .hash-chip:hover{background:rgba(0,245,212,0.1);border-color:var(--cyan);box-shadow:var(--glow-c)}

  /* Verified badge */
  .verified-badge{
    display:inline-flex;align-items:center;gap:7px;
    background:linear-gradient(135deg,rgba(0,245,212,0.1),rgba(0,180,160,0.15));
    border:1px solid var(--cyan);border-radius:100px;padding:5px 14px;
    font-size:11px;font-weight:700;color:var(--cyan);letter-spacing:1.5px;
    text-transform:uppercase;font-family:var(--fd);
    animation:verifiedGlow 3s ease-in-out infinite;
  }

  /* Cam */
  .cam-outer{position:absolute;inset:-14px;border-radius:50%;border:1px solid transparent;border-right-color:rgba(168,85,247,0.45);animation:spinSlow 11s linear infinite reverse}
  .cam-mid{position:absolute;inset:-6px;border-radius:50%;border:1.5px solid transparent;border-top-color:var(--cyan);animation:spinSlow 5s linear infinite}
  .cam-corner{position:absolute;width:18px;height:18px;border-top:2px solid var(--cyan);border-left:2px solid var(--cyan)}

  /* Tilt */
  .tilt-card{transform-style:preserve-3d;transition:transform 0.15s ease,box-shadow 0.15s ease}

  /* Net dot */
  .net-dot{width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px #22c55e;animation:dotPulse 2s infinite;display:inline-block}

  /* Type area */
  .type-area{
    width:100%;background:rgba(0,18,40,0.6);border:1px solid var(--border);
    border-radius:10px;padding:14px;color:var(--text);font-family:var(--fm);
    font-size:13px;resize:none;outline:none;transition:border-color 0.3s,box-shadow 0.3s;line-height:1.7;
  }
  .type-area:focus{border-color:var(--border-b);box-shadow:var(--glow-c)}

  /* Scrollbar in main */
  #main-scroll::-webkit-scrollbar{width:3px}
  #main-scroll::-webkit-scrollbar-thumb{background:var(--cyan-dim);border-radius:4px}
`;

// ─── Particle Canvas Background ────────────────────────────────
const ParticleCanvas = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H, particles = [], raf;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.3, a: Math.random() * 0.45 + 0.1,
        color: Math.random() > 0.6 ? "#00f5d4" : "#7c3aed",
      });
    }
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.round(p.a * 255).toString(16).padStart(2, "0");
        ctx.fill();
      });
      particles.forEach((p, i) => {
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 95) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(0,245,212,${0.04 * (1 - d / 95)})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
};

// ─── useTilt hook ──────────────────────────────────────────────
const useTilt = (strength = 6) => {
  const ref = useRef(null);
  const onMove = useCallback(e => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    el.style.transform = `perspective(600px) rotateY(${dx * strength}deg) rotateX(${-dy * strength}deg) translateY(-2px)`;
    el.style.boxShadow = `${-dx * 8}px ${dy * 8}px 30px rgba(0,245,212,0.14)`;
  }, [strength]);
  const onLeave = useCallback(() => {
    const el = ref.current; if (!el) return;
    el.style.transform = ""; el.style.boxShadow = "";
  }, []);
  return { ref, onMouseMove: onMove, onMouseLeave: onLeave };
};

// ─── useCountUp hook ───────────────────────────────────────────
const useCountUp = (target, duration = 1200, fmt = v => v) => {
  const [val, setVal] = useState(fmt(0));
  useEffect(() => {
    const start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(fmt(Math.round(target * ease)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
};

// ─── TiltCard ─────────────────────────────────────────────────
const TiltCard = ({ children, style, className = "", delay = 0 }) => {
  const tilt = useTilt();
  return (
    <div
      {...tilt}
      className={`glass tilt-card card-in ${className}`}
      style={{ ...style, animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────
const Sidebar = ({ active, setActive }) => {
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> },
    { id: "verify", label: "Live Verify", icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/></svg> },
    { id: "typing", label: "Typing Analytics", icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12"/></svg> },
    { id: "cert", label: "Certificate", icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg> },
  ];
  return (
    <aside style={{ width: 220, flexShrink: 0, background: "rgba(6,12,30,0.96)", backdropFilter: "blur(20px)", borderRight: "1px solid rgba(0,245,212,0.08)", display: "flex", flexDirection: "column", padding: "20px 14px", position: "relative", zIndex: 10 }}>
      <div style={{ padding: "0 6px 20px", borderBottom: "1px solid rgba(0,245,212,0.08)", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#00b4a0,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 16px rgba(0,245,212,0.3)", flexShrink: 0 }}>
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="1.5"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
        </div>
        <div>
          <div style={{ fontFamily: "var(--fd)", fontSize: 18, fontWeight: 700, color: "var(--cyan)", letterSpacing: 2 }}>VERISTREAM</div>
          <div style={{ fontSize: 9, color: "var(--muted)", letterSpacing: 1, fontFamily: "var(--fm)" }}>AI TRUST LAYER v2.6</div>
        </div>
      </div>
      <div style={{ fontSize: 9, color: "var(--muted)", padding: "0 6px", marginBottom: 6, letterSpacing: 2, fontFamily: "var(--fm)" }}>NAVIGATION</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
        {nav.map(item => (
          <div key={item.id} className={`nav-item${active === item.id ? " active" : ""}`} onClick={() => setActive(item.id)}>
            {item.icon}{item.label}
          </div>
        ))}
      </div>
      <div>
        <div style={{ background: "rgba(0,245,212,0.05)", borderRadius: 9, padding: "10px 12px", border: "1px solid rgba(0,245,212,0.1)", marginBottom: 8 }}>
          <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)", marginBottom: 5 }}>NETWORK STATUS</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="net-dot" />
            <span style={{ fontSize: 11, color: "#22c55e", fontFamily: "var(--fm)" }}>Polygon Testnet</span>
          </div>
        </div>
        <div className="nav-item">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
          Settings
        </div>
      </div>
    </aside>
  );
};

// ─── Identity Core (hero element) ─────────────────────────────
const IdentityCore = () => {
  const coreRef = useRef(null);
  const bodyRef = useRef(null);
  const [ripples, setRipples] = useState([]);

  const handleMouseMove = e => {
    const el = coreRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / 90;
    const dy = (e.clientY - r.top - r.height / 2) / 90;
    el.style.transform = `perspective(400px) rotateY(${dx * 22}deg) rotateX(${-dy * 22}deg)`;
  };
  const handleMouseLeave = () => { if (coreRef.current) coreRef.current.style.transform = ""; };
  const handleClick = () => {
    const id = Date.now();
    setRipples(r => [...r, id]);
    setTimeout(() => setRipples(r => r.filter(x => x !== id)), 1200);
    setTimeout(() => setRipples(r => [...r, id + 1]), 150);
    setTimeout(() => setRipples(r => r.filter(x => x !== id + 1)), 1200);
    setTimeout(() => setRipples(r => [...r, id + 2]), 300);
    setTimeout(() => setRipples(r => r.filter(x => x !== id + 2)), 1200);
    if (bodyRef.current) {
      bodyRef.current.style.boxShadow = "0 0 60px rgba(0,245,212,0.8),0 0 120px rgba(0,245,212,0.4)";
      setTimeout(() => { if (bodyRef.current) bodyRef.current.style.boxShadow = ""; }, 800);
    }
  };

  return (
    <div style={{ textAlign: "center" }}>
      <div ref={coreRef} style={{ position: "relative", width: 180, height: 180, cursor: "pointer", margin: "0 auto 12px", transition: "transform 0.1s ease" }}
        onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} onClick={handleClick}>
        <div className="ic-outer" />
        <div className="ic-mid" />
        <div className="ic-ring" />
        {ripples.map(id => <div key={id} className="ic-ripple" />)}
        <div ref={bodyRef} style={{ width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%,rgba(0,245,212,0.13),rgba(10,18,40,0.9))", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", transition: "box-shadow 0.3s" }}>
          <div className="ic-scan" />
          <div style={{ fontSize: 70, lineHeight: 1, filter: "drop-shadow(0 0 10px rgba(0,245,212,0.4))", animation: "floatY 3s ease-in-out infinite" }}>👤</div>
        </div>
      </div>
      <span className="verified-badge">✓ VERIFIED HUMAN</span>
    </div>
  );
};

// ─── Dashboard ────────────────────────────────────────────────
const Dashboard = () => {
  const [loaded, setLoaded] = useState(false);
  const typingVal = useCountUp(82, 1300, v => v + "%");
  const sessVal = useCountUp(14, 1100);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 350); return () => clearTimeout(t); }, []);

  const activity = [
    { e: "Face detection passed", t: "2m ago", ok: true },
    { e: "Liveness prompt: Blink", t: "3m ago", ok: true },
    { e: "Typing analysis started", t: "5m ago", ok: true },
    { e: "Paste event detected", t: "12m ago", ok: false },
    { e: "Session initialized", t: "14m ago", ok: true },
  ];

  const stats = [
    { label: "TYPING SCORE", val: typingVal, color: "var(--cyan)", pct: loaded ? 82 : 0 },
    { label: "LIVENESS", val: "PASS", color: "#22c55e", pct: loaded ? 100 : 0 },
    { label: "FLAGS DETECTED", val: "0", color: "var(--purple-b)", pct: loaded ? 5 : 0 },
    { label: "SESSIONS", val: sessVal, color: "var(--blue-b)", pct: loaded ? 70 : 0 },
  ];

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 3, fontFamily: "var(--fm)" }}>HACKOFIESTA 2026 · AI & TRUST TRACK</div>
        <h1 style={{ fontFamily: "var(--fd)", fontSize: 32, fontWeight: 700, letterSpacing: 2, animation: "cardIn 0.5s both" }}>CONTROL CENTER</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 295px", gap: 18, marginBottom: 18 }}>
        {/* Identity card */}
        <TiltCard delay={0.05} style={{ padding: 28, background: "linear-gradient(135deg,rgba(10,18,40,0.9),rgba(20,10,50,0.85))" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 22 }}>
            <IdentityCore />
            <div style={{ flex: 1, paddingTop: 8 }}>
              <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "var(--fd)", letterSpacing: 1, marginBottom: 6 }}>0x7f3a...c2d8</div>
              <div style={{ fontSize: 11, color: "var(--muted)", fontFamily: "var(--fm)", marginBottom: 16 }}>SESSION: VS-2026-0417</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[["TYPING", typingVal, "var(--cyan)"], ["LIVENESS", "PASS", "#22c55e"], ["FLAGS", "NONE", "var(--purple-b)"]].map(([l, v, c]) => (
                  <div key={l} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 9, padding: "11px 12px", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize: 9, color: "var(--muted)", letterSpacing: 1.5, marginBottom: 4, fontFamily: "var(--fm)" }}>{l}</div>
                    <div style={{ fontFamily: "var(--fd)", fontSize: 19, fontWeight: 700, color: c }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="data-flow" style={{ top: "50%", animationDelay: "0.4s" }} />
          <div className="data-flow" style={{ top: "28%", animationDelay: "1.3s" }} />
        </TiltCard>

        {/* Activity feed */}
        <TiltCard delay={0.12} style={{ padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: "var(--fd)", fontSize: 14, fontWeight: 600, letterSpacing: 1 }}>LIVE ACTIVITY</div>
              <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)" }}>Real-time events</div>
            </div>
            <span className="net-dot" />
          </div>
          {activity.map((a, i) => (
            <div key={i} className="act-item" style={{ animationDelay: `${0.06 * i}s` }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, background: a.ok ? "rgba(34,197,94,0.1)" : "rgba(245,158,11,0.1)", border: `1px solid ${a.ok ? "rgba(34,197,94,0.3)" : "rgba(245,158,11,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: a.ok ? "#22c55e" : "#f59e0b" }}>
                {a.ok ? "✓" : "!"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: "var(--text)" }}>{a.e}</div>
                <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)" }}>{a.t}</div>
              </div>
            </div>
          ))}
        </TiltCard>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        {stats.map((s, i) => (
          <TiltCard key={i} delay={0.07 * (i + 2)} style={{ padding: 18 }}>
            <div style={{ fontSize: 9, color: "var(--muted)", letterSpacing: 1.5, marginBottom: 8, fontFamily: "var(--fm)" }}>{s.label}</div>
            <div className="metric-val" style={{ color: s.color, marginBottom: 5 }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 12 }}>
              {["Authenticity Index", "All checks cleared", "Clean session", "This month"][i]}
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${s.pct}%`, background: `linear-gradient(90deg,${s.color}77,${s.color})`, boxShadow: `0 0 8px ${s.color}55` }} />
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
};

// ─── Live Verify ──────────────────────────────────────────────
const LiveVerify = () => {
  const [promptIdx, setPromptIdx] = useState(0);
  const [status, setStatus] = useState("SCANNING");
  const [confidence, setConfidence] = useState("97.4%");
  const [latency, setLatency] = useState("12ms");
  const prompts = ["BLINK TWICE", "TURN HEAD LEFT", "SMILE NATURALLY", "NOD ONCE", "LOOK UP"];

  useEffect(() => {
    const t = setInterval(() => {
      setStatus("DETECTED");
      setConfidence((94 + Math.random() * 5).toFixed(1) + "%");
      setLatency((8 + Math.random() * 8).toFixed(0) + "ms");
      setTimeout(() => {
        setPromptIdx(i => (i + 1) % prompts.length);
        setStatus("SCANNING");
      }, 1400);
    }, 3500);
    return () => clearInterval(t);
  }, []);

  const detected = status === "DETECTED";
  const engine = [
    { name: "WebRTC Stream", status: "ACTIVE", color: "#22c55e" },
    { name: "MediaPipe Face Mesh", status: "RUNNING", color: "var(--cyan)" },
    { name: "Liveness Model", status: "ACTIVE", color: "var(--cyan)" },
    { name: "Anti-Replay Guard", status: "ARMED", color: "var(--purple-b)" },
    { name: "Voice Verification", status: "UPGRADE", color: "#f59e0b" },
  ];

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 3, fontFamily: "var(--fm)" }}>LAYER 01 · BIOMETRIC</div>
        <h1 style={{ fontFamily: "var(--fd)", fontSize: 32, fontWeight: 700, letterSpacing: 2, animation: "cardIn 0.5s both" }}>LIVE PRESENCE VERIFICATION</h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 310px", gap: 22 }}>
        <TiltCard delay={0.05} style={{ padding: 26, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {/* Status chips */}
          <div style={{ display: "flex", gap: 10, marginBottom: 26, width: "100%" }}>
            {[["FACE", true], ["LIVE", detected], ["DEPTH", true]].map(([l, ok]) => (
              <div key={l} style={{ flex: 1, padding: "7px", borderRadius: 8, textAlign: "center", background: ok ? "rgba(34,197,94,0.08)" : "rgba(255,255,255,0.04)", border: `1px solid ${ok ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.08)"}`, fontSize: 10, fontFamily: "var(--fm)", letterSpacing: 1, color: ok ? "#22c55e" : "var(--muted)", transition: "all 0.4s" }}>
                {ok ? "✓ " : "○ "}{l}
              </div>
            ))}
          </div>
          {/* Camera frame */}
          <div style={{ position: "relative", width: 220, height: 220, marginBottom: 26 }}>
            <div className="cam-outer" />
            <div className="cam-mid" />
            <div style={{ width: 220, height: 220, borderRadius: "50%", background: "rgba(0,18,40,0.8)", border: "2px solid var(--cyan)", overflow: "hidden", position: "relative", boxShadow: "var(--glow-c)" }}>
              <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "linear-gradient(90deg,transparent,var(--cyan),transparent)", animation: "scanV 2.5s ease-in-out infinite", boxShadow: "0 0 8px var(--cyan)" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 50% 40%,rgba(0,245,212,0.05),transparent 60%)" }}>
                <div style={{ fontSize: 72, filter: "drop-shadow(0 0 12px rgba(0,245,212,0.3))", animation: "floatY 3s ease-in-out infinite" }}>👤</div>
              </div>
              {[[{ top: 16, left: 16 }, ""], [{ top: 16, right: 16 }, "scaleX(-1)"], [{ bottom: 16, left: 16 }, "scaleY(-1)"], [{ bottom: 16, right: 16 }, "scale(-1)"]].map(([pos, tr], i) => (
                <div key={i} className="cam-corner" style={{ ...pos, transform: tr || undefined }} />
              ))}
              <div className="data-flow" style={{ top: "60%", animationDelay: "0.9s" }} />
            </div>
          </div>
          {/* Prompt box */}
          <div style={{ background: detected ? "rgba(34,197,94,0.1)" : "rgba(0,245,212,0.08)", border: `1px solid ${detected ? "rgba(34,197,94,0.4)" : "var(--border-b)"}`, borderRadius: 11, padding: "13px 26px", textAlign: "center", transition: "all 0.4s", boxShadow: detected ? "0 0 20px rgba(34,197,94,0.2)" : "var(--glow-c)", minWidth: 240 }}>
            <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 3, fontFamily: "var(--fm)" }}>{detected ? "✓ ACTION CONFIRMED" : "LIVENESS PROMPT"}</div>
            <div style={{ fontFamily: "var(--fd)", fontSize: 20, fontWeight: 700, letterSpacing: 3, color: detected ? "#22c55e" : "var(--cyan)", transition: "color 0.4s" }}>
              {detected ? "CONFIRMED ✓" : prompts[promptIdx]}
            </div>
          </div>
        </TiltCard>

        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <TiltCard delay={0.12} style={{ padding: 20 }}>
            <div style={{ fontFamily: "var(--fd)", fontSize: 14, fontWeight: 600, letterSpacing: 1, marginBottom: 13 }}>DETECTION ENGINE</div>
            {engine.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 12 }}>
                <span style={{ color: "var(--text)" }}>{item.name}</span>
                <span style={{ fontSize: 9, fontFamily: "var(--fm)", letterSpacing: 1, color: item.color, padding: "2px 7px", background: item.color + "22", borderRadius: 4 }}>{item.status}</span>
              </div>
            ))}
          </TiltCard>
          <TiltCard delay={0.19} style={{ padding: 20 }}>
            <div style={{ fontFamily: "var(--fd)", fontSize: 14, fontWeight: 600, letterSpacing: 1, marginBottom: 13 }}>LIVE METRICS</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[["Frame Rate", "30fps"], ["Confidence", confidence], ["Landmarks", "468pts"], ["Latency", latency]].map(([l, v]) => (
                <div key={l} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "9px 11px" }}>
                  <div style={{ fontSize: 9, color: "var(--muted)", marginBottom: 3, fontFamily: "var(--fm)" }}>{l}</div>
                  <div style={{ fontFamily: "var(--fd)", fontSize: 17, fontWeight: 700, color: "var(--cyan)", transition: "all 0.3s" }}>{v}</div>
                </div>
              ))}
            </div>
          </TiltCard>
          <BtnCyan delay={0.26} full onClick={() => {}}>▶ START VERIFICATION</BtnCyan>
        </div>
      </div>
    </div>
  );
};

// ─── BtnCyan helper ───────────────────────────────────────────
const BtnCyan = ({ children, delay = 0, full, onClick, style }) => {
  const addRipple = e => {
    const btn = e.currentTarget;
    const r = btn.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2;
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const rip = document.createElement("span");
    rip.className = "btn-ripple";
    rip.style.cssText = `width:${d}px;height:${d}px;top:${y - d / 2}px;left:${x - d / 2}px`;
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 600);
    onClick && onClick(e);
  };
  return (
    <button className="btn-cyan card-in" style={{ width: full ? "100%" : undefined, padding: "12px", fontSize: 13, letterSpacing: 2, fontFamily: "var(--fd)", fontWeight: 700, animationDelay: `${delay}s`, ...style }} onClick={addRipple}>
      {children}
    </button>
  );
};

// ─── Typing Analytics ─────────────────────────────────────────
const TypingAnalytics = () => {
  const [bars, setBars] = useState(() => Array.from({ length: 22 }, () => Math.random()));
  const [wpm, setWpm] = useState(0);
  const [rhythm, setRhythm] = useState("—");
  const [humanScore, setHumanScore] = useState("—");

  useEffect(() => {
    const t = setInterval(() => {
      setBars(prev => { const n = [...prev]; n.shift(); n.push(Math.random()); return n; });
    }, 700);
    return () => clearInterval(t);
  }, []);

  const handleType = e => {
    const words = e.target.value.trim().split(/\s+/).filter(w => w).length;
    setWpm(Math.round(words * 12));
    setRhythm(words > 2 ? "NATURAL" : words > 0 ? "DETECTING" : "—");
    setHumanScore(words > 3 ? (0.7 + Math.random() * 0.2).toFixed(2) : words > 0 ? "..." : "—");
  };

  const keyDurations = [
    { key: "Space", val: 110, max: 200, color: "var(--cyan)" },
    { key: "E / T / A", val: 78, max: 200, color: "var(--purple-b)" },
    { key: "Backspace", val: 92, max: 200, color: "#f59e0b" },
    { key: "Shift", val: 145, max: 200, color: "var(--blue-b)" },
    { key: "Enter", val: 63, max: 200, color: "#22c55e" },
  ];

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 3, fontFamily: "var(--fm)" }}>LAYER 02 · BEHAVIORAL</div>
        <h1 style={{ fontFamily: "var(--fd)", fontSize: 32, fontWeight: 700, letterSpacing: 2, animation: "cardIn 0.5s both" }}>TYPING BEHAVIOR ENGINE</h1>
      </div>

      {/* Verdict banner */}
      <TiltCard delay={0.05} style={{ padding: 20, marginBottom: 18, background: "linear-gradient(135deg,rgba(0,245,212,0.05),rgba(124,58,237,0.05))", animation: "glowPulse 3s ease-in-out infinite", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 4, fontFamily: "var(--fm)" }}>FINAL VERDICT</div>
          <div style={{ fontFamily: "var(--fd)", fontSize: 36, fontWeight: 700, color: "var(--cyan)", letterSpacing: 4 }}>✓ HUMAN</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, textAlign: "right" }}>
          {[["typing_score", "0.82"], ["paste_events", "0"], ["liveness_pass", "true"], ["flags", "[ ]"]].map(([k, v]) => (
            <div key={k}>
              <div style={{ fontSize: 9, color: "var(--muted)", fontFamily: "var(--fm)" }}>{k}</div>
              <div style={{ fontFamily: "var(--fm)", fontSize: 13, color: "var(--cyan)", fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
      </TiltCard>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
        {/* Live graph */}
        <TiltCard delay={0.12} style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: "var(--fd)", fontSize: 14, fontWeight: 600, letterSpacing: 1, marginBottom: 2 }}>INTER-KEY INTERVALS</div>
              <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)" }}>Live keystroke rhythm</div>
            </div>
            <span className="net-dot" />
          </div>
          <div className="graph-bar">
            {bars.map((h, i) => (
              <div key={i} className="bar-col" style={{ height: `${Math.max(8, h * 75)}px`, background: h > 0.7 ? "linear-gradient(180deg,#22c55e,rgba(34,197,94,0.4))" : h < 0.2 ? "linear-gradient(180deg,#ef4444,rgba(239,68,68,0.4))" : "linear-gradient(180deg,var(--cyan),rgba(0,245,212,0.3))", boxShadow: h > 0.7 ? "0 0 6px rgba(34,197,94,0.4)" : "0 0 4px rgba(0,245,212,0.3)" }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7, fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)" }}>
            <span>0ms</span><span>~120ms avg</span><span>500ms</span>
          </div>
        </TiltCard>

        {/* Key durations */}
        <TiltCard delay={0.19} style={{ padding: 20 }}>
          <div style={{ fontFamily: "var(--fd)", fontSize: 14, fontWeight: 600, letterSpacing: 1, marginBottom: 3 }}>KEY DURATION ANALYSIS</div>
          <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)", marginBottom: 14 }}>Time each key is held (ms)</div>
          {keyDurations.map((k, i) => (
            <div key={i} style={{ marginBottom: 11 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
                <span style={{ fontFamily: "var(--fm)", color: "var(--text)" }}>{k.key}</span>
                <span style={{ fontFamily: "var(--fm)", color: k.color }}>{k.val}ms</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(k.val / k.max) * 100}%`, background: `linear-gradient(90deg,${k.color}66,${k.color})`, boxShadow: `0 0 6px ${k.color}55` }} />
              </div>
            </div>
          ))}
        </TiltCard>
      </div>

      {/* Live typing test */}
      <TiltCard delay={0.26} style={{ padding: 20 }}>
        <div style={{ fontFamily: "var(--fd)", fontSize: 14, fontWeight: 600, letterSpacing: 1, marginBottom: 4 }}>LIVE TYPING TEST</div>
        <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)", marginBottom: 12 }}>Type below to analyze keystroke dynamics in real-time</div>
        <div style={{ background: "rgba(0,245,212,0.05)", borderRadius: 9, padding: "9px 14px", marginBottom: 11, fontFamily: "var(--fm)", fontSize: 12, color: "var(--cyan)", border: "1px solid var(--border)" }}>
          The quick brown fox jumps over the lazy dog — a verified human types this naturally.
        </div>
        <textarea className="type-area" rows={3} placeholder="Start typing here..." onChange={handleType} />
        <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
          {[["WPM", wpm, "var(--cyan)"], ["RHYTHM", rhythm, rhythm === "NATURAL" ? "#22c55e" : "var(--cyan)"], ["HUMAN SCORE", humanScore, "var(--cyan)"]].map(([l, v, c]) => (
            <div key={l} style={{ flex: 1, background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "9px", textAlign: "center" }}>
              <div style={{ fontSize: 9, color: "var(--muted)", fontFamily: "var(--fm)", marginBottom: 2 }}>{l}</div>
              <div style={{ fontFamily: "var(--fd)", fontSize: 17, fontWeight: 700, color: c, transition: "all 0.3s" }}>{v}</div>
            </div>
          ))}
        </div>
      </TiltCard>
    </div>
  );
};

// ─── Certificate ──────────────────────────────────────────────
const Certificate = () => {
  const [copied, setCopied] = useState(false);
  const [hashCopied, setHashCopied] = useState(false);

  const hash = "a3f9c2d847e1b05f8219c4a7d3b6e8f012345678abcdef0123456789abcdef01";
  const proof = {
    version: '"2.6.0"', user: '"0x7f3a...c2d8"', session_id: '"VS-2026-0417-4A2F"',
    timestamp: '"2026-04-17T09:31:00Z"', network: '"polygon_testnet"',
    liveness_passed: "true", typing_score: "0.82", paste_events: "0",
    backspace_rate: "0.14", avg_key_duration_ms: "82", flags: "[]",
    verdict: '"HUMAN"', hash: '"a3f9c2..."',
  };
  const chain = [
    { l: "Network", v: "Polygon Testnet", c: "var(--purple-b)" },
    { l: "Block", v: "#48291047", c: "var(--cyan)" },
    { l: "Tx Hash", v: "0x82fa...d91c", c: "var(--blue-b)" },
    { l: "Confirmed", v: "24 blocks", c: "#22c55e" },
  ];
  const pipeline = [
    { n: "01", l: "Generate JSON", d: true },
    { n: "02", l: "SHA-256 Hash", d: true },
    { n: "03", l: "Anchor On-Chain", d: true },
  ];

  const copyProof = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const copyHash = () => { setHashCopied(true); setTimeout(() => setHashCopied(false), 1500); };

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 3, fontFamily: "var(--fm)" }}>LAYER 03 · BLOCKCHAIN</div>
        <h1 style={{ fontFamily: "var(--fd)", fontSize: 32, fontWeight: 700, letterSpacing: 2, animation: "cardIn 0.5s both" }}>VERIFIABLE CERTIFICATE</h1>
      </div>

      {/* Badge */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 26 }}>
        <div style={{ background: "linear-gradient(135deg,rgba(0,180,160,0.12),rgba(124,58,237,0.12))", border: "1px solid rgba(0,245,212,0.3)", borderRadius: 18, padding: "22px 38px", textAlign: "center", animation: "badgePop 0.6s cubic-bezier(0.34,1.56,0.64,1) both" }}>
          <div style={{ fontSize: 54, marginBottom: 10, filter: "drop-shadow(0 0 16px rgba(0,245,212,0.5))", animation: "floatY 3s ease-in-out infinite" }}>🛡️</div>
          <span className="verified-badge" style={{ fontSize: 14, padding: "8px 18px" }}>✓ PROOF OF HUMAN</span>
          <div style={{ marginTop: 10, fontSize: 11, color: "var(--muted)", fontFamily: "var(--fm)" }}>SHA-256 ANCHORED · POLYGON TESTNET</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 310px", gap: 18 }}>
        {/* Terminal */}
        <div className="terminal card-in" style={{ animationDelay: "0.05s" }}>
          <div className="term-bar">
            <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#ef4444" }} />
            <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#f59e0b" }} />
            <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ marginLeft: 8, fontSize: 11, color: "var(--muted)" }}>veristream_proof.json</span>
            <button className="btn-ghost" style={{ marginLeft: "auto", padding: "3px 10px", fontSize: 10, display: "flex", alignItems: "center", gap: 5 }} onClick={copyProof}>
              {copied ? "✓ COPIED" : "⎘ COPY"}
            </button>
          </div>
          <div style={{ padding: 20, fontSize: 12, lineHeight: 2, overflowX: "auto" }}>
            <div><span style={{ color: "#64748b" }}>{"{"}</span></div>
            {Object.entries(proof).map(([k, v], i, arr) => (
              <div key={k} style={{ paddingLeft: 18, animation: `slideL 0.35s ${i * 0.04}s ease both`, opacity: 0 }}>
                <span style={{ color: "var(--purple-b)" }}>"{k}"</span>
                <span style={{ color: "#64748b" }}>: </span>
                <span style={{ color: v === "true" || v === "false" ? "#f59e0b" : v.startsWith('"') ? "var(--cyan)" : "var(--blue-b)" }}>{v}</span>
                {i < arr.length - 1 && <span style={{ color: "#64748b" }}>,</span>}
              </div>
            ))}
            <div><span style={{ color: "#64748b" }}>{"}"}</span></div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <TiltCard delay={0.12} style={{ padding: 18 }}>
            <div style={{ fontFamily: "var(--fd)", fontSize: 13, fontWeight: 600, letterSpacing: 1, marginBottom: 11 }}>SHA-256 FINGERPRINT</div>
            <div className="hash-chip" onClick={copyHash}>{hashCopied ? "✓ COPIED!" : hash}</div>
            <div style={{ marginTop: 9, fontSize: 10, color: "var(--muted)", fontFamily: "var(--fm)" }}>Click to copy · Privacy-first · No raw video stored</div>
          </TiltCard>

          <TiltCard delay={0.19} style={{ padding: 18 }}>
            <div style={{ fontFamily: "var(--fd)", fontSize: 13, fontWeight: 600, letterSpacing: 1, marginBottom: 13 }}>CHAIN ANCHOR</div>
            {chain.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 12 }}>
                <span style={{ color: "var(--muted)", fontFamily: "var(--fm)" }}>{item.l}</span>
                <span style={{ color: item.c, fontFamily: "var(--fm)" }}>{item.v}</span>
              </div>
            ))}
          </TiltCard>

          <TiltCard delay={0.26} style={{ padding: 18 }}>
            <div style={{ fontFamily: "var(--fd)", fontSize: 13, fontWeight: 600, letterSpacing: 1, marginBottom: 13 }}>PROOF PIPELINE</div>
            {pipeline.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, animation: `slideL 0.4s ${i * 0.09}s ease both`, opacity: 0 }}>
                <div style={{ width: 29, height: 29, borderRadius: "50%", flexShrink: 0, background: s.d ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.05)", border: `1px solid ${s.d ? "rgba(34,197,94,0.4)" : "rgba(255,255,255,0.1)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontFamily: "var(--fm)", color: s.d ? "#22c55e" : "var(--muted)" }}>{s.n}</div>
                <span style={{ fontSize: 12, color: s.d ? "var(--text)" : "var(--muted)", flex: 1 }}>{s.l}</span>
                {s.d && <span style={{ color: "#22c55e", fontSize: 13 }}>✓</span>}
              </div>
            ))}
          </TiltCard>

          <BtnCyan delay={0.33} full>⬇ DOWNLOAD PROOF</BtnCyan>
        </div>
      </div>
    </div>
  );
};

// ─── App ──────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("dashboard");
  const [pageKey, setPageKey] = useState(0);
  const mainRef = useRef(null);
  const bgGridRef = useRef(null);

  const switchTo = id => {
    setActive(id);
    setPageKey(k => k + 1);
    if (mainRef.current) mainRef.current.scrollTop = 0;
  };

  // Parallax scroll
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const handler = () => {
      const s = el.scrollTop;
      if (bgGridRef.current) {
        bgGridRef.current.style.backgroundPositionY = (s * 0.28) + "px";
        bgGridRef.current.style.backgroundPositionX = (s * 0.04) + "px";
      }
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  const pages = { dashboard: <Dashboard />, verify: <LiveVerify />, typing: <TypingAnalytics />, cert: <Certificate /> };

  return (
    <>
      <style>{styles}</style>
      <ParticleCanvas />
      <div ref={bgGridRef} className="bg-grid" />
      <div className="bg-orb1" />
      <div className="bg-orb2" />
      <div style={{ display: "flex", height: "100vh", overflow: "hidden", position: "relative", zIndex: 1 }}>
        <Sidebar active={active} setActive={switchTo} />
        <main id="main-scroll" ref={mainRef} style={{ flex: 1, overflowY: "auto", overflowX: "hidden", position: "relative" }}>
          <div key={pageKey} className="page-enter">
            {pages[active]}
          </div>
        </main>
      </div>
    </>
  );
}
