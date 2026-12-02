import React, { useState, useEffect, useMemo } from 'react';

// ตารางช่วงวันของเทศกาลตามปี (รูปแบบ: 'MM-DD' ถึง 'MM-DD')
const SEASON_SCHEDULE_BY_YEAR = {
  2026: [
    { season: 'newyear', start: '01-01', end: '01-05' },
    { season: 'valentines', start: '02-13', end: '02-15' },
    { season: 'cny', start: '02-16', end: '02-22' },
    { season: 'songkran', start: '04-11', end: '04-17' },
    { season: 'dragonboat', start: '06-19', end: '06-19' },
    { season: 'khaophansa', start: '07-28', end: '08-02' },
    { season: 'motherday', start: '08-11', end: '08-13' },
    { season: 'midautumn', start: '09-25', end: '09-25' },
    { season: 'okphansa', start: '10-24', end: '10-28' },
    { season: 'halloween', start: '10-29', end: '11-01' },
    { season: 'loykrathong', start: '11-22', end: '11-26' },
    { season: 'thaidress', start: '12-02', end: '12-02' },
    { season: 'fatherday', start: '12-04', end: '12-06' },
    { season: 'christmas', start: '12-18', end: '12-31' },
  ],
  2027: [
    { season: 'newyear', start: '01-01', end: '01-05' },
    { season: 'cny', start: '02-05', end: '02-11' },
    { season: 'valentines', start: '02-13', end: '02-15' },
    { season: 'songkran', start: '04-11', end: '04-17' },
    { season: 'dragonboat', start: '06-09', end: '06-09' },
    { season: 'khaophansa', start: '07-18', end: '07-22' },
    { season: 'motherday', start: '08-11', end: '08-13' },
    { season: 'midautumn', start: '09-15', end: '09-15' },
    { season: 'okphansa', start: '10-14', end: '10-18' },
    { season: 'halloween', start: '10-29', end: '11-01' },
    { season: 'loykrathong', start: '11-11', end: '11-15' },
    { season: 'fatherday', start: '12-04', end: '12-06' },
    { season: 'christmas', start: '12-18', end: '12-31' },
  ],
};

// 1. ปีใหม่
const NEWYEAR_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(253, 224, 71, 0.85)' }) => (
    <svg width={size * 0.9} height={size * 1.2} viewBox="0 0 54 72" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M15 10 H39 L35 34 C34.4 37.5 31.8 40 28.5 40 H25.5 C22.2 40 19.6 37.5 19 34 L15 10 Z" fill="#FDE68A" fillOpacity="0.88" stroke="#FBBF24" strokeWidth="2" />
      <path d="M16.5 18 H37.5" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="24" cy="14" r="2" fill="#FFFFFF" />
      <circle cx="31" cy="24" r="2.2" fill="#FFFFFF" />
      <line x1="27" y1="40" x2="27" y2="60" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="27" cy="61" rx="11" ry="3" fill="#F59E0B" />
    </svg>
  ),

  ({ size = 28, glow = 'rgba(244, 114, 182, 0.85)' }) => (
    <svg width={size} height={size * 1.15} viewBox="0 0 60 68" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M30 12 L10 56 H50 L30 12 Z" fill="#F43F5E" stroke="#FDE047" strokeWidth="2" strokeLinejoin="round" />
      <path d="M21 32 L39 36 M16 44 L44 48" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="30" cy="9" r="5.5" fill="#FACC15" stroke="#FEF9C3" strokeWidth="1.5" />
    </svg>
  ),

  ({ size = 30, glow = 'rgba(251, 191, 36, 0.9)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 9px ${glow})` }}>
      <circle cx="32" cy="32" r="4.5" fill="#FEF08A" />
      <path d="M32 6 V22 M32 42 V58 M6 32 H22 M42 32 H58" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
      <path d="M13.5 13.5 L24 24 M40 40 L50.5 50.5 M50.5 13.5 L40 24 M24 40 L13.5 50.5" stroke="#FB7185" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="5" r="2.5" fill="#38BDF8" />
      <circle cx="59" cy="32" r="2.5" fill="#34D399" />
      <circle cx="32" cy="59" r="2.5" fill="#F472B6" />
      <circle cx="5" cy="32" r="2.5" fill="#FDE047" />
    </svg>
  ),

  ({ size = 26, glow = 'rgba(253, 224, 71, 0.9)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path
        d="M32 5 C34.5 21 43 29.5 59 32 C43 34.5 34.5 43 32 59 C29.5 43 21 34.5 5 32 C21 29.5 29.5 21 32 5 Z"
        fill="#FACC15"
        stroke="#FEF9C3"
        strokeWidth="1.6"
      />
    </svg>
  ),
];

// 2. ตรุษจีน
const CNY_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(255, 70, 50, 0.85)' }) => (
    <svg width={size} height={size * 1.3} viewBox="0 0 60 78" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <circle cx="30" cy="5" r="2.8" stroke="#FBBF24" strokeWidth="2" />
      <rect x="21" y="8" width="18" height="4.5" rx="2" fill="#D97706" />
      <ellipse cx="30" cy="34" rx="22" ry="21" fill="#DC2626" stroke="#FBBF24" strokeWidth="1.8" />
      <ellipse cx="30" cy="34" rx="12" ry="21" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
      <line x1="30" y1="13" x2="30" y2="55" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
      <rect x="21" y="55" width="18" height="4.5" rx="2" fill="#D97706" />
      <line x1="25" y1="60" x2="24" y2="75" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="30" y1="60" x2="30" y2="77" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="35" y1="60" x2="36" y2="75" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),

  ({ size = 32, glow = 'rgba(250, 204, 21, 0.9)' }) => (
    <svg width={size * 1.2} height={size * 0.9} viewBox="0 0 76 56" fill="none" style={{ filter: `drop-shadow(0 0 9px ${glow})` }}>
      <path
        d="M12 18 C16 26 24 28 38 28 C52 28 60 26 64 18 C67 27 65 40 55 44 H21 C11 40 9 27 12 18 Z"
        fill="#F59E0B"
        stroke="#FEF08A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 16 C22 23 30 24 38 24 C46 24 54 23 60 16 C56 12 47 11 38 11 C29 11 20 12 16 16 Z"
        fill="#FDE047"
        stroke="#FEF9C3"
        strokeWidth="1.5"
      />
      <ellipse cx="38" cy="17" rx="8" ry="3.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1.2" />
    </svg>
  ),

  ({ size = 28, glow = 'rgba(255, 70, 50, 0.85)' }) => (
    <svg width={size} height={size * 1.2} viewBox="0 0 60 72" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <rect x="11" y="7" width="38" height="58" rx="6" fill="#DC2626" stroke="#FBBF24" strokeWidth="2.2" />
      <path d="M11 22 Q30 33 49 22" stroke="#FBBF24" strokeWidth="2.2" fill="none" />
      <circle cx="30" cy="35" r="8.5" fill="#FBBF24" />
      <text x="30" y="39" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#B91C1C">福</text>
    </svg>
  ),

  ({ size = 28, glow = 'rgba(251, 113, 133, 0.8)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <circle cx="32" cy="15" r="9.5" fill="#FB7185" />
      <circle cx="48" cy="26" r="9.5" fill="#F43F5E" />
      <circle cx="42" cy="45" r="9.5" fill="#FB7185" />
      <circle cx="22" cy="45" r="9.5" fill="#F43F5E" />
      <circle cx="16" cy="26" r="9.5" fill="#FB7185" />
      <circle cx="32" cy="32" r="7" fill="#FDE047" />
    </svg>
  ),
];

