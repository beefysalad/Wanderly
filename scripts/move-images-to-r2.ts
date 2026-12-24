import "dotenv/config";
import { moveImages } from "@/src/app/api/upload/image/moveService";
import prisma from "@/src/lib/prisma";

// Copies the images still on Cloudinary to R2. Only reports unless it gets --apply:
//   npx tsx scripts/move-images-to-r2.ts [--apply]
const apply = process.argv.includes("--apply");

async function main() {
  console.log(`Database: ${new URL(process.env.DATABASE_URL ?? "").host}`);
  console.log(`Firebase: ${process.env.FIREBASE_PROJECT_ID}`);
  console.log(`Bucket:   ${process.env.R2_BUCKET} (${process.env.NEXT_PUBLIC_IMAGE_BASE_URL})`);

  const { found, moved, failed } = await moveImages({ apply });
  console.log(`On Cloudinary: ${found}`);
  console.log(apply ? `Moved: ${moved}, failed: ${failed}` : "Nothing was changed. Add --apply to move them.");
  if (failed > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
