import { logger } from "@/src/lib/logger";
import { countAllEntities, getDatabaseSizeBytes } from "./repository";

export async function getDbStatsService() {
  const stats = await countAllEntities();

  // The size is a best-effort extra: a failure degrades to 0.
  let sizeBytes = 0;
  try {
    sizeBytes = await getDatabaseSizeBytes();
  } catch (e) {
    logger.error("Admin: Failed to get db size", e);
  }

  return { stats, usage: { database: { sizeBytes } } };
}
