// Giao diện theo mùa (Giáng sinh, Tết Nguyên Đán). Chạy được cả server lẫn trình duyệt.
//
// Thứ tự ưu tiên khi quyết định giao diện:
//   1. ?season=christmas|tet|off|auto trên URL: chỉ để xem trước, nhớ trong một phiên.
//   2. Chế độ admin chọn ở /admin (lưu trong bảng SiteSettings), nếu khác "auto".
//   3. Biến môi trường NEXT_PUBLIC_SEASON (christmas|tet|off), nếu admin để "auto".
//   4. Tự động theo lịch giờ Việt Nam:
//        - Tết: từ 21 ngày trước tới 15 ngày sau mùng 1 Tết.
//        - Giáng sinh: cả tháng 12.

export const SEASON_ATTRIBUTE = "data-season";
export const CHRISTMAS = "christmas";
export const TET = "tet";

export const THEME_MODES = ["auto", CHRISTMAS, TET, "off"];

export const THEME_MODE_LABELS = {
  auto: "Tự động",
  [CHRISTMAS]: "Giáng sinh",
  [TET]: "Tết Nguyên Đán",
  off: "Tắt",
};

// Ngày mùng 1 Tết (âm lịch Việt Nam). Cập nhật thêm khi hết bảng.
export const TET_DATES = [
  "2026-02-17",
  "2027-02-06",
  "2028-01-26",
  "2029-02-13",
  "2030-02-03",
  "2031-01-23",
  "2032-02-11",
  "2033-01-31",
  "2034-02-19",
  "2035-02-08",
];

export const TET_BEFORE_DAYS = 21;
export const TET_AFTER_DAYS = 15;

export function normalizeThemeMode(value) {
  return THEME_MODES.includes(value) ? value : "auto";
}

// Hàm tự chứa (không dùng biến bên ngoài) để có thể nhúng nguyên văn vào script khởi động.
function computeSeason(mode, tetDates, before, after, now) {
  if (mode === "off") return null;
  if (mode === "christmas" || mode === "tet") return mode;

  var parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  var v = {};
  for (var i = 0; i < parts.length; i += 1) v[parts[i].type] = Number(parts[i].value);
  var today = Date.UTC(v.year, v.month - 1, v.day);

  for (var j = 0; j < tetDates.length; j += 1) {
    var diff = (Date.parse(tetDates[j] + "T00:00:00Z") - today) / 86400000;
    if (diff <= before && diff >= -after) return "tet";
  }
  return v.month === 12 ? "christmas" : null;
}

export function resolveSeason(mode, now = new Date()) {
  return computeSeason(
    normalizeThemeMode(mode),
    TET_DATES,
    TET_BEFORE_DAYS,
    TET_AFTER_DAYS,
    now,
  );
}

// Chế độ hiệu lực sau khi gộp lựa chọn của admin và biến môi trường.
export function effectiveThemeMode(adminMode) {
  const mode = normalizeThemeMode(adminMode);
  if (mode !== "auto") return mode;
  return normalizeThemeMode(process.env.NEXT_PUBLIC_SEASON || "auto");
}

// Script chạy trước khi trang hiển thị để gắn data-season lên <html>, tránh nháy giao diện.
// Quyết định theo ngày nằm ở trình duyệt vì trang được cache.
export function seasonBootScript(adminMode) {
  const config = JSON.stringify({
    mode: effectiveThemeMode(adminMode),
    tet: TET_DATES,
    before: TET_BEFORE_DAYS,
    after: TET_AFTER_DAYS,
  });
  return `(function(){try{
var c=${config};
var q=new URLSearchParams(location.search).get("season");
if(q){if(q==="auto"){sessionStorage.removeItem("yvc-season");q=null;}else{sessionStorage.setItem("yvc-season",q);}}
else{q=sessionStorage.getItem("yvc-season");}
var mode=(q==="christmas"||q==="tet"||q==="off")?q:c.mode;
var s=(${computeSeason.toString()})(mode,c.tet,c.before,c.after,new Date());
if(s){document.documentElement.setAttribute("${SEASON_ATTRIBUTE}",s);}
}catch(e){}})();`;
}

export function getActiveSeason() {
  if (typeof document === "undefined") return null;
  return document.documentElement.getAttribute(SEASON_ATTRIBUTE);
}

export function getVietnamDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  return { year: values.year, month: values.month, day: values.day };
}

const CAN = ["Canh", "Tân", "Nhâm", "Quý", "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ"];
const CHI = ["Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi"];

export function canChiName(year) {
  return `${CAN[year % 10]} ${CHI[year % 12]}`;
}

// Tết gần nhất chưa qua quá TET_AFTER_DAYS ngày, kèm số ngày còn lại (âm = đã qua mùng 1).
export function getTetInfo(now = new Date()) {
  const { year, month, day } = getVietnamDateParts(now);
  const today = Date.UTC(year, month - 1, day);
  for (const dateKey of TET_DATES) {
    const daysUntil = Math.round(
      (Date.parse(`${dateKey}T00:00:00Z`) - today) / 86400000,
    );
    if (daysUntil >= -TET_AFTER_DAYS) {
      const tetYear = Number(dateKey.slice(0, 4));
      return { tetYear, daysUntil, yearName: canChiName(tetYear) };
    }
  }
  return null;
}
