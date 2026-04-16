import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
const T = {
  dark:  { bg:"#0d0f1a", surface:"#13162a", card:"#1a1d35", textPrimary:"#f0f2ff", textMuted:"#6b7280", accent:"#a78bfa", accentBg:"#1e1c3a", accentBorder:"rgba(167,139,250,0.3)", warnColor:"#fbbf24", warnBg:"#1f1a0d", warnBorder:"rgba(251,191,36,0.3)" },
  light: { bg:"#f5f4ff", surface:"#ffffff", card:"#ede9fe", textPrimary:"#1e1b4b", textMuted:"#6b7280", accent:"#7c3aed", accentBg:"#ede9fe", accentBorder:"rgba(124,58,237,0.3)", warnColor:"#d97706", warnBg:"#fffbeb", warnBorder:"rgba(217,119,6,0.3)" },
};

export default function Error403() {
  const { theme } = useTheme();
  const c = T[theme] || T.dark;
  const navigate = useNavigate();
  const [locked, setLocked] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setLocked(l => !l), 2000);
    return () => clearInterval(id);
  }, []);

  const shacklePath = locked
    ? "M104 92 L104 83 Q110 76 116 83 L116 92"
    : "M104 92 L104 78 Q110 70 116 78 L116 92";

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:c.bg, padding:"2rem", fontFamily:"'DM Sans',sans-serif", transition:"background 0.3s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <svg width="240" height="196" viewBox="0 0 240 196">
        <defs>
          <radialGradient id="shGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c.warnColor} stopOpacity="0.2"/>
            <stop offset="100%" stopColor={c.warnColor} stopOpacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="164" rx="66" ry="11" fill={c.warnColor} fillOpacity="0.1"/>
        <ellipse cx="120" cy="96" rx="72" ry="72" fill="url(#shGlow)"/>
        {/* Decorative rings */}
        {[62,47,32].map((r,i)=>(
          <circle key={i} cx="120" cy="96" r={r} fill="none" stroke={c.warnColor} strokeWidth="0.5" strokeOpacity={0.07+i*0.05} strokeDasharray="4 6"/>
        ))}
        {/* Shield */}
        <path d="M120 30 L158 52 L158 94 Q158 126 120 148 Q82 126 82 94 L82 52 Z" fill={c.warnBg} stroke={c.warnColor} strokeWidth="2" strokeOpacity="0.55"/>
        <path d="M120 40 L150 58 L150 94 Q150 118 120 136 Q90 118 90 94 L90 58 Z" fill={theme==="dark"?"#1f1c12":"#fffdf0"} stroke={c.warnColor} strokeWidth="1" strokeOpacity="0.2"/>
        {/* Lock shackle */}
        <path d={shacklePath} fill="none" stroke={c.warnColor} strokeWidth="4" strokeLinecap="round" style={{ transition:"d 0.5s cubic-bezier(0.34,1.56,0.64,1)" }}/>
        {/* Lock body */}
        <rect x="100" y="92" width="26" height="24" rx="5" fill={c.warnColor} opacity="0.9"/>
        <circle cx="113" cy="106" r="4" fill={c.warnBg}/>
        {/* Corner accents */}
        {[[40,42],[200,42],[40,148],[200,148]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="2.5" fill={c.warnColor} opacity="0.18"/>
        ))}
        {/* Stars */}
        {[[28,35],[212,30],[220,115],[20,118]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="1.5" fill={c.accent} opacity="0.25"/>
        ))}
      </svg>

      <div style={{ textAlign:"center", maxWidth:"380px", marginTop:"0.5rem" }}>
        <p style={{ fontFamily:"'Syne',sans-serif", fontSize:"12px", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:c.warnColor, marginBottom:"10px" }}>
          Access Denied
        </p>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"32px", fontWeight:800, color:c.textPrimary, marginBottom:"12px", lineHeight:1.2 }}>
          Not authorized
        </h1>
        <p style={{ color:c.textMuted, fontSize:"15px", lineHeight:1.7, marginBottom:"2rem" }}>
          You don't have permission to view this page. Contact your administrator to request the required access.
        </p>
        <div style={{ display:"flex", gap:"12px", justifyContent:"center" }}>
          <button style={{ background:c.warnColor, border:"none", borderRadius:"100px", color: theme==="dark" ? "#0d0f1a" : "white", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"14px", padding:"12px 28px", cursor:"pointer" }}>
            Request access
          </button>
          <button onClick={() => navigate(-1)}
            style={{ background:"transparent", border:`1px solid ${c.warnBorder}`, borderRadius:"100px", color:c.warnColor, fontFamily:"'DM Sans',sans-serif", fontWeight:500, fontSize:"14px", padding:"12px 22px", cursor:"pointer" }}>
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}
