import React from 'react';
import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
const T = {
  dark:  { bg:"#0d0f1a", card:"#1a1d35", textPrimary:"#f0f2ff", textMuted:"#6b7280", accent:"#a78bfa", accentBorder:"rgba(167,139,250,0.3)", infoColor:"#38bdf8", infoBg:"#0d1f2d", infoBorder:"rgba(56,189,248,0.3)" },
  light: { bg:"#f5f4ff", card:"#ede9fe", textPrimary:"#1e1b4b", textMuted:"#6b7280", accent:"#7c3aed", accentBorder:"rgba(124,58,237,0.3)", infoColor:"#0284c7", infoBg:"#e0f2fe", infoBorder:"rgba(2,132,199,0.3)" },
};

export default function ErrorNoInternet({ onRetry }) {
  const { theme } = useTheme();
  const c = T[theme] || T.dark;
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    let t = 0;
    const id = setInterval(() => { t = (t + 1) % 90; setPulse(t); }, 45);
    return () => clearInterval(id);
  }, []);

  const waveOp = (i) => {
    const show = pulse > i * 16 && pulse < i * 16 + 38;
    return show ? 0.85 - i * 0.2 : 0.1;
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:c.bg, padding:"2rem", fontFamily:"'DM Sans',sans-serif", transition:"background 0.3s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <svg width="240" height="192" viewBox="0 0 240 192">
        <defs>
          <radialGradient id="wGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c.infoColor} stopOpacity="0.18"/>
            <stop offset="100%" stopColor={c.infoColor} stopOpacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="160" rx="66" ry="10" fill="url(#wGlow)"/>
        <ellipse cx="120" cy="100" rx="72" ry="72" fill="url(#wGlow)"/>

        {/* Wifi arcs */}
        {[
          `M 42 114 A 108 72 0 0 1 198 114`,
          `M 66 114 A 74 50 0 0 1 174 114`,
          `M 90 114 A 40 28 0 0 1 150 114`,
        ].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={c.infoColor} strokeWidth={i===0?3:2} strokeLinecap="round" opacity={waveOp(2-i)} style={{ transition:"opacity 0.15s" }}/>
        ))}

        {/* Dot */}
        <circle cx="120" cy="128" r="5" fill={c.infoColor} opacity={waveOp(0) + 0.5}/>

        {/* Red slash */}
        <line x1="82" y1="72" x2="158" y2="148" stroke="#ef4444" strokeWidth="4" strokeLinecap="round"/>
        <line x1="82" y1="72" x2="158" y2="148" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" opacity="0.15"/>

        {/* Cloud with broken signal */}
        <g transform="translate(72, 28)" opacity="0.45">
          <path d="M22 34 Q8 34 8 22 Q8 13 17 13 Q19 4 30 4 Q42 4 44 13 Q51 13 51 22 Q51 31 38 31" fill="none" stroke={c.infoColor} strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="30" y1="31" x2="30" y2="44" stroke={c.infoColor} strokeWidth="1.5" strokeDasharray="3 2"/>
        </g>

        {/* Floating dots */}
        {[[35,48],[192,44],[28,118],[196,106]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="2" fill={c.accent} opacity="0.25">
            <animate attributeName="opacity" values="0.15;0.45;0.15" dur={`${2.2+i*0.5}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>

      <div style={{ textAlign:"center", maxWidth:"380px", marginTop:"0.5rem" }}>
        <p style={{ fontFamily:"'Syne',sans-serif", fontSize:"12px", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:c.infoColor, marginBottom:"10px" }}>
          No Connection
        </p>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"32px", fontWeight:800, color:c.textPrimary, marginBottom:"12px", lineHeight:1.2 }}>
          You're offline
        </h1>
        <p style={{ color:c.textMuted, fontSize:"15px", lineHeight:1.7, marginBottom:"2rem" }}>
          Check your internet connection and try again. Your unsaved work has been kept locally.
        </p>
        <button onClick={() => {
            if (onRetry) {
              onRetry(); 
            } else {
              window.location.href = '/'; 
            }
          }}
          style={{ background:c.infoColor, border:"none", borderRadius:"100px", color: theme==="dark" ? "#0d0f1a" : "white", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"14px", padding:"12px 28px", cursor:"pointer" }}>
          Retry connection
        </button>
      </div>
    </div>
  );
}
