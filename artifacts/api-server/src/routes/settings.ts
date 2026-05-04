import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { UpdateSettingsBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

async function ensureSettings() {
  const [existing] = await db.select().from(settingsTable).limit(1);
  if (!existing) {
    const [created] = await db
      .insert(settingsTable)
      .values({ siteName: "NXT Hosting" })
      .returning();
    return created!;
  }
  return existing;
}

router.get("/settings", async (req, res) => {
  const settings = await ensureSettings();
  res.json(settings);
});

router.put("/settings", async (req, res) => {
  const body = UpdateSettingsBody.parse(req.body);
  const settings = await ensureSettings();
  const [updated] = await db
    .update(settingsTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(settingsTable.id, settings.id))
    .returning();
  res.json(updated ?? settings);
});

export default router;
