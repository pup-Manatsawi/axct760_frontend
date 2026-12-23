import React from 'react';
import { createPortal } from 'react-dom';

// พลุอยู่เฉพาะช่วงบนและมุมจอ
const BURSTS = [
  { x: 12, y: 18, color: '#EF4444', delay: 0, r: 75 },
  { x: 84, y: 19, color: '#FACC15', delay: 1.2, r: 85 },
  { x: 33, y: 14, color: '#FB923C', delay: 2.4, r: 60 },
  { x: 68, y: 14, color: '#F87171', delay: 3.3, r: 65 },
  { x: 94, y: 36, color: '#FDE047', delay: 4.1, r: 50 },
];
const SPARKS = 16;

export default function CnyShow() {
  return (
    <>
      {BURSTS.map((b, i) => (
        <div
          key={i}
          className="cny-burst"
          aria-hidden="true"
          style={{ left: `${b.x}%`, top: `${b.y}%`, color: b.color }}
        >
          {Array.from({ length: SPARKS }, (_, k) => {
            const angle = (k / SPARKS) * Math.PI * 2;
            const radius = k % 2 ? b.r : b.r * 0.6;
            return (
              <i
                key={k}
                style={{
                  animationDelay: `${b.delay}s`,
                  '--dx': `${Math.cos(angle) * radius}px`,
                  '--dy': `${Math.sin(angle) * radius}px`,
                }}
              />
            );
          })}
        </div>
      ))}

      {createPortal(
        <div className="cny-center" aria-hidden="true">
          <div className="cny-rays" />
          <svg className="cny-ingot" viewBox="0 0 240 150">
            <defs>
              <linearGradient id="cnyGold" x1="0" y1="0" x2="0.3" y2="1">
                <stop offset="0%" stopColor="#FFF7C2" />
                <stop offset="45%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#A16207" />
              </linearGradient>
            </defs>
            {/* ตัวก้อนทองทรงเรือ ปลายสองข้างงอนขึ้น */}
            <path d="M8 38 Q30 72 72 68 Q120 58 168 68 Q210 72 232 38 Q238 100 182 134 Q120 154 58 134 Q2 100 8 38 Z"
              fill="url(#cnyGold)" stroke="#FEF08A" strokeWidth="3" />
            {/* โดมตรงกลาง */}
            <path d="M68 70 Q74 14 120 14 Q166 14 172 70 Q120 92 68 70 Z"
              fill="url(#cnyGold)" stroke="#FEF08A" strokeWidth="3" />
            <path d="M90 48 Q98 28 118 26" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity=".8" />
            <path d="M24 72 Q34 110 70 126" fill="none" stroke="#FFF7C2" strokeWidth="5" strokeLinecap="round" opacity=".7" />
            <text x="120" y="126" textAnchor="middle" fontSize="38" fontWeight="900" fill="#B91C1C">福</text>
          </svg>
          <div className="cny-text" lang="zh-Hant">新年快樂！！！</div>
        </div>,
        document.body
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap');

        .cny-burst { position: absolute; width: 0; height: 0; }
        .cny-burst i {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 8px 2px currentColor;
          opacity: 0;
          animation: cnyBurst 5s cubic-bezier(.15,.7,.3,1) infinite;
        }
        @keyframes cnyBurst {
          0% { transform: translate(0, 0); opacity: 1; }
          28% { transform: translate(var(--dx), var(--dy)) scale(.8); opacity: .9; }
          48% { transform: translate(var(--dx), calc(var(--dy) + 30px)) scale(.2); opacity: 0; }
          100% { opacity: 0; }
        }

        .cny-center {
          position: fixed;
          left: 50%;            /* ก้อนทองตรงกับกึ่งกลางจอและโลโก้ */
          top: 164px;
          width: clamp(150px, 11.3vw, 220px);
          transform: translate(-50%, -50%);
          z-index: 9;
          pointer-events: none;
        }
        .cny-rays {
          position: absolute;
          inset: -10% -5%;
          border-radius: 50%;
          background: repeating-conic-gradient(rgba(250,204,21,.3) 0 8deg, transparent 8deg 20deg);
          -webkit-mask-image: radial-gradient(closest-side, #000 30%, transparent);
          mask-image: radial-gradient(closest-side, #000 30%, transparent);
          animation: cnySpin 30s linear infinite;
        }
        .cny-ingot {
          position: relative;
          display: block;
          width: 100%;
          filter: drop-shadow(0 0 24px rgba(250,204,21,.75));
          animation: cnyBob 3s ease-in-out infinite;
        }
        .cny-text {
          position: absolute;
          top: 20%;
          left: 92%;
          transform: rotate(12deg);
          white-space: nowrap;
          font: 900 clamp(22px, 1.75vw, 34px)/1.4 'Noto Serif TC', serif;
          color: #EF4444;
          text-shadow: 0 0 2px #FEF08A, 2px 2px 0 #7F1D1D, 0 0 16px rgba(250,204,21,.8);
        }
        @keyframes cnySpin { to { transform: rotate(360deg); } }
        @keyframes cnyBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

        @media (max-width: 899px) { .cny-center { display: none; } }
        @media (prefers-reduced-motion: reduce) {
          .cny-burst { display: none; }
          .cny-rays, .cny-ingot { animation: none; }
        }
      `}</style>
    </>
  );
}
