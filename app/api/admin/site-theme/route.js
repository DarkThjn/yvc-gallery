import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { THEME_MODES, effectiveThemeMode, resolveSeason } from "@/lib/season";
import { SITE_THEME_TAG, readThemeMode } from "@/lib/siteSettings";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const mode = await readThemeMode();
  return NextResponse.json({
    mode,
    activeSeason: resolveSeason(effectiveThemeMode(mode)),
  });
}

export async function PUT(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const mode = body?.mode;
  if (!THEME_MODES.includes(mode)) {
    return NextResponse.json({ error: "Chế độ không hợp lệ" }, { status: 400 });
  }

  try {
    await prisma.siteSettings.upsert({
      where: { id: "singleton" },
      update: { themeMode: mode },
      create: { id: "singleton", themeMode: mode },
    });
  } catch (error) {
    console.error("[site-theme] Lưu thất bại:", error?.message);
    return NextResponse.json(
      {
        error:
          "Không lưu được. Có thể bảng SiteSettings chưa được tạo trong database (chạy npx prisma db push).",
      },
      { status: 500 },
    );
  }

  // Xoá cache để mọi trang nhận giao diện mới ngay.
  revalidateTag(SITE_THEME_TAG);
  revalidatePath("/", "layout");

  return NextResponse.json({
    mode,
    activeSeason: resolveSeason(effectiveThemeMode(mode)),
  });
}
