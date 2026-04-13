import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
const T = {
  dark:  { bg:"#0d0f1a", card:"#1a1d35", textPrimary:"#f0f2ff", textMuted:"#6b7280", accent:"#a78bfa", accentBorder:"rgba(167,139,250,0.3)", successColor:"#34d399", successBg:"#0d2018", successBorder:"rgba(52,211,153,0.3)" },
  light: { bg:"#f5f4ff", card:"#ede9fe", textPrimary:"#1e1b4b", textMuted:"#6b7280", accent:"#7c3aed", accentBorder:"rgba(124,58,237,0.3)", successColor:"#059669", successBg:"#ecfdf5", successBorder:"rgba(5,150,105,0.3)" },
};

export default function ErrorSession() {
  const { theme } = useTheme();
  const c = T[theme] || T.dark;
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => (t + 1) % 120), 45);
    return () => clearInterval(id);
  }, []);

  const handAngle = (tick / 120) * 360 - 90;
  const rad = (handAngle * Math.PI) / 180;
  const hx = 120 + 30 * Math.cos(rad);
  const hy = 92 + 30 * Math.sin(rad);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:c.bg, padding:"2rem", fontFamily:"'DM Sans',sans-serif", transition:"background 0.3s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <svg width="240" height="196" viewBox="0 0 240 196">
        <defs>
          <radialGradient id="clGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c.successColor} stopOpacity="0.2"/>
            <stop offset="100%" stopColor={c.successColor} stopOpacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="164" rx="64" ry="10" fill={c.successColor} fillOpacity="0.1"/>
        <ellipse cx="120" cy="92"  rx="72" ry="72" fill="url(#clGlow)"/>

        {/* Clock face */}
        <circle cx="120" cy="92" r="50" fill={c.successBg} stroke={c.successBorder} strokeWidth="1.5"/>
        <circle cx="120" cy="92" r="50" fill="none" stroke={c.successColor} strokeWidth="1" strokeOpacity="0.25" strokeDasharray="4 3"/>

        {/* Tick marks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const big = i % 3 === 0;
          return (
            <line key={i}
              x1={120 + 40 * Math.cos(a)} y1={92 + 40 * Math.sin(a)}
              x2={120 + 47 * Math.cos(a)} y2={92 + 47 * Math.sin(a)}
              stroke={c.successColor} strokeWidth={big ? 2.5 : 1.2} strokeOpacity={big ? 0.7 : 0.4}
              strokeLinecap="round"/>
          );
        })}

        {/* Hour hand (static) */}
        <line x1="120" y1="92" x2="136" y2="78" stroke={c.successColor} strokeWidth="3.5" strokeLinecap="round" opacity="0.7"/>
        {/* Minute hand (animated) */}
        <line x1="120" y1="92" x2={hx} y2={hy} stroke={c.successColor} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="120" cy="92" r="4" fill={c.successColor}/>

        {/* X badge — session expired */}
        <circle cx="158" cy="54" r="16" fill={c.card} stroke="#ef4444" strokeWidth="1.5"/>
        <line x1="152" y1="48" x2="164" y2="60" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round"/>
        <line x1="164" y1="48" x2="152" y2="60" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round"/>

        {/* Stars */}
        {[[32,46],[200,54],[208,126],[26,106]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="1.5" fill={c.accent} opacity="0.22">
            <animate attributeName="opacity" values="0.1;0.38;0.1" dur={`${2.4+i*0.5}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>

      <div style={{ textAlign:"center", maxWidth:"380px", marginTop:"0.5rem" }}>
        <p style={{ fontFamily:"'Syne',sans-serif", fontSize:"12px", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:c.successColor, marginBottom:"10px" }}>
          Session Timed Out
        </p>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"32px", fontWeight:800, color:c.textPrimary, marginBottom:"12px", lineHeight:1.2 }}>
          You've been logged out
        </h1>
        <p style={{ color:c.textMuted, fontSize:"15px", lineHeight:1.7, marginBottom:"2rem" }}>
          Your session expired due to inactivity. Sign in again to continue where you left off.
        </p>
        <div style={{ display:"flex", gap:"12px", justifyContent:"center" }}>
          <button onClick={() => navigate("/login")}
            style={{ background:c.successColor, border:"none", borderRadius:"100px", color: theme==="dark" ? "#0d0f1a" : "white", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"14px", padding:"12px 28px", cursor:"pointer" }}>
            Sign in again
          </button>
          <button onClick={() => navigate("/")}
            style={{ background:"transparent", border:`1px solid ${c.successBorder}`, borderRadius:"100px", color:c.successColor, fontFamily:"'DM Sans',sans-serif", fontWeight:500, fontSize:"14px", padding:"12px 22px", cursor:"pointer" }}>
            Go home
          </button>
        </div>
      </div>
    </div>
  );
}