// 3. วาเลนไทน์
const VALENTINES_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(244, 63, 94, 0.85)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path
        d="M32 54 C32 54 8 39 8 22 C8 14 14 9 21 9 C26 9 30 12 32 16 C34 12 38 9 43 9 C50 9 56 14 56 22 C56 39 32 54 32 54 Z"
        fill="#F43F5E"
      />
      <ellipse cx="21" cy="20" rx="4.5" ry="2.5" transform="rotate(-25 21 20)" fill="#FFF1F2" opacity="0.7" />
    </svg>
  ),

  ({ size = 28, glow = 'rgba(251, 113, 133, 0.8)' }) => (
    <svg width={size} height={size * 1.1} viewBox="0 0 60 66" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M30 42 V60" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 50 C22 47 18 51 22 55 C26 57 30 53 30 50 Z" fill="#4ADE80" />
      <circle cx="30" cy="26" r="16" fill="#F43F5E" />
      <path d="M30 14 C37 14 41 20 39 26 C37 32 30 34 26 30 C23 27 25 21 30 21" stroke="#FFE4E6" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  ),

  ({ size = 30, glow = 'rgba(251, 113, 133, 0.8)' }) => (
    <svg width={size * 1.15} height={size * 0.9} viewBox="0 0 70 54" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <rect x="6" y="10" width="58" height="36" rx="6" fill="#FFF1F2" stroke="#FB7185" strokeWidth="2.2" />
      <path d="M8 13 L35 31 L62 13" stroke="#FB7185" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path
        d="M35 39 C35 39 27 34 27 29 C27 26.8 29 25 31.2 25 C32.8 25 34.2 26 35 27.3 C35.8 26 37.2 25 38.8 25 C41 25 43 26.8 43 29 C43 34 35 39 35 39 Z"
        fill="#E11D48"
      />
    </svg>
  ),

  ({ size = 24, glow = 'rgba(244, 114, 182, 0.85)' }) => (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" style={{ filter: `drop-shadow(0 0 7px ${glow})` }}>
      <path
        d="M28 46 C28 46 10 34 10 21 C10 15 15 11 20.5 11 C24 11 26.8 13 28 15.8 C29.2 13 32 11 35.5 11 C41 11 46 15 46 21 C46 34 28 46 28 46 Z"
        fill="#F472B6"
      />
    </svg>
  ),
];

