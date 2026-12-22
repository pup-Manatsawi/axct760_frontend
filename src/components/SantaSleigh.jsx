import React from 'react';


// กวาง 1 ตัว (หันหน้าไปทางขวา)
const Reindeer = ({ x, delay }) => (
  <g transform={`translate(${x} 34)`}>
    {/* ขา */}
    {[14, 22, 44, 52].map((lx, i) => (
      <path
        key={lx}
        className="santa-leg"
        style={{ animationDelay: `${delay - (i % 2) * 0.3}s` }}
        d={`M${lx} 36 L${lx} 58`}
        stroke="#7C4A21"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    ))}
    {/* หาง ลำตัว คอ หัว */}
    <path d="M10 26 L2 20" stroke="#FDE7C3" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="33" cy="31" rx="26" ry="12" fill="#A0642F" />
    <path d="M48 28 L58 8 L68 12 L60 34 Z" fill="#A0642F" />
    <ellipse cx="68" cy="11" rx="11" ry="7.5" transform="rotate(18 68 11)" fill="#B57438" />
    <path d="M59 6 L53 -1 L63 3 Z" fill="#7C4A21" />
    {/* เขา */}
    <path d="M63 4 L60 -14 M61 -5 L53 -11 M68 5 L72 -13 M70 -4 L79 -9" stroke="#E8C38A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    <circle cx="69" cy="9" r="1.8" fill="#1F1308" />
    <circle cx="78" cy="15" r="2.6" fill="#3B2412" />
    {/* สายคาดและกระพรวน */}
    <path d="M51 22 L62 29" stroke="#DC2626" strokeWidth="4" />
    <circle cx="57" cy="29" r="3" fill="#FACC15" />
  </g>
);

// ซานต้านั่งรถเลื่อน
const Sleigh = () => (
  <g>
    {/* ถุงของขวัญ */}
    <path d="M10 62 Q2 34 26 30 L22 22 L34 24 L32 31 Q52 38 44 64 Z" fill="#15803D" stroke="#86EFAC" strokeWidth="1.5" />
    {/* ตัวซานต้า */}
    <path d="M40 66 Q40 34 58 34 Q76 34 76 66 Z" fill="#DC2626" />
    <path d="M62 46 L90 52" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
    <circle cx="91" cy="52" r="4.5" fill="#1F2937" />
    <circle cx="60" cy="27" r="11" fill="#F6C7A6" />
    <path d="M49 29 Q50 50 62 47 Q74 45 71 29 Q66 36 60 34 Q54 36 49 29 Z" fill="#FFFFFF" />
    <circle cx="65" cy="25" r="1.6" fill="#1F2937" />
    {/* หมวก */}
    <path d="M49 21 Q52 2 70 10 L46 14 L40 24 Z" fill="#DC2626" />
    <path d="M49 20 Q60 13 72 19" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" fill="none" />
    <circle cx="40" cy="25" r="4.5" fill="#FFFFFF" />
    {/* ตัวรถและรางเลื่อน */}
    <path d="M6 54 Q12 68 30 62 H82 Q92 60 96 48 Q106 62 94 78 Q88 84 76 84 H28 Q8 82 6 54 Z" fill="#B91C1C" stroke="#FACC15" strokeWidth="2.5" />
    <path d="M28 84 V94 M76 84 V94" stroke="#D97706" strokeWidth="3.5" />
    <path d="M10 92 Q16 96 26 95 H94 Q108 93 106 82" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" fill="none" />
  </g>
);

const SantaSleigh = () => (
  <div className="santa-flight" aria-hidden="true">
    <div className="santa-bob">
      <svg viewBox="0 -4 360 110" width="100%" style={{ filter: 'drop-shadow(0 0 8px rgba(255, 215, 120, 0.85))' }}>
        {/* สายบังเหียน */}
        <path d="M91 52 Q170 82 182 63 Q230 80 270 63" stroke="#FACC15" strokeWidth="2" fill="none" />
        <Sleigh />
        <Reindeer x={130} delay={0} />
        <Reindeer x={218} delay={-0.15} />
        {/* ประกายท้ายรถ */}
        {[[4, 30], [2, 74], [16, 12]].map(([cx, cy], i) => (
          <circle key={i} className="santa-spark" style={{ animationDelay: `${i * 0.25}s` }} cx={cx} cy={cy} r="2.5" fill="#FEF08A" />
        ))}
      </svg>
    </div>

    <style>{`
      .santa-flight {
        position: absolute;
        top: 12vh;
        left: 0;
        width: min(340px, 70vw);
        pointer-events: none;
        z-index: 4;
        animation: santaPass 26s linear infinite;
      }
      .santa-bob { animation: santaBob 2.4s ease-in-out infinite alternate; }
      .santa-leg {
        transform-box: fill-box;
        transform-origin: center top;
        animation: santaRun .6s ease-in-out infinite alternate;
      }
      .santa-spark { animation: santaSpark .9s ease-in-out infinite; }

      /* ครึ่งแรกวิ่งไปขวา ครึ่งหลังกลับตัววิ่งไปซ้าย */
      @keyframes santaPass {
        0%     { transform: translateX(-110%) scaleX(1);  opacity: 1; }
        40%    { transform: translateX(100vw) scaleX(1);  opacity: 1; }
        41%    { transform: translateX(100vw) scaleX(1);  opacity: 0; }
        49%    { transform: translateX(100vw) scaleX(-1); opacity: 0; }
        50%    { transform: translateX(100vw) scaleX(-1); opacity: 1; }
        90%    { transform: translateX(-110%) scaleX(-1); opacity: 1; }
        91%    { transform: translateX(-110%) scaleX(-1); opacity: 0; }
        100%   { transform: translateX(-110%) scaleX(1);  opacity: 0; }
      }
      @keyframes santaBob {
        from { transform: translateY(-10px) rotate(-2deg); }
        to   { transform: translateY(14px) rotate(2deg); }
      }
      @keyframes santaRun {
        from { transform: rotate(32deg); }
        to   { transform: rotate(-32deg); }
      }
      @keyframes santaSpark {
        0%, 100% { opacity: .15; }
        50%      { opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        .santa-flight { display: none; }
      }
    `}</style>
  </div>
);

export default SantaSleigh;
