"use client";

import { useState } from "react";
import { THEME_MODE_LABELS } from "@/lib/season";

const OPTIONS = [
  { mode: "auto", icon: "🗓️", hint: "Theo lịch" },
  { mode: "christmas", icon: "🎄", hint: "Tuyết, dây đèn" },
  { mode: "tet", icon: "🧧", hint: "Lồng đèn, hoa mai đào" },
  { mode: "off", icon: "⏸️", hint: "Giao diện thường" },
];

const SEASON_LABEL = {
  christmas: "Giáng sinh 🎄",
  tet: "Tết Nguyên Đán 🧧",
};

export default function SeasonThemeSwitch({ initialMode, initialActiveSeason, envOverride }) {
  const [mode, setMode] = useState(initialMode);
  const [activeSeason, setActiveSeason] = useState(initialActiveSeason);
  const [saving, setSaving] = useState(null);
  const [message, setMessage] = useState(null);

  async function choose(next) {
    if (next === mode || saving) return;
    setSaving(next);
    setMessage(null);

    const res = await fetch("/api/admin/site-theme", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: next }),
    });
    const data = await res.json().catch(() => null);
    setSaving(null);

    if (!res.ok) {
      setMessage({ type: "error", text: data?.error || "Không lưu được, thử lại sau." });
      return;
    }

    setMode(data.mode);
    setActiveSeason(data.activeSeason);
    setMessage({ type: "ok", text: "Đã lưu. Trang web áp dụng giao diện mới ngay." });
  }

  return (
    <div className="frame p-6">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="plaque-label mb-2">Giao diện theo mùa</p>
          <p className="text-cream">
            Đang hiển thị:{" "}
            <span className="font-semibold text-gold">
              {SEASON_LABEL[activeSeason] || "Giao diện thường"}
            </span>
          </p>
        </div>
        <a
          href="/?season=auto"
          target="_blank"
          rel="noreferrer"
          className="text-sm text-gold underline"
        >
          Xem trang chủ →
        </a>
      </div>

      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        role="radiogroup"
        aria-label="Chọn giao diện theo mùa"
      >
        {OPTIONS.map((option) => {
          const selected = option.mode === mode;
          return (
            <button
              key={option.mode}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={Boolean(saving)}
              onClick={() => choose(option.mode)}
              className={`flex min-h-[4.5rem] flex-col items-start gap-1 rounded-frame border px-3 py-2.5 text-left transition ${
                selected
                  ? "border-gold bg-surfaceLight text-gold shadow-sm"
                  : "border-border text-cream hover:border-gold hover:text-gold"
              } ${saving === option.mode ? "opacity-60" : ""} disabled:cursor-wait`}
            >
              <span className="text-sm font-semibold">
                <span aria-hidden="true">{option.icon}</span>{" "}
                {THEME_MODE_LABELS[option.mode]}
              </span>
              <span className="text-xs text-muted">
                {saving === option.mode ? "Đang lưu..." : option.hint}
              </span>
            </button>
          );
        })}
      </div>

      {message && (
        <p
          className={`mt-3 text-sm ${message.type === "error" ? "text-rose" : "text-gold"}`}
          role="status"
        >
          {message.text}
        </p>
      )}

      <p className="mt-3 text-xs leading-5 text-muted">
        Tự động: Tết hiện từ 21 ngày trước tới 15 ngày sau mùng 1 Tết, Giáng sinh
        hiện cả tháng 12 (giờ Việt Nam). Chọn Giáng sinh, Tết hoặc Tắt để ghi đè lịch.
        {envOverride && mode === "auto" && (
          <> Lưu ý: biến môi trường NEXT_PUBLIC_SEASON={envOverride} đang ghi đè chế độ Tự động.</>
        )}
      </p>
    </div>
  );
}