// 4. สงกรานต์ (ขันตักน้ำ, ปืนฉีดน้ำแบบใหม่, เสื้อลายดอกชบาแบบใหม่, ก่อกองทรายที่วัด)
const SONGKRAN_SVG_ICONS = [
  // ขันตักน้ำ
  ({ size = 28, glow = 'rgba(125, 211, 252, 0.75)' }) => (
    <svg width={size * 1.1} height={size * 0.95} viewBox="0 0 66 56" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path
        d="M11 20 H55 L49.5 43 C49 45.5 47 47.2 44.5 47.2 H21.5 C19 47.2 17 45.5 16.5 43 L11 20 Z"
        fill="#38BDF8"
        stroke="#E0F2FE"
        strokeWidth="1.8"
      />
      <ellipse cx="33" cy="20" rx="22" ry="5" fill="#7DD3FC" stroke="#F0F9FF" strokeWidth="1.6" />
      <path d="M55 24 C60 25 61 31 56 33" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  ),

  // ปืนฉีดน้ำ (ทรงโค้งมนดูเป็นปืนฉีดน้ำชัดขึ้น ไม่มีน้ำพุ่งออก)
  ({ size = 30, glow = 'rgba(56, 189, 248, 0.78)' }) => (
    <svg width={size * 1.18} height={size} viewBox="0 0 72 60" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      {/* ลำกล้องและหัวฉีด */}
      <path
        d="M44 21 H61 C63.2 21 65 22.8 65 25 V29 C65 31.2 63.2 33 61 33 H44 V21 Z"
        fill="#0284C7"
        stroke="#E0F2FE"
        strokeWidth="1.6"
      />
      <rect x="64" y="23.5" width="4" height="7" rx="1.5" fill="#FACC15" />

      {/* บอดี้ปืนโค้งมน */}
      <path
        d="M14 20 C14 17.8 15.8 16 18 16 H44 C46.2 16 48 17.8 48 20 V35 C48 37.2 46.2 39 44 39 H31 L27 52 C26.4 53.8 24.6 55 22.7 55 H18.5 C16.2 55 14.5 53 15 50.8 L18.5 39 H16 C14.9 39 14 38.1 14 37 V20 Z"
        fill="#38BDF8"
        stroke="#F0F9FF"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* แทงก์น้ำด้านบน */}
      <rect x="21" y="9" width="18" height="7" rx="3.5" fill="#F97316" stroke="#FFEDD5" strokeWidth="1.4" />

      {/* ไกปืนและแถบตกแต่ง */}
      <path d="M33 39 C33 43.5 30 46 27.5 46" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <rect x="22" y="23" width="17" height="5" rx="2.5" fill="#FACC15" />
    </svg>
  ),

  // เสื้อลายดอกชบา (เสื้อฮาวายคอปกเปิด มีกระดุม และดอกชบาขาวเกสรแดงทรงสวย)
  ({ size = 30, glow = 'rgba(239, 68, 68, 0.78)' }) => (
    <svg width={size * 1.12} height={size * 1.08} viewBox="0 0 70 66" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      {/* ตัวเสื้อฮาวายและแขนสั้น */}
      <path
        d="M24 10 L35 16 L46 10 L62 19 L56 32 L47 28 V56 H23 V28 L14 32 L8 19 L24 10 Z"
        fill="#DC2626"
        stroke="#FCA5A5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* ปกเสื้อฮาวายซ้าย-ขวา */}
      <path d="M24 10 L35 23 L29 29 L22 17 Z" fill="#B91C1C" stroke="#FECACA" strokeWidth="1" />
      <path d="M46 10 L35 23 L41 29 L48 17 Z" fill="#B91C1C" stroke="#FECACA" strokeWidth="1" />

      {/* สาบเสื้อและกระดุม */}
      <line x1="35" y1="23" x2="35" y2="56" stroke="#991B1B" strokeWidth="1.5" />
      <circle cx="35" cy="34" r="1.4" fill="#FEF2F2" />
      <circle cx="35" cy="43" r="1.4" fill="#FEF2F2" />
      <circle cx="35" cy="51" r="1.4" fill="#FEF2F2" />

      {/* ดอกชบาขาวเกสรแดง 1 */}
      <circle cx="27" cy="33" r="2.2" fill="#FFFFFF" />
      <circle cx="29.1" cy="34.5" r="2.2" fill="#FFFFFF" />
      <circle cx="28.3" cy="37" r="2.2" fill="#FFFFFF" />
      <circle cx="25.7" cy="37" r="2.2" fill="#FFFFFF" />
      <circle cx="24.9" cy="34.5" r="2.2" fill="#FFFFFF" />
      <circle cx="27" cy="35" r="1.1" fill="#EF4444" />

      {/* ดอกชบาขาวเกสรแดง 2 */}
      <circle cx="43" cy="35" r="2.2" fill="#FFFFFF" />
      <circle cx="45.1" cy="36.5" r="2.2" fill="#FFFFFF" />
      <circle cx="44.3" cy="39" r="2.2" fill="#FFFFFF" />
      <circle cx="41.7" cy="39" r="2.2" fill="#FFFFFF" />
      <circle cx="40.9" cy="36.5" r="2.2" fill="#FFFFFF" />
      <circle cx="43" cy="37" r="1.1" fill="#EF4444" />

      {/* ดอกชบาขาวเกสรแดง 3 */}
      <circle cx="28" cy="47" r="2.1" fill="#FFFFFF" />
      <circle cx="30" cy="48.4" r="2.1" fill="#FFFFFF" />
      <circle cx="29.2" cy="50.8" r="2.1" fill="#FFFFFF" />
      <circle cx="26.8" cy="50.8" r="2.1" fill="#FFFFFF" />
      <circle cx="26" cy="48.4" r="2.1" fill="#FFFFFF" />
      <circle cx="28" cy="48.9" r="1" fill="#EF4444" />
    </svg>
  ),

  // ก่อกองทรายที่วัด
  ({ size = 30, glow = 'rgba(251, 191, 36, 0.72)' }) => (
    <svg width={size * 1.15} height={size * 1.05} viewBox="0 0 72 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <line x1="36" y1="6" x2="36" y2="18" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" />
      <polygon points="36,6 45,9.5 36,13" fill="#F43F5E" />
      <line x1="23" y1="16" x2="23" y2="27" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
      <polygon points="23,16 30,19 23,22" fill="#38BDF8" />
      <line x1="49" y1="16" x2="49" y2="27" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
      <polygon points="49,16 56,19 49,22" fill="#FACC15" />

      <path d="M8 54 L23 26 L38 54 Z" fill="#EAB308" stroke="#FDE047" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M34 54 L49 26 L64 54 Z" fill="#CA8A04" stroke="#FACC15" strokeWidth="1.4" strokeLinejoin="round" />

      <path d="M18 55 L36 17 L54 55 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse cx="36" cy="55" rx="28" ry="4" fill="#D97706" fillOpacity="0.85" />
    </svg>
  ),
];

// 5. เข้าพรรษา
const KHAOPHANSA_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(251, 191, 36, 0.9)' }) => (
    <svg width={size * 0.9} height={size * 1.25} viewBox="0 0 54 76" fill="none" style={{ filter: `drop-shadow(0 0 9px ${glow})` }}>
      <path d="M27 7 C34 17 35 26 27 34 C19 26 20 17 27 7 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.8" />
      <path d="M27 16 C30.5 21 30.5 26.5 27 31.5 C23.5 26.5 23.5 21 27 16 Z" fill="#FFFBEB" />
      <rect x="21" y="34" width="12" height="32" rx="3" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.8" />
    </svg>
  ),

  ({ size = 30, glow = 'rgba(244, 114, 182, 0.8)' }) => (
    <svg width={size * 1.15} height={size * 0.95} viewBox="0 0 70 58" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M35 12 C42 22 43 36 35 44 C27 36 28 22 35 12 Z" fill="#F9A8D4" />
      <path d="M35 20 C24 22 15 31 16 42 C24 44 31 43 35 44 Z" fill="#F472B6" />
      <path d="M35 20 C46 22 55 31 54 42 C46 44 39 43 35 44 Z" fill="#F472B6" />
      <path d="M12 44 H58 L50 50 H20 L12 44 Z" fill="#4ADE80" />
    </svg>
  ),

  ({ size = 24, glow = 'rgba(253, 230, 138, 0.85)' }) => (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M28 6 L32.5 22.5 L49 27 L32.5 31.5 L28 48 L23.5 31.5 L7 27 L23.5 22.5 Z" fill="#FDE68A" />
    </svg>
  ),

  ({ size = 28, glow = 'rgba(250, 204, 21, 0.8)' }) => (
    <svg width={size} height={size * 1.15} viewBox="0 0 58 68" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path
        d="M29 8 C42 20 48 36 36 48 C32 52 29 52 29 52 C29 52 26 52 22 48 C10 36 16 20 29 8 Z"
        fill="#FACC15"
        stroke="#FEF08A"
        strokeWidth="1.8"
      />
      <path d="M29 14 V60 M29 28 L37 22 M29 36 L21 30 M29 42 L37 36" stroke="#CA8A04" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
];

