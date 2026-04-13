import { useState, useEffect, useContext } from "react";
import { useTheme } from "../../context/ThemeContext";
const T = {
  dark:  { bg:"#0d0f1a", surface:"#13162a", card:"#1a1d35", border:"rgba(167,139,250,0.15)", textPrimary:"#f0f2ff", textMuted:"#6b7280", accent:"#a78bfa", accentBg:"#1e1c3a", accentBorder:"rgba(167,139,250,0.3)" },
  light: { bg:"#f5f4ff", surface:"#ffffff", card:"#ede9fe", border:"rgba(167,139,250,0.25)", textPrimary:"#1e1b4b", textMuted:"#6b7280", accent:"#7c3aed", accentBg:"#ede9fe", accentBorder:"rgba(124,58,237,0.3)" },
};

export default function ErrorEmpty({ title, description, onAction, actionLabel }) {
  const { theme } = useTheme();
  const c = T[theme] || T.dark;
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setAngle(a => (a + 0.55) % 360), 28);
    return () => clearInterval(id);
  }, []);

  const R = 56, CX = 120, CY = 92;
  const rad = (angle * Math.PI) / 180;
  const ox = CX + R * Math.cos(rad);
  const oy = CY + R * Math.sin(rad) * 0.38;

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:c.bg, padding:"2rem", fontFamily:"'DM Sans',sans-serif", transition:"background 0.3s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <svg width="240" height="196" viewBox="0 0 240 196">
        <defs>
          <radialGradient id="eGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c.accent} stopOpacity="0.18"/>
            <stop offset="100%" stopColor={c.accent} stopOpacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="164" rx="64" ry="10" fill={c.accent} fillOpacity="0.1"/>
        <ellipse cx="120" cy="92"  rx="82" ry="82" fill="url(#eGlow)"/>

        {/* Empty box / folder */}
        <rect x="78" y="62" width="84" height="68" rx="10" fill={c.card} stroke={c.accentBorder} strokeWidth="1.5"/>
        <rect x="78" y="62" width="84" height="22" rx="10" fill={c.surface} stroke={c.accentBorder} strokeWidth="1.5"/>
        <rect x="78" y="72" width="84" height="12" fill={c.surface}/>

        {/* Tab header dots */}
        <circle cx="94"  cy="73" r="4" fill={c.accent} opacity="0.55"/>
        <circle cx="107" cy="73" r="4" fill={c.accent} opacity="0.38"/>
        <circle cx="120" cy="73" r="4" fill={c.accent} opacity="0.22"/>

        {/* Empty lines */}
        {[98, 108, 118].map((y, i) => (
          <rect key={i} x="92" y={y} width={38 - i * 8} height="5" rx="2.5" fill={c.accentBg} stroke={c.accentBorder} strokeWidth="0.5"/>
        ))}

        {/* Orbiting magnifier */}
        <circle cx={ox} cy={oy} r="14" fill="none" stroke={c.accent} strokeWidth="2.5" opacity="0.85"/>
        <line x1={ox+10} y1={oy+10} x2={ox+19} y2={oy+19} stroke={c.accent} strokeWidth="3" strokeLinecap="round" opacity="0.85"/>
        <text x={ox - 5} y={oy + 5} fontSize="12" fill={c.accent} fontFamily="Syne" fontWeight="800" opacity="0.9">?</text>

        {/* Stars */}
        {[[36,36],[196,30],[208,118],[24,120],[166,158]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="1.5" fill={c.accent} opacity="0.22">
            <animate attributeName="opacity" values="0.1;0.4;0.1" dur={`${2.5+i*0.4}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>

      <div style={{ textAlign:"center", maxWidth:"380px", marginTop:"0.5rem" }}>
        <p style={{ fontFamily:"'Syne',sans-serif", fontSize:"12px", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:c.accent, marginBottom:"10px" }}>
          Nothing Here
        </p>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"32px", fontWeight:800, color:c.textPrimary, marginBottom:"12px", lineHeight:1.2 }}>
          {title || "No results found"}
        </h1>
        <p style={{ color:c.textMuted, fontSize:"15px", lineHeight:1.7, marginBottom:"2rem" }}>
          {description || "We couldn't find what you're looking for. Try adjusting your search or filters."}
        </p>
        {onAction && (
          <button onClick={onAction}
            style={{ background:c.accent, border:"none", borderRadius:"100px", color:"white", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"14px", padding:"12px 28px", cursor:"pointer" }}>
            {actionLabel || "Clear filters"}
          </button>
        )}
      </div>
    </div>
  );
}
