// Chạy trong bước build (xem package.json) để bảo đảm bảng SiteSettings tồn tại.
// Chỉ tạo bảng nếu chưa có, không đụng tới bảng khác; câu lệnh khớp với DDL mà
// `prisma db push` sinh ra cho model SiteSettings nên không gây lệch schema.
// Lỗi kết nối DB không làm hỏng build: site tự rơi về chế độ giao diện "auto".
const { PrismaClient } = require("@prisma/client");

async function main() {
  if (!process.env.DATABASE_URL) {
    console.log("[ensure-site-settings] Bỏ qua: không có DATABASE_URL.");
    return;
  }

  const prisma = new PrismaClient();
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SiteSettings" (
        "id" TEXT NOT NULL DEFAULT 'singleton',
        "themeMode" TEXT NOT NULL DEFAULT 'auto',
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
      )
    `);
    console.log("[ensure-site-settings] Bảng SiteSettings đã sẵn sàng.");
  } catch (error) {
    console.warn("[ensure-site-settings] Không tạo được bảng:", error.message.split("\n").pop());
  } finally {
    await prisma.$disconnect();
  }
}

main();