// 6. วันแม่
const MOTHERDAY_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(186, 230, 253, 0.9)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <ellipse cx="32" cy="15" rx="7" ry="10" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
      <ellipse cx="47" cy="26" rx="10" ry="7" transform="rotate(15 47 26)" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
      <ellipse cx="42" cy="45" rx="7" ry="10" transform="rotate(-25 42 45)" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
      <ellipse cx="22" cy="45" rx="7" ry="10" transform="rotate(25 22 45)" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
      <ellipse cx="17" cy="26" rx="10" ry="7" transform="rotate(-15 17 26)" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="6" fill="#FDE047" />
    </svg>
  ),

  ({ size = 28, glow = 'rgba(96, 165, 250, 0.85)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path
        d="M32 54 C32 54 9 39 9 23 C9 15.5 14.8 10 21.5 10 C26.2 10 29.8 12.6 32 16.5 C34.2 12.6 37.8 10 42.5 10 C49.2 10 55 15.5 55 23 C55 39 32 54 32 54 Z"
        fill="#60A5FA"
      />
    </svg>
  ),

  ({ size = 28, glow = 'rgba(147, 197, 253, 0.85)' }) => (
    <svg width={size} height={size * 1.15} viewBox="0 0 60 70" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <circle cx="30" cy="28" r="14" stroke="#60A5FA" strokeWidth="4" fill="none" />
      <circle cx="30" cy="14" r="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />
      <circle cx="42" cy="22" r="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />
      <circle cx="38" cy="38" r="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />
      <circle cx="22" cy="38" r="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />
      <circle cx="18" cy="22" r="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />
      <path d="M25 42 L22 62 M35 42 L38 62" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),

  ({ size = 26, glow = 'rgba(125, 211, 252, 0.85)' }) => (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <circle cx="30" cy="15" r="9" fill="#BAE6FD" />
      <circle cx="44" cy="25" r="9" fill="#93C5FD" />
      <circle cx="39" cy="42" r="9" fill="#BAE6FD" />
      <circle cx="21" cy="42" r="9" fill="#93C5FD" />
      <circle cx="16" cy="25" r="9" fill="#BAE6FD" />
      <circle cx="30" cy="30" r="6.5" fill="#FEF08A" />
    </svg>
  ),
];

// 7. ออกพรรษา
const OKPHANSA_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(251, 146, 60, 0.9)' }) => (
    <svg width={size} height={size * 1.25} viewBox="0 0 60 75" fill="none" style={{ filter: `drop-shadow(0 0 9px ${glow})` }}>
      <path d="M18 10 H42 L53 38 C54 41 52 44 49 44 H11 C8 44 6 41 7 38 L18 10 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.8" />
      <line x1="30" y1="10" x2="30" y2="44" stroke="#FDE68A" strokeWidth="1.4" opacity="0.75" />
      <rect x="24" y="44" width="12" height="5" rx="1.5" fill="#B45309" />
      <path d="M30 49 V64" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="30" cy="66" r="3" fill="#FDE047" />
    </svg>
  ),

  ({ size = 32, glow = 'rgba(251, 191, 36, 0.85)' }) => (
    <svg width={size * 1.25} height={size * 0.95} viewBox="0 0 78 60" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M24 24 C27 18 28 13 24 8 C20 13 21 18 24 24 Z" fill="#FDE047" />
      <path d="M39 22 C42.5 15 43.5 9 39 4 C34.5 9 35.5 15 39 22 Z" fill="#FACC15" />
      <path d="M54 24 C57 18 58 13 54 8 C50 13 51 18 54 24 Z" fill="#FDE047" />
      <path d="M12 34 H66 L58 46 H20 L12 34 Z" fill="#D97706" stroke="#FDE047" strokeWidth="1.8" />
      <path d="M8 50 Q23 46 39 50 Q55 54 70 49" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  ),

  ({ size = 26, glow = 'rgba(253, 224, 71, 0.9)' }) => (
    <svg width={size * 0.85} height={size * 1.2} viewBox="0 0 50 70" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M25 8 C33 19 34 29 25 38 C16 29 17 19 25 8 Z" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.8" />
      <path d="M25 18 C28.5 23.5 28.5 29.5 25 34.5 C21.5 29.5 21.5 23.5 25 18 Z" fill="#FFFBEB" />
      <rect x="21" y="38" width="8" height="22" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
    </svg>
  ),

  ({ size = 24, glow = 'rgba(253, 224, 71, 0.85)' }) => (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M28 5 C30 19.5 36.5 26 51 28 C36.5 30 30 36.5 28 51 C26 36.5 19.5 30 5 28 C19.5 26 26 19.5 28 5 Z" fill="#FDE047" />
    </svg>
  ),
];

