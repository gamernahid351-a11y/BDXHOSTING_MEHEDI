import { db } from "@workspace/db";
import { botsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const RESTART_INTERVAL_HOURS = 4;
const RESTART_INTERVAL_MS = RESTART_INTERVAL_HOURS * 60 * 60 * 1000;

let nextRestartTime: Date = new Date(Date.now() + RESTART_INTERVAL_MS);

export function getNextRestartTime(): Date {
  return nextRestartTime;
}

export function getIntervalHours(): number {
  return RESTART_INTERVAL_HOURS;
}

async function restartAllRunningBots() {
  const now = new Date();
  logger.info("Auto-restart: restarting all running bots");

  const updated = await db
    .update(botsTable)
    .set({
      uptime: "0m",
      lastRestartAt: now,
      updatedAt: now,
    })
    .where(eq(botsTable.status, "running"))
    .returning({ id: botsTable.id, name: botsTable.name });

  nextRestartTime = new Date(Date.now() + RESTART_INTERVAL_MS);
  logger.info(
    { restarted: updated.length, nextRestartTime },
    "Auto-restart: completed"
  );
}

export function startScheduler() {
  logger.info(
    { nextRestartTime, intervalHours: RESTART_INTERVAL_HOURS },
    "Scheduler started — bots will auto-restart every 4 hours"
  );

  setInterval(async () => {
    try {
      await restartAllRunningBots();
    } catch (err) {
      logger.error({ err }, "Scheduler: failed to restart bots");
    }
  }, RESTART_INTERVAL_MS);
}
