import { useState, useEffect, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
const T = {
  dark:  { bg:"#0d0f1a", surface:"#13162a", card:"#1a1d35", border:"rgba(167,139,250,0.15)", textPrimary:"#f0f2ff", textMuted:"#6b7280", accent:"#a78bfa", accentBg:"#1e1c3a", accentBorder:"rgba(167,139,250,0.3)", errColor:"#f87171", errBg:"#2a1a1a", errBorder:"rgba(248,113,113,0.25)" },
  light: { bg:"#f5f4ff", surface:"#ffffff", card:"#ede9fe", border:"rgba(167,139,250,0.25)", textPrimary:"#1e1b4b", textMuted:"#6b7280", accent:"#7c3aed", accentBg:"#ede9fe", accentBorder:"rgba(124,58,237,0.3)", errColor:"#dc2626", errBg:"#fef2f2", errBorder:"rgba(220,38,38,0.25)" },
};

export default function Error500() {
  const { theme } = useTheme();
  const c = T[theme] || T.dark;
  const navigate = useNavigate();
  const svgRef = useRef(null);

  useEffect(() => {
    let interval;
    interval = setInterval(() => {
      const svg = svgRef.current;
      if (!svg) return;
      const x = 85 + Math.random() * 50;
      const y = 55 + Math.random() * 35;
      const dx = (Math.random() - 0.5) * 55;
      const dy = -28 - Math.random() * 38;
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", x); circle.setAttribute("cy", y);
      circle.setAttribute("r", "3");
      circle.setAttribute("fill", Math.random() > 0.5 ? c.errColor : "#f59e0b");
      svg.appendChild(circle);
      let p = 0;
      const anim = () => {
        p += 0.04; if (p > 1) { svg.contains(circle) && svg.removeChild(circle); return; }
        circle.setAttribute("cx", x + dx * p);
        circle.setAttribute("cy", y + dy * p);
        circle.setAttribute("opacity", String(1 - p));
        requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }, 300);
    return () => clearInterval(interval);
  }, [c]);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:c.bg, padding:"2rem", fontFamily:"'DM Sans',sans-serif", transition:"background 0.3s" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <svg ref={svgRef} width="240" height="192" viewBox="0 0 240 192" style={{ overflow:"visible", display:"block" }}>
        <defs>
          <radialGradient id="fireGrad" cx="50%" cy="80%" r="60%">
            <stop offset="0%" stopColor={c.errColor} stopOpacity="0.3"/>
            <stop offset="100%" stopColor={c.errColor} stopOpacity="0"/>
          </radialGradient>
        </defs>
        {/* Servers */}
        {[38, 76, 114].map((y, i) => (
          <g key={i}>
            <rect x="65" y={y} width="110" height="30" rx="7" fill={c.card} stroke={i===1 ? c.errBorder : c.accentBorder} strokeWidth="1.5"/>
            <circle cx="85" cy={y+15} r="4.5" fill={i===1 ? c.errColor : c.accentBg} stroke={c.accentBorder} strokeWidth="1">
              {i===1 && <animate attributeName="opacity" values="1;0.2;1" dur="0.75s" repeatCount="indefinite"/>}
            </circle>
            <circle cx="101" cy={y+15} r="4.5" fill={i===0 ? "#f59e0b" : c.accentBg} stroke={c.accentBorder} strokeWidth="1">
              {i===0 && <animate attributeName="opacity" values="1;0.35;1" dur="1.1s" repeatCount="indefinite"/>}
            </circle>
            <rect x="115" cy={y+12} y={y+11} width="40" height="4" rx="2" fill={c.accentBg}/>
            <rect x="115" cy={y+18} y={y+18} width="28" height="4" rx="2" fill={c.accentBg} opacity="0.6"/>
          </g>
        ))}
        {/* Crack on middle server */}
        <path d="M125 78 L118 91 L127 91 L120 106" stroke={c.errColor} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
        {/* Smoke */}
        {[110,124,98].map((x,i)=>(
          <ellipse key={i} cx={x} cy={28-i*8} rx={7+i*2} ry={5+i} fill={theme==="dark"?"#444":"#aaa"} opacity={0.35-i*0.08}>
            <animateTransform attributeName="transform" type="translate" values="0,0;0,-18" dur={`${1.6+i*0.4}s`} repeatCount="indefinite"/>
            <animate attributeName="opacity" values={`${0.35-i*0.08};0`} dur={`${1.6+i*0.4}s`} repeatCount="indefinite"/>
          </ellipse>
        ))}
        <ellipse cx="120" cy="162" rx="62" ry="10" fill="url(#fireGrad)"/>
      </svg>

      <div style={{ textAlign:"center", maxWidth:"380px", marginTop:"0.5rem" }}>
        <p style={{ fontFamily:"'Syne',sans-serif", fontSize:"12px", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:c.errColor, marginBottom:"10px" }}>
          System Failure
        </p>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"32px", fontWeight:800, color:c.textPrimary, marginBottom:"12px", lineHeight:1.2 }}>
          Something went wrong
        </h1>
        <p style={{ color:c.textMuted, fontSize:"15px", lineHeight:1.7, marginBottom:"2rem" }}>
          Our servers are having a meltdown. The team has been notified — please try again in a moment.
        </p>
        <div style={{ display:"flex", gap:"12px", justifyContent:"center" }}>
          <button onClick={() => window.location.reload()}
            style={{ background:c.errColor, border:"none", borderRadius:"100px", color:"white", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"14px", padding:"12px 28px", cursor:"pointer" }}>
            Try again
          </button>
          <button onClick={() => navigate("/")}
            style={{ background:"transparent", border:`1px solid ${c.errBorder}`, borderRadius:"100px", color:c.errColor, fontFamily:"'DM Sans',sans-serif", fontWeight:500, fontSize:"14px", padding:"12px 22px", cursor:"pointer" }}>
            Go home
          </button>
        </div>
      </div>
    </div>
  );
}