// 8. วันพ่อ (หัวใจสีทอง)
const FATHERDAY_SVG_ICONS = [
  ({ size = 28, glow = 'rgba(250, 204, 21, 0.88)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path
        d="M32 54 C32 54 9 39 9 23 C9 15.5 14.8 10 21.5 10 C26.2 10 29.8 12.6 32 16.5 C34.2 12.6 37.8 10 42.5 10 C49.2 10 55 15.5 55 23 C55 39 32 54 32 54 Z"
        fill="#F59E0B"
        stroke="#FEF08A"
        strokeWidth="1.6"
      />
      <ellipse cx="21" cy="20" rx="4.5" ry="2.5" transform="rotate(-25 21 20)" fill="#FEF9C3" opacity="0.75" />
    </svg>
  ),
];

// ค่าเริ่มต้นสำหรับปีอื่นๆ ที่ยังไม่ได้ใส่ในตาราง
const DEFAULT_FIXED_SEASONS = [
  { season: 'newyear', start: '01-01', end: '01-05' },
  { season: 'valentines', start: '02-13', end: '02-15' },
  { season: 'songkran', start: '04-11', end: '04-17' },
  { season: 'motherday', start: '08-11', end: '08-13' },
  { season: 'halloween', start: '10-29', end: '11-01' },
  { season: 'fatherday', start: '12-04', end: '12-06' },
  { season: 'christmas', start: '12-18', end: '12-31' },
];

const formatMMDD = (dateObj) => {
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${mm}-${dd}`;
};

const detectSeason = (dateObj = new Date()) => {
  const year = dateObj.getFullYear();
  const mmdd = formatMMDD(dateObj);
  const schedule = SEASON_SCHEDULE_BY_YEAR[year] || DEFAULT_FIXED_SEASONS;

  const matched = schedule.find(({ start, end }) => mmdd >= start && mmdd <= end);
  return matched ? matched.season : null;
};

// 9. วันชุดไทย (ผ้าไหม สไบ และลวดลายไทย)
const THAIDRESS_SVG_ICONS = [
  // ชุดไทยสไบพร้อมผ้าซิ่น
  ({ size = 30, glow = 'rgba(251, 191, 36, 0.85)' }) => (
    <svg width={size * 1.05} height={size * 1.2} viewBox="0 0 64 76" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M18 8 L32 17 L46 8 L55 20 L46 29 L43 25 V43 H21 V25 L18 29 L9 20 Z" fill="#9F1239" stroke="#FDE68A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M18 8 Q30 28 43 8 L38 34 L29 39 L22 28 Z" fill="#F9A8D4" stroke="#FDE68A" strokeWidth="1.4" />
      <path d="M21 43 H43 L49 69 H15 Z" fill="#B7791F" stroke="#FDE68A" strokeWidth="1.8" />
      <path d="M20 49 H44 M18 57 H46 M17 64 H47" stroke="#FDE68A" strokeWidth="1.5" />
      <path d="M25 45 L32 51 L39 45 M24 56 L32 62 L40 56" stroke="#FFF1C2" strokeWidth="1.2" fill="none" />
      <circle cx="32" cy="25" r="2" fill="#FDE68A" />
    </svg>
  ),
  // ผ้าไหมลายไทย
  ({ size = 28, glow = 'rgba(251, 191, 36, 0.8)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M32 5 L39 17 L53 12 L48 27 L60 32 L48 39 L53 53 L39 48 L32 60 L25 48 L11 53 L16 39 L4 32 L16 25 L11 11 L25 17 Z" fill="#C0841A" stroke="#FDE68A" strokeWidth="1.8" />
      <path d="M32 15 L37 27 L49 32 L37 37 L32 49 L27 37 L15 32 L27 27 Z" fill="#7F1D1D" stroke="#FDE68A" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="5" fill="#FDE68A" />
    </svg>
  ),
  // ดอกมะลิ
  ({ size = 26, glow = 'rgba(255, 255, 255, 0.9)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <g fill="#FFFEF7" stroke="#E5E7EB" strokeWidth="1.2">
        <ellipse cx="32" cy="17" rx="7" ry="13" />
        <ellipse cx="46" cy="27" rx="7" ry="13" transform="rotate(72 46 27)" />
        <ellipse cx="41" cy="44" rx="7" ry="13" transform="rotate(144 41 44)" />
        <ellipse cx="23" cy="44" rx="7" ry="13" transform="rotate(216 23 44)" />
        <ellipse cx="18" cy="27" rx="7" ry="13" transform="rotate(288 18 27)" />
      </g>
      <circle cx="32" cy="32" r="6" fill="#FACC15" />
    </svg>
  ),
  // ลายกนกสีทอง
  ({ size = 28, glow = 'rgba(251, 191, 36, 0.85)' }) => (
    <svg width={size} height={size * 1.15} viewBox="0 0 56 64" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M28 58 C8 48 10 30 28 7 C25 24 44 25 43 39 C42 49 35 56 28 58 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1.8" />
      <path d="M28 52 C19 43 22 32 31 22 C29 35 39 36 35 46 C33 50 30 52 28 52 Z" fill="#FDE68A" />
      <path d="M28 58 V34" stroke="#FFF7D6" strokeWidth="1.5" />
    </svg>
  ),
];

// 10. วันไหว้บ๊ะจ่าง (端午節)
const DRAGONBOAT_SVG_ICONS = [
  // บะจ่าง (Zongzi) - ทรงพีระมิดใบไผ่ซ้อนชั้น พร้อมเชือกมัดและปมเชือกด้านบน
  ({ size = 30, glow = 'rgba(74, 222, 128, 0.85)' }) => (
    <svg width={size * 1.15} height={size} viewBox="0 0 72 60" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      {/* ห่วงเชือกมัดด้านบน */}
      <path d="M35 12 C28 3, 21 7, 29 14 M37 12 C44 3, 51 7, 43 14" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
      
      {/* ใบไผ่ซีกซ้าย (สีเขียวเข้มสร้างมิติความลึก) */}
      <path d="M36 13 L11 40 Q9 43, 13 45 L36 53 Z" fill="#3F6212" stroke="#BEF264" strokeWidth="1.8" strokeLinejoin="round" />
      
      {/* ใบไผ่ซีกขวา (สีเขียวสว่างรับแสง) */}
      <path d="M36 13 L61 40 Q63 43, 59 45 L36 53 Z" fill="#65A30D" stroke="#D9F99D" strokeWidth="1.8" strokeLinejoin="round" />
      
      {/* เส้นริ้วใบไผ่ */}
      <path d="M27 25 L16 38 M31 32 L21 44 M45 25 L56 38 M41 32 L51 44" stroke="#A3E635" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      
      {/* เชือกมัดบะจ่างไขว้รัดตัวขนม */}
      <path d="M22 29 Q36 36 50 29 M16 37 Q36 46 56 37 M36 13 V53" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
      
      {/* ปมเชือกตรงกลาง */}
      <circle cx="36" cy="34" r="3" fill="#F59E0B" stroke="#FEF9C3" strokeWidth="1.5" />
    </svg>
  ),

  // ใบไผ่ (Bamboo Leaves) - กิ่งไผ่โค้งอ่อนช้อย พร้อมใบเรียวแหลมซ้อนมิติ
  ({ size = 28, glow = 'rgba(134, 239, 172, 0.85)' }) => (
    <svg width={size} height={size * 1.2} viewBox="0 0 60 72" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      {/* กิ่งไผ่หลักและกิ่งแขนง */}
      <path d="M10 64 Q26 42 48 12" stroke="#84CC16" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M23 47 Q17 41 14 36 M34 32 Q39 29 45 28" stroke="#A3E635" strokeWidth="1.8" strokeLinecap="round" />
      
      {/* ใบไผ่ชั้นหลัง (สีเข้มกว่าเพื่อสร้างมิติ) */}
      <path d="M21 45 C12 43 6 33 10 21 C18 28 22 36 21 45 Z" fill="#3F6212" stroke="#BEF264" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M36 31 C43 24 53 24 56 32 C48 36 41 35 36 31 Z" fill="#3F6212" stroke="#BEF264" strokeWidth="1.4" strokeLinejoin="round" />
      
      {/* ใบไผ่ชั้นหน้า (ใบเรียวยาวโค้งพริ้ว) */}
      <path d="M24 44 C20 31 25 19 35 14 C35 26 31 37 24 44 Z" fill="#4D9B38" stroke="#DCFCE7" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M34 30 C36 18 44 9 54 8 C51 20 44 27 34 30 Z" fill="#65A30D" stroke="#ECFCCB" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19 52 C11 53 5 48 4 41 C11 42 16 46 19 52 Z" fill="#65A30D" stroke="#ECFCCB" strokeWidth="1.5" strokeLinejoin="round" />
      
      {/* เส้นแกนกลางใบไผ่ */}
      <path d="M25 41 Q29 29 33 18 M36 28 Q43 19 51 11" stroke="#ECFCCB" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
    </svg>
  ),

  // เรือมังกร (Dragon Boat) - หัวมังกรมีเขาและแผงคอ, ลายเกล็ดลำเรือ, ไม้พายเรียงจังหวะ
  ({ size = 32, glow = 'rgba(251, 146, 60, 0.85)' }) => (
    <svg width={size * 1.25} height={size} viewBox="0 0 80 56" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      {/* คลื่นน้ำด้านล่าง */}
      <path d="M8 49 Q20 46 32 49 T56 49 T74 48" stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      
      {/* ลำตัวเรือมังกร */}
      <path d="M17 34 Q42 42 64 33 L59 44 Q40 48 22 44 Z" fill="#B91C1C" stroke="#FDE68A" strokeWidth="1.8" strokeLinejoin="round" />
      {/* แถบลายเกล็ดสีทองข้างเรือ */}
      <path d="M23 39 Q41 44 58 38" stroke="#FBBF24" strokeWidth="2.2" strokeDasharray="3 3" strokeLinecap="round" />
      
      {/* หางมังกรโค้งเชิดด้านหลัง */}
      <path d="M62 35 Q73 28 74 17 Q68 22 65 27 Q70 26 71 31 Q65 34 60 36 Z" fill="#15803D" stroke="#BBF7D0" strokeWidth="1.6" strokeLinejoin="round" />
      
      {/* หัวมังกรด้านหน้า (มีเขา แผงคอ และปากอ้า) */}
      <path d="M19 35 L14 23 L18 15 L12 19 L7 23 L13 26 L8 30 L16 36 Z" fill="#16A34A" stroke="#DCFCE7" strokeWidth="1.6" strokeLinejoin="round" />
      {/* ดวงตาและแผงคอสีทอง */}
      <circle cx="13.5" cy="22.5" r="1.6" fill="#FEF08A" />
      <path d="M18 22 L22 20 M19 26 L23 25" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
      
      {/* คนพายและไม้พายจ้วงน้ำ */}
      <g stroke="#FDE68A" strokeLinecap="round">
        {/* หัวฝีพาย 3 คน */}
        <circle cx="31" cy="30" r="2.2" fill="#FDE68A" stroke="none" />
        <circle cx="41" cy="31" r="2.2" fill="#FDE68A" stroke="none" />
        <circle cx="51" cy="30" r="2.2" fill="#FDE68A" stroke="none" />
        {/* ไม้พายเฉียงลงน้ำพร้อมเพรียงกัน */}
        <path d="M32 32 L27 47 M42 33 L37 48 M52 32 L47 47" strokeWidth="2.2" />
      </g>
    </svg>
  ),
  ];

// 11. วันไหว้พระจันทร์ (中秋節)
const MID_AUTUMN_SVG_ICONS = [
  // ขนมไหว้พระจันทร์ (Mooncake) - โชว์ตัวขนมและลายพิมพ์ชัดๆ
  // ขนมไหว้พระจันทร์ (Mooncake) - ทรงกลมหอย/กลีบขอบ มีกรอบกลาง
  ({ size = 30, glow = 'rgba(251, 191, 36, 0.8)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 6px ${glow})` }}>
      {/* ด้านข้างตัวขนม (ความหนาแป้งสีน้ำตาลเข้มขึ้น) */}
      <path
        d="M11 32 C11 26, 15 21, 21 20 C24 15, 30 13, 32 13 C34 13, 40 15, 43 20 C49 21, 53 26, 53 32 L53 43 C53 49, 47 53, 32 53 C17 53, 11 49, 11 43 Z"
        fill="#92400E"
        stroke="#B45309"
        strokeWidth="1.5"
      />
      {/* ร่องแนวตั้งด้านข้างให้เห็นเนื้อขนม */}
      <path d="M18 37 V48 M27 40 V52 M37 40 V52 M46 37 V48" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />

      {/* หน้าขนมด้านบน (ทรงกลมหยักโค้ง 8 กลีบ) */}
      <path
        d="M32 9 C35.5 9, 38 11.5, 40.5 13.5 C43.5 12.5, 47 13.5, 49.5 16.5 C52 19, 53 22.5, 52 25.5 C54 28, 56.5 30.5, 56.5 34 C56.5 37.5, 54 40, 52 42.5 C53 45.5, 52 49, 49.5 51.5 C47 54.5, 43.5 55.5, 40.5 54.5 C38 56.5, 35.5 59, 32 59 C28.5 59, 26 56.5, 23.5 54.5 C20.5 55.5, 17 54.5, 14.5 51.5 C12 49, 11 45.5, 12 42.5 C10 40, 7.5 37.5, 7.5 34 C7.5 30.5, 10 28, 12 25.5 C11 22.5, 12 19, 14.5 16.5 C17 13.5, 20.5 12.5, 23.5 13.5 C26 11.5, 28.5 9, 32 9 Z"
        fill="#D97706"
        stroke="#FBBF24"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* ลายกลีบโค้งรอบขอบด้านใน */}
      <path
        d="M32 14 C34.5 14, 36.5 16, 38.5 17.5 C41 17, 43.5 18, 45.5 20.5 C47.5 22.5, 48.5 25, 47.5 27.5 C49.5 29.5, 51.5 31.5, 51.5 34 C51.5 36.5, 49.5 38.5, 47.5 40.5 C48.5 43, 47.5 45.5, 45.5 47.5 C43.5 50, 41 51, 38.5 50.5 C36.5 52, 34.5 54, 32 54 C29.5 54, 27.5 52, 25.5 50.5 C23 51, 20.5 50, 18.5 47.5 C16.5 45.5, 15.5 43, 16.5 40.5 C14.5 38.5, 12.5 36.5, 12.5 34 C12.5 31.5, 14.5 29.5, 16.5 27.5 C15.5 25, 16.5 22.5, 18.5 20.5 C20.5 18, 23 17, 25.5 17.5 C27.5 16, 29.5 14, 32 14 Z"
        fill="#F59E0B"
        stroke="#FDE68A"
        strokeWidth="1.2"
        opacity="0.9"
      />

      {/* กรอบสี่เหลี่ยมโค้งมนตรงกลาง */}
      <rect
        x="21"
        y="23"
        width="22"
        height="22"
        rx="5"
        fill="#FBBF24"
        stroke="#FEF3C7"
        strokeWidth="1.5"
      />

      {/* ลายเส้น/ตัวอักษรนูนด้านในกรอบกลาง */}
      <g stroke="#92400E" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {/* ซีกบน */}
        <path d="M25.5 28 H38.5 M32 26.5 V32" />
        {/* ซีกล่าง */}
        <path d="M25.5 35.5 H31 M28 34 V40.5 M34.5 34.5 H38.5 V40.5 H35.5" />
      </g>
    </svg>
  ),
  // พระจันทร์เต็มดวง
  ({ size = 30, glow = 'rgba(253, 224, 71, 0.95)' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ filter: `drop-shadow(0 0 9px ${glow})` }}>
      <circle cx="32" cy="32" r="23" fill="#FDE68A" stroke="#FFF7CC" strokeWidth="2" />
      <circle cx="23" cy="23" r="4" fill="#FACC15" opacity="0.65" /><circle cx="41" cy="38" r="6" fill="#FACC15" opacity="0.5" /><circle cx="26" cy="43" r="2.5" fill="#FACC15" opacity="0.6" />
    </svg>
  ),
  // โคมไฟเทศกาล
  ({ size = 28, glow = 'rgba(251, 146, 60, 0.9)' }) => (
    <svg width={size * 0.85} height={size * 1.2} viewBox="0 0 56 76" fill="none" style={{ filter: `drop-shadow(0 0 8px ${glow})` }}>
      <path d="M28 4 V12 M28 59 V72" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M28 12 C9 12 8 25 12 36 C15 47 21 56 28 59 C35 56 41 47 44 36 C48 25 47 12 28 12 Z" fill="#DC2626" stroke="#FDE68A" strokeWidth="2" />
      <path d="M14 25 H42 M12 38 H44 M20 14 Q28 35 20 56 M36 14 Q28 35 36 56" stroke="#FBBF24" strokeWidth="1.5" fill="none" />
    </svg>
  ),
];

