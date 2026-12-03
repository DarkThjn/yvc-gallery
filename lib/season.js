// Giao diện theo mùa. Chạy được cả server lẫn trình duyệt.
//
// Mùa Giáng sinh tự bật trong cả tháng 12 theo giờ Việt Nam.
// Ghi đè khi cần:
//   - Biến môi trường NEXT_PUBLIC_SEASON="christmas" (luôn bật) hoặc "off" (luôn tắt).
//   - Thêm ?season=christmas hoặc ?season=off vào URL để xem trước trong một phiên.

export const SEASON_ATTRIBUTE = "data-season";
export const CHRISTMAS = "christmas";

const forcedSeason = process.env.NEXT_PUBLIC_SEASON || "";

// Script chạy trước khi trang hiển thị để gắn data-season lên <html>,
// tránh nháy giao diện khi chuyển mùa. Trang được cache nên phải quyết định ở trình duyệt.
export const seasonBootScript = `(function(){try{
var forced=${JSON.stringify(forcedSeason)};
var q=new URLSearchParams(location.search).get("season");
if(q){sessionStorage.setItem("yvc-season",q);}else{q=sessionStorage.getItem("yvc-season");}
var month=Number(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Ho_Chi_Minh",month:"numeric"}).format(new Date()));
var on=forced==="off"?false:forced==="${CHRISTMAS}"?true:q==="off"?false:q==="${CHRISTMAS}"?true:month===12;
if(on){document.documentElement.setAttribute("${SEASON_ATTRIBUTE}","${CHRISTMAS}");}
}catch(e){}})();`;

export function isChristmasActive() {
  if (typeof document === "undefined") return false;
  return document.documentElement.getAttribute(SEASON_ATTRIBUTE) === CHRISTMAS;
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
