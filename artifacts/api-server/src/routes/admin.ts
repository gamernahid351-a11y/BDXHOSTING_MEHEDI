import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, packagesTable, botsTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";

const router = Router();

router.get("/admin/stats", async (req, res) => {
  const [totalUsersRow] = await db.select({ count: count() }).from(usersTable);
  const [totalBotsRow] = await db.select({ count: count() }).from(botsTable);
  const [runningBotsRow] = await db
    .select({ count: count() })
    .from(botsTable)
    .where(eq(botsTable.status, "running"));
  const [totalPackagesRow] = await db.select({ count: count() }).from(packagesTable);
  const [activeSubsRow] = await db
    .select({ count: count() })
    .from(usersTable)
    .where(sql`${usersTable.packageId} IS NOT NULL`);

  const recentUsersRaw = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      email: usersTable.email,
      role: usersTable.role,
      packageId: usersTable.packageId,
      packageName: packagesTable.name,
      botSlots: packagesTable.botSlots,
      expiresAt: usersTable.expiresAt,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .leftJoin(packagesTable, eq(usersTable.packageId, packagesTable.id))
    .orderBy(sql`${usersTable.createdAt} DESC`)
    .limit(5);

  const packages = await db.select().from(packagesTable).where(eq(packagesTable.isActive, true));
  const monthlyRevenue = packages.reduce((sum, p) => {
    const subs = Number(activeSubsRow?.count ?? 0);
    return sum + (Number(p.priceMonthly) * (subs / Math.max(packages.length, 1)));
  }, 0);

  res.json({
    totalUsers: Number(totalUsersRow?.count ?? 0),
    totalBots: Number(totalBotsRow?.count ?? 0),
    runningBots: Number(runningBotsRow?.count ?? 0),
    totalPackages: Number(totalPackagesRow?.count ?? 0),
    activeSubscriptions: Number(activeSubsRow?.count ?? 0),
    monthlyRevenue: Math.round(monthlyRevenue),
    recentUsers: recentUsersRaw.map((u) => ({ ...u, usedSlots: 0 })),
  });
});

export default router;
