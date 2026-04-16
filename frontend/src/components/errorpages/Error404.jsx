import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
const T = {
  dark:  { bg:"#0d0f1a", surface:"#13162a", card:"#1a1d35", border:"rgba(167,139,250,0.15)", textPrimary:"#f0f2ff", textMuted:"#6b7280", accent:"#a78bfa", accentBg:"#1e1c3a", accentBorder:"rgba(167,139,250,0.3)" },
  light: { bg:"#f5f4ff", surface:"#ffffff", card:"#ede9fe", border:"rgba(167,139,250,0.25)", textPrimary:"#1e1b4b", textMuted:"#6b7280", accent:"#7c3aed", accentBg:"#ede9fe", accentBorder:"rgba(124,58,237,0.3)" },
};

export default function Error404() {
  const { theme } = useTheme();
  const c = T[theme] || T.dark;
  const navigate = useNavigate();
  const [floatY, setFloatY] = useState(0);

  useEffect(() => {
    let t = 0;
    const id = setInterval(() => { t += 0.03; setFloatY(Math.sin(t) * 10); }, 30);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:c.bg, padding:"2rem", fontFamily:"'DM Sans',sans-serif", transition:"background 0.3s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      {/* Illustration */}
      <div style={{ transform:`translateY(${floatY}px)`, transition:"transform 0.1s ease" }}>
        <svg width="240" height="190" viewBox="0 0 240 190">
          <defs>
            <radialGradient id="g404" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={c.accent} stopOpacity="0.25"/>
              <stop offset="100%" stopColor={c.accent} stopOpacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="168" rx="82" ry="12" fill={c.accent} fillOpacity="0.1"/>
          <ellipse cx="120" cy="92" rx="72" ry="72" fill="url(#g404)"/>
          <circle cx="120" cy="92" r="54" fill={c.card} stroke={c.accentBorder} strokeWidth="1.5"/>
          <circle cx="120" cy="92" r="54" fill="none" stroke={c.accent} strokeWidth="1" strokeDasharray="6 3" strokeOpacity="0.3"/>
          <circle cx="104" cy="80" r="10" fill={c.surface} stroke={c.accentBorder} strokeWidth="1"/>
          <circle cx="135" cy="104" r="7"  fill={c.surface} stroke={c.accentBorder} strokeWidth="1"/>
          <circle cx="111" cy="113" r="5"  fill={c.surface} stroke={c.accentBorder} strokeWidth="1"/>
          <ellipse cx="120" cy="92" rx="75" ry="19" fill="none" stroke={c.accent} strokeWidth="3" strokeOpacity="0.4"/>
          <ellipse cx="120" cy="92" rx="75" ry="19" fill="none" stroke={c.accent} strokeWidth="1" strokeOpacity="0.2"/>
          {[[32,32],[190,26],[208,72],[22,124],[198,134],[62,16],[164,150]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="1.4" fill={c.accent} opacity={0.25+i*0.05}/>
          ))}
          <line x1="120" y1="92" x2="120" y2="52" stroke={c.accent} strokeWidth="1.5"/>
          <rect x="120" y="52" width="22" height="14" rx="2" fill={c.accent} opacity="0.9"/>
          <text x="122" y="62" fontSize="8" fill="white" fontFamily="DM Sans" fontWeight="700">404</text>
        </svg>
      </div>

      {/* Content */}
      <div style={{ textAlign:"center", maxWidth:"380px" }}>
        <p style={{ fontFamily:"'Syne',sans-serif", fontSize:"12px", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:c.accent, marginBottom:"10px" }}>
          Lost in Space
        </p>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"32px", fontWeight:800, color:c.textPrimary, marginBottom:"12px", lineHeight:1.2 }}>
          Page not found
        </h1>
        <p style={{ color:c.textMuted, fontSize:"15px", lineHeight:1.7, marginBottom:"2rem" }}>
          The page you're looking for drifted off into the cosmos. Let's navigate you back home.
        </p>
        <div style={{ display:"flex", gap:"12px", justifyContent:"center" }}>
          <button onClick={() => navigate("/dashboard")}
            style={{ background:c.accent, border:"none", borderRadius:"100px", color:"white", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"14px", padding:"12px 28px", cursor:"pointer" }}>
            Take me home
          </button>
          <button onClick={() => navigate(-1)}
            style={{ background:"transparent", border:`1px solid ${c.accentBorder}`, borderRadius:"100px", color:c.accent, fontFamily:"'DM Sans',sans-serif", fontWeight:500, fontSize:"14px", padding:"12px 22px", cursor:"pointer" }}>
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}
