import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { normalizeThemeMode } from "./season";

export const SITE_THEME_TAG = "site-theme";

// Đọc chế độ giao diện admin đã chọn. Được cache để trang tĩnh không phải truy vấn DB
// mỗi lượt xem; admin lưu thì cache bị xoá ngay (xem /api/admin/site-theme).
// Lỗi DB (ví dụ bảng chưa được tạo) thì quay về "auto" để site vẫn chạy.
export const getCachedThemeMode = unstable_cache(
  async () => readThemeMode(),
  ["site-theme-mode"],
  { tags: [SITE_THEME_TAG], revalidate: 600 },
);

export async function readThemeMode() {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
      select: { themeMode: true },
    });
    return normalizeThemeMode(settings?.themeMode);
  } catch (error) {
    console.error("[siteSettings] Không đọc được themeMode:", error?.message);
    return "auto";
  }
}
