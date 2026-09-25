"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";
const POPUP_KEY = "yvc-birthday-popup-09-25";

function isSeptember25InVietnam() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: VIETNAM_TIME_ZONE,
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.month === "9" && values.day === "25";
}

export default function BirthdayPopup({ members = [] }) {
  const [open, setOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!isSeptember25InVietnam() || members.length === 0) return;

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(POPUP_KEY) === "shown";
      if (!alreadyShown) window.sessionStorage.setItem(POPUP_KEY, "shown");
    } catch {
      // Private browsing can block storage; the popup should still work.
    }

    if (alreadyShown) return;

    setOpen(true);
    const audio = audioRef.current;
    const playPromise = audio?.play();
    if (playPromise) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setNeedsInteraction(true));
    }

    return () => {
      audio?.pause();
      if (audio) audio.currentTime = 0;
    };
  }, [members.length]);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") closePopup();
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function closePopup() {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    setIsPlaying(false);
    setOpen(false);
  }

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
      setNeedsInteraction(false);
    } catch {
      setNeedsInteraction(true);
    }
  }

  if (!open) return null;

  const featuredMember = members[0];
  const otherNames = members.slice(1).map((member) => member.fullName).join(" · ");

  return (
    <div
      className="birthday-popup-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <div
        className="birthday-popup-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="birthday-popup-title"
      >
        <div className="birthday-popup-confetti birthday-popup-confetti--one" aria-hidden="true" />
        <div className="birthday-popup-confetti birthday-popup-confetti--two" aria-hidden="true" />
        <div className="birthday-popup-confetti birthday-popup-confetti--three" aria-hidden="true" />
        <div className="birthday-popup-confetti birthday-popup-confetti--four" aria-hidden="true" />
        <button
          type="button"
          className="birthday-popup-close"
          onClick={closePopup}
          aria-label="Đóng lời chúc sinh nhật"
        >
          ×
        </button>

        <div className="birthday-popup-content">
          <p className="birthday-popup-kicker">25.09 · YVC BIRTHDAY EDITION</p>
          <p className="birthday-popup-cake" aria-hidden="true">🎂</p>
          <h2 id="birthday-popup-title" className="birthday-popup-title">
            Chúc mừng sinh nhật!
          </h2>
          <p className="birthday-popup-subtitle">
            Một ngày thật đặc biệt dành cho thành viên đặc biệt của YVC.
          </p>

          <div className="birthday-popup-portrait-wrap">
            <div className="birthday-popup-portrait">
              {featuredMember.photoUrl ? (
                <Image
                  src={featuredMember.photoUrl}
                  alt={featuredMember.fullName}
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              ) : (
                <span>{featuredMember.fullName?.trim()?.[0]?.toUpperCase() || "Y"}</span>
              )}
            </div>
          </div>

          <p className="birthday-popup-name">{featuredMember.fullName}</p>
          {featuredMember.role && <p className="birthday-popup-role">{featuredMember.role}</p>}
          {otherNames && <p className="birthday-popup-others">Cùng đón sinh nhật: {otherNames}</p>}

          <p className="birthday-popup-message">
            Cả nhà thương em.
          </p>

          <button type="button" className="birthday-popup-music" onClick={toggleMusic}>
            <span aria-hidden="true">{isPlaying ? "Ⅱ" : "♪"}</span>
            {isPlaying ? "Đang phát nhạc" : "Bật nhạc chúc mừng"}
          </button>
          {needsInteraction && (
            <p className="birthday-popup-hint">Chạm nút để bắt đầu phát nhạc nhé.</p>
          )}
        </div>
      </div>
      <audio
        ref={audioRef}
        src="/birthday-yvc.mp3"
        preload="auto"
        loop
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
    </div>
  );
}
