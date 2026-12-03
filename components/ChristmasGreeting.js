"use client";

import { useEffect, useState } from "react";
import { getVietnamDateParts, isChristmasActive } from "@/lib/season";

// Thiệp chúc Giáng sinh trên hero trang chủ, có đếm ngược tới Noel.
export default function ChristmasGreeting() {
  const [today, setToday] = useState(null);

  useEffect(() => {
    if (isChristmasActive()) setToday(getVietnamDateParts());
  }, []);

  if (!today) return null;

  return (
    <div className="xmas-greeting">
      <ChristmasTree />
      <p className="xmas-greeting-kicker">Mùa Giáng sinh {today.year}</p>
      <p className="xmas-greeting-title">
        Giáng sinh an lành từ <span className="italic whitespace-nowrap">gia đình YVC</span>
      </p>
      <p className="xmas-greeting-note">{countdownLabel(today)}</p>
    </div>
  );
}

function countdownLabel({ year, month, day }) {
  if (month !== 12) return "Chúc mọi người một mùa lễ hội ấm áp và trọn vẹn.";
  if (day < 24) {
    const daysLeft = 24 - day;
    return `Còn ${daysLeft} ngày nữa là tới đêm Noel ✨`;
  }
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
