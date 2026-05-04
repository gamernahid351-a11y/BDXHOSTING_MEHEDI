import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, packagesTable, botsTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";
import {
  CreateUserBody,
  UpdateUserBody,
  GetUserParams,
  UpdateUserParams,
  DeleteUserParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/users", async (req, res) => {
  const users = await db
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
    .orderBy(usersTable.createdAt);

  const usedSlotsMap = await db
    .select({ userId: botsTable.userId, usedSlots: count() })
    .from(botsTable)
    .where(eq(botsTable.status, "running"))
    .groupBy(botsTable.userId);

  const slotsMap = Object.fromEntries(usedSlotsMap.map((r) => [r.userId, Number(r.usedSlots)]));

  res.json(users.map((u) => ({ ...u, usedSlots: slotsMap[u.id] ?? 0 })));
});

router.post("/users", async (req, res) => {
  const body = CreateUserBody.parse(req.body);
  const [user] = await db.insert(usersTable).values(body).returning();
  res.status(201).json({ ...user, packageName: null, botSlots: null, usedSlots: 0 });
});

router.get("/users/:id", async (req, res) => {
  const { id } = GetUserParams.parse(req.params);
  const [user] = await db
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
    .where(eq(usersTable.id, id));
  if (!user) return res.status(404).json({ error: "User not found" });

  const [slotsRow] = await db
    .select({ usedSlots: count() })
    .from(botsTable)
    .where(sql`${botsTable.userId} = ${id} AND ${botsTable.status} = 'running'`);

  res.json({ ...user, usedSlots: Number(slotsRow?.usedSlots ?? 0) });
});

router.put("/users/:id", async (req, res) => {
  const { id } = UpdateUserParams.parse(req.params);
  const body = UpdateUserBody.parse(req.body);
  const [user] = await db
    .update(usersTable)
    .set(body)
    .where(eq(usersTable.id, id))
    .returning();
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ ...user, packageName: null, botSlots: null, usedSlots: 0 });
});

router.delete("/users/:id", async (req, res) => {
  const { id } = DeleteUserParams.parse(req.params);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ success: true, message: "User deleted" });
});

export default router;