// กำหนดธีมของแต่ละเทศกาล
const SEASON_CONFIG = {
  newyear: {
    direction: 'down',
    count: 20,
    svgIcons: NEWYEAR_SVG_ICONS,
    glow: 'rgba(255, 215, 100, 0.85)',
  },
  cny: {
    direction: 'up',
    count: 18,
    svgIcons: CNY_SVG_ICONS,
    glow: 'rgba(255, 70, 50, 0.85)',
  },
  valentines: {
    direction: 'up',
    count: 18,
    svgIcons: VALENTINES_SVG_ICONS,
    glow: 'rgba(255, 105, 160, 0.85)',
  },
  songkran: {
    direction: 'gentleDown',
    count: 15,
    svgIcons: SONGKRAN_SVG_ICONS,
    glow: 'rgba(255, 255, 255, 0.35)',
  },
  khaophansa: {
    direction: 'up',
    count: 14,
    svgIcons: KHAOPHANSA_SVG_ICONS,
    glow: 'rgba(255, 195, 90, 0.85)',
  },
  motherday: {
    direction: 'down',
    count: 16,
    svgIcons: MOTHERDAY_SVG_ICONS,
    glow: 'rgba(130, 195, 255, 0.85)',
  },
  okphansa: {
    direction: 'up',
    count: 16,
    svgIcons: OKPHANSA_SVG_ICONS,
    glow: 'rgba(255, 175, 65, 0.85)',
  },
  thaidress: {
    direction: 'down',
    count: 18,
    svgIcons: THAIDRESS_SVG_ICONS,
    glow: 'rgba(251, 191, 36, 0.85)',
  },
  dragonboat: {
    direction: 'gentleDown',
    count: 16,
    svgIcons: DRAGONBOAT_SVG_ICONS,
    glow: 'rgba(74, 222, 128, 0.85)',
  },
  midautumn: {
    direction: 'up',
    count: 18,
    svgIcons: MID_AUTUMN_SVG_ICONS,
    glow: 'rgba(253, 224, 71, 0.9)',
  },
  fatherday: {
    direction: 'down',
    count: 16,
    svgIcons: FATHERDAY_SVG_ICONS,
    glow: 'rgba(250, 204, 21, 0.88)',
  },
  halloween: {
    direction: 'down',
    count: 18,
    icons: ['🎃', '👻', '🦇', '🕸️'],
    glow: 'rgba(255, 130, 40, 0.8)',
  },
  loykrathong: {
    direction: 'up',
    count: 16,
    icons: ['🏮', '🪷', '🕯️', '🌕'],
    glow: 'rgba(255, 170, 50, 0.85)',
  },
  christmas: {
    direction: 'snow',
    count: 24,
    icons: ['❄️'],
    glow: 'rgba(255, 255, 255, 0.85)',
  },
};

