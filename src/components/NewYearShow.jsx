import React from 'react';
import { createPortal } from 'react-dom';

// จุดระเบิดพลุ: อยู่ช่วงบนของจอเท่านั้น ไม่ลงไปทับแถวในตาราง
const BURSTS = [
  { x: 14, y: 17, color: '#FDE047', delay: 0, r: 70 },
  { x: 82, y: 20, color: '#F472B6', delay: 1.3, r: 85 },
  { x: 47, y: 15, color: '#38BDF8', delay: 2.6, r: 65 },
  { x: 94, y: 32, color: '#34D399', delay: 3.4, r: 55 },
  { x: 5, y: 34, color: '#FB923C', delay: 4.2, r: 55 },
];
const SPARKS = 16;

export default function NewYearShow() {
  return (
    <>
      {BURSTS.map((b, i) => (
        <div
          key={i}
          className="ny-burst"
          aria-hidden="true"
          style={{ left: `${b.x}%`, top: `${b.y}%`, color: b.color, '--delay': `${b.delay}s` }}
        >
          <i className="ny-rocket" />
          {Array.from({ length: SPARKS }, (_, k) => {
            const angle = (k / SPARKS) * Math.PI * 2;
            const radius = k % 2 ? b.r : b.r * 0.62;
            return (
              <i
                key={k}
                className="ny-spark"
                style={{
                  '--dx': `${Math.cos(angle) * radius}px`,
                  '--dy': `${Math.sin(angle) * radius}px`,
                }}
              />
            );
          })}
        </div>
      ))}

      {/* ส่งไปที่ body เพื่อให้ข้อความลอยอยู่เหนือ navbar */}
      {createPortal(
        <>
        <div className="ny-greeting">
          <span className="ny-script">Happy New Year</span>
          <span className="ny-year"><b>2027</b></span>
          <i className="ny-star" style={{ left: -16, top: 2 }} />
          <i className="ny-star" style={{ right: -14, top: -2, animationDelay: '.7s' }} />
          <i className="ny-star" style={{ left: '62%', bottom: -4, animationDelay: '1.4s' }} />
        </div>
        </>,
        document.body
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:wght@900&family=Charm:wght@700&family=Noto+Serif+TC:wght@900&display=swap');
        .ny-burst { position: absolute; width: 0; height: 0; }
        .ny-burst i {
          position: absolute;
          left: -3px;
          top: -3px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 8px 2px currentColor;
          opacity: 0;
          animation: 5s var(--delay) infinite;
        }
        .ny-burst .ny-rocket { animation-name: nyRise; animation-timing-function: ease-out; }
        .ny-burst .ny-spark { animation-name: nyBurst; animation-timing-function: cubic-bezier(.15,.7,.3,1); }

        @keyframes nyRise {
          0% { transform: translateY(140px); opacity: 0; }
          4% { opacity: 1; }
          18% { transform: translateY(0); opacity: 1; }
          19%, 100% { opacity: 0; }
        }
        @keyframes nyBurst {
          0%, 17% { transform: translate(0, 0) scale(1); opacity: 0; }
          19% { opacity: 1; }
          42% { transform: translate(var(--dx), var(--dy)) scale(.8); opacity: .9; }
          60% { transform: translate(var(--dx), calc(var(--dy) + 30px)) scale(.2); opacity: 0; }
          100% { opacity: 0; }
        }

        .ny-greeting {
          position: absolute; /* เลื่อนหน้าแล้วข้อความเลื่อนตามไป ไม่ค้างบังข้อมูล */
          left: 50%;
          top: 101px;         /* แถบว่างใต้ navbar */
          transform: translate(-50%, -50%);
          z-index: 9;         /* ให้อยู่ใต้ navbar */
          pointer-events: none;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 12px;
          line-height: 1.2;
          filter: drop-shadow(0 1px 1px rgba(120, 53, 15, .7)) drop-shadow(0 0 10px rgba(250, 204, 21, .45));
        }
        .ny-script, .ny-year b, .ny-side {
          background-image: linear-gradient(110deg, #D97706 20%, #FBBF24 40%, #FFFBEB 50%, #FBBF24 60%, #D97706 80%);
          background-size: 250% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: nyShine 3.5s linear infinite;
        }
        .ny-script { font: 400 32px/1.3 'Great Vibes', cursive; padding: 0 4px; }
        .ny-year { font: 900 28px/1.2 'Playfair Display', Georgia, serif; }


        /* บรรทัดที่สอง: ไทยต่อด้วยจีน กึ่งกลางใต้ภาษาอังกฤษ */
        .ny-sub {
          position: absolute;
          left: 50%;
          top: 142px;         /* ระยะห่างจากบรรทัดอังกฤษ */
          transform: translate(-50%, -50%);
          z-index: 9;
          pointer-events: none;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 18px;
        }
        /* สีครีมแชมเปญ */
        .ny-th {
          font: 700 22px/1.6 'Charm', cursive;
          background-image: linear-gradient(110deg, #D6B980 20%, #FDE9C0 40%, #FFFFFF 50%, #FDE9C0 60%, #D6B980 80%);
          filter: drop-shadow(0 1px 2px rgba(60, 35, 10, .9));
        }
        /* สีส้มปะการัง */
        .ny-zh {
          font: 900 20px/1.6 'Noto Serif TC', serif;
          letter-spacing: 3px;
          background-image: linear-gradient(110deg, #EA580C 20%, #FB923C 40%, #FFEDD5 50%, #FB923C 60%, #EA580C 80%);
          filter: drop-shadow(0 1px 2px rgba(60, 20, 5, .9));
        }

        .ny-star {
          position: absolute;
          width: 12px;
          height: 12px;
          background: #FEF3C7;
          clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
          animation: nyTwinkle 2.1s ease-in-out infinite;
        }

        @keyframes nyShine { from { background-position: 100% 0; } to { background-position: -150% 0; } }
        @keyframes nyTwinkle { 0%, 100% { transform: scale(.2); opacity: 0; } 50% { transform: scale(1) rotate(45deg); opacity: 1; } }

        /* จอมือถือ */
        @media (max-width: 799px) { .ny-sub { display: none; } }
        @media (max-width: 599px) { .ny-greeting { display: none; } }

        @media (prefers-reduced-motion: reduce) {
          .ny-burst { display: none; }
          .ny-script, .ny-year b, .ny-side, .ny-star { animation: none; }
        }
      `}</style>
    </>
  );
}
