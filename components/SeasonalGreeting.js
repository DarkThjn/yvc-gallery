"use client";

import { useEffect, useState } from "react";
import {
  CHRISTMAS,
  TET,
  getActiveSeason,
  getTetInfo,
  getVietnamDateParts,
} from "@/lib/season";

// Thiệp chúc theo mùa trên hero trang chủ.
export default function SeasonalGreeting() {
  const [state, setState] = useState(null);

  useEffect(() => {
    const season = getActiveSeason();
    if (season === CHRISTMAS) setState({ season, today: getVietnamDateParts() });
    if (season === TET) setState({ season, tet: getTetInfo() });
  }, []);

  if (!state) return null;
  if (state.season === CHRISTMAS) return <ChristmasGreeting today={state.today} />;
  if (state.season === TET && state.tet) return <TetGreeting tet={state.tet} />;
  return null;
}

/* ---------- Giáng sinh ---------- */

function ChristmasGreeting({ today }) {
  return (
    <div className="xmas-greeting">
      <ChristmasTree />
      <p className="xmas-greeting-kicker">Mùa Giáng sinh {today.year}</p>
      <p className="xmas-greeting-title">
        Giáng sinh an lành từ{" "}
        <span className="italic whitespace-nowrap">gia đình YVC</span>
      </p>
      <p className="xmas-greeting-note">{christmasLabel(today)}</p>
    </div>
  );
}

function christmasLabel({ year, month, day }) {
  if (month !== 12) return "Chúc mọi người một mùa lễ hội ấm áp và trọn vẹn.";
  if (day < 24) return `Còn ${24 - day} ngày nữa là tới đêm Noel ✨`;
  if (day === 24) return "Đêm nay là đêm Noel, chúc mọi người một tối thật ấm áp ✨";
  if (day === 25) return "Merry Christmas! Chúc mọi người Giáng sinh an lành 🎄";
  return `Năm mới đang tới gần, cùng YVC đón chào ${year + 1}! 🎉`;
}

function ChristmasTree() {
  return (
    <svg
      className="xmas-greeting-tree"
      viewBox="0 0 64 72"
      width="56"
      height="63"
      aria-hidden="true"
    >
      <path
        d="M32 6 35 13.2 42.6 13.4 36.6 18 38.8 25.4 32 21 25.2 25.4 27.4 18 21.4 13.4 29 13.2Z"
        fill="#D6A841"
        className="xmas-tree-star"
      />
      <path d="M32 20 46 36H18Z" fill="#2F6B55" />
      <path d="M32 28 51 49H13Z" fill="#285E4B" />
      <path d="M32 38 56 62H8Z" fill="#214F40" />
      <rect x="28" y="62" width="8" height="8" rx="1.5" fill="#8A5A44" />
      <circle cx="26" cy="34" r="2.2" fill="#C8354B" className="xmas-tree-ball" />
      <circle cx="38" cy="44" r="2.2" fill="#F2B6C7" className="xmas-tree-ball" />
      <circle cx="24" cy="51" r="2.2" fill="#D6A841" className="xmas-tree-ball" />
      <circle cx="41" cy="56" r="2.2" fill="#C8354B" className="xmas-tree-ball" />
      <circle cx="31" cy="47" r="2" fill="#FFF4D6" className="xmas-tree-ball" />
    </svg>
  );
}

/* ---------- Tết Nguyên Đán ---------- */

function TetGreeting({ tet }) {
  return (
    <div className="tet-greeting">
      <span className="tet-greeting-corner tet-greeting-corner--tl" aria-hidden="true" />
      <span className="tet-greeting-corner tet-greeting-corner--tr" aria-hidden="true" />
      <span className="tet-greeting-corner tet-greeting-corner--bl" aria-hidden="true" />
      <span className="tet-greeting-corner tet-greeting-corner--br" aria-hidden="true" />
      <BlossomBranch />
      <p className="tet-greeting-kicker">
        Xuân {tet.yearName} · {tet.tetYear}
      </p>
      <p className="tet-greeting-title">Chúc Mừng Năm Mới</p>
      <p className="tet-greeting-wish">
        An khang thịnh vượng · <span className="whitespace-nowrap">Vạn sự như ý</span>
      </p>
      <p className="tet-greeting-note">{tetLabel(tet)}</p>
    </div>
  );
}

function tetLabel({ daysUntil }) {
  if (daysUntil > 1) return `Còn ${daysUntil} ngày nữa là Tết Nguyên Đán 🧧`;
  if (daysUntil === 1) return "Đêm nay là Giao thừa, chúc mọi người năm mới trọn vẹn 🎆";
  if (daysUntil > -10) return `Mùng ${1 - daysUntil} Tết · YVC chúc mọi người năm mới rực rỡ 🌸`;
  return "Chúc YVC một năm mới thật nhiều niềm vui và khoảnh khắc đẹp 🌸";
}

// Cành mai vàng xen đào hồng
function BlossomBranch() {
  const flowers = [
    { x: 22, y: 30, c: "mai" },
    { x: 46, y: 18, c: "dao" },
    { x: 74, y: 24, c: "mai" },
    { x: 100, y: 14, c: "dao" },
    { x: 124, y: 26, c: "mai" },
  ];
  return (
    <svg
      className="tet-greeting-branch"
      viewBox="0 0 148 44"
      width="148"
      height="44"
      aria-hidden="true"
    >
      <path
        d="M4 38 C30 34 40 26 60 26 S96 18 118 20 140 14 146 8"
        fill="none"
        stroke="#3B1A0C"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M36 30 C40 24 44 20 46 18" fill="none" stroke="#3B1A0C" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M92 20 C96 18 98 16 100 14" fill="none" stroke="#3B1A0C" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="60" cy="31" rx="4" ry="1.8" fill="#6B8E3A" transform="rotate(20 60 31)" />
      <ellipse cx="112" cy="25" rx="4" ry="1.8" fill="#6B8E3A" transform="rotate(-15 112 25)" />
      {flowers.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y})`} className="tet-branch-flower">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-4.6"
              rx="3.3"
              ry="4.4"
              transform={`rotate(${deg})`}
              fill={f.c === "mai" ? "#F8C537" : "#F48FB1"}
              stroke={f.c === "mai" ? "#D99A0B" : "#D9668C"}
              strokeWidth="0.6"
            />
          ))}
          <circle r="2" fill={f.c === "mai" ? "#D9480F" : "#AD1457"} />
        </g>
      ))}
    </svg>
  );
}