const FestiveEffect = ({ overrideSeason = null }) => {
  const [autoSeason, setAutoSeason] = useState(() => detectSeason());

  useEffect(() => {
    const update = () => setAutoSeason(detectSeason());
    update();
    const interval = setInterval(update, 3600000);
    return () => clearInterval(interval);
  }, []);

  const activeSeason = overrideSeason || autoSeason;
  const config = activeSeason ? SEASON_CONFIG[activeSeason] : null;

  const particles = useMemo(() => {
    if (!config) return [];

    const hasSvg = Array.isArray(config.svgIcons) && config.svgIcons.length > 0;

    return Array.from({ length: config.count }, (_, i) => {
      const icon = !hasSvg && config.icons ? config.icons[i % config.icons.length] : null;
      const SvgComponent = hasSvg ? config.svgIcons[i % config.svgIcons.length] : null;
      const isSnow = config.direction === 'snow';
      const size = isSnow
        ? Math.random() * 5 + 3
        : config.direction === 'gentleDown'
        ? Math.random() * 6 + 22
        : Math.random() * 10 + 24;

      return {
        id: `${activeSeason}-${i}`,
        icon,
        SvgComponent,
        isSnow,
        pxSize: size,
        style: {
          left: `${Math.random() * 94 + 3}%`,
          width: isSnow ? `${size}px` : 'auto',
          height: isSnow ? `${size}px` : 'auto',
          fontSize: isSnow || hasSvg ? undefined : `${size}px`,
          animationDelay: `${Math.random() * 7}s`,
          animationDuration: `${Math.random() * 6 + 7}s`,
          opacity: 0,
        },
      };
    });
  }, [activeSeason, config]);

  if (!activeSeason || !config) return null;

  const animationName =
    config.direction === 'up'
      ? 'festiveFloatUp'
      : config.direction === 'snow'
      ? 'festiveSnowFall'
      : config.direction === 'gentleDown'
      ? 'festiveGentleFall'
      : 'festiveFallDown';

  return (
    <div style={containerStyle}>
      {particles.map((item) => {
        const SvgComponent = item.SvgComponent;

        return (
          <div
            key={item.id}
            className={`festive-particle ${item.isSnow ? 'is-snow' : ''}`}
            style={{
              ...item.style,
              animationName,
              filter: SvgComponent ? undefined : `drop-shadow(0 0 8px ${config.glow})`,
            }}
          >
            {SvgComponent ? (
              <SvgComponent size={item.pxSize} glow={config.glow} />
            ) : (
              !item.isSnow && item.icon
            )}
          </div>
        );
      })}

      <style>{`
        .festive-particle {
          position: absolute;
          pointer-events: none;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }

        .festive-particle:not(.is-snow) {
          top: -40px;
        }

        .festive-particle.is-snow {
          top: -12px;
          background-color: #ffffff;
          border-radius: 50%;
          box-shadow: 0 0 8px rgba(255, 255, 255, 0.85);
          animation-timing-function: linear;
        }

        @keyframes festiveFallDown {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg);
            opacity: 0;
          }
          12%, 88% {
            opacity: 0.92;
          }
          50% {
            transform: translateY(52vh) translateX(-22px) rotate(160deg);
          }
          100% {
            transform: translateY(108vh) translateX(24px) rotate(340deg);
            opacity: 0;
          }
        }

        @keyframes festiveGentleFall {
          0% {
            transform: translateY(0) translateX(0) rotate(-6deg);
            opacity: 0;
          }
          12%, 88% {
            opacity: 0.82;
          }
          50% {
            transform: translateY(52vh) translateX(-18px) rotate(8deg);
          }
          100% {
            transform: translateY(108vh) translateX(18px) rotate(-6deg);
            opacity: 0;
          }
        }

        @keyframes festiveSnowFall {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg);
            opacity: 0;
          }
          10%, 90% {
            opacity: 0.85;
          }
          100% {
            transform: translateY(105vh) translateX(80px) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes festiveFloatUp {
          0% {
            transform: translateY(108vh) translateX(0) scale(0.9);
            opacity: 0;
          }
          15%, 85% {
            opacity: 0.95;
          }
          50% {
            transform: translateY(48vh) translateX(22px) scale(1);
          }
          100% {
            transform: translateY(-12vh) translateX(-18px) scale(0.85);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

const containerStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  pointerEvents: 'none',
  zIndex: 9999,
  overflow: 'hidden',
};

export default FestiveEffect;