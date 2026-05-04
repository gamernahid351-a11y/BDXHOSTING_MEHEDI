import { Router } from "express";
import { db } from "@workspace/db";
import { botsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateBotBody,
  UpdateBotBody,
  GetBotParams,
  UpdateBotParams,
  DeleteBotParams,
  StartBotParams,
  StopBotParams,
  ListBotsQueryParams,
} from "@workspace/api-zod";
import { getNextRestartTime, getIntervalHours } from "../lib/scheduler";

const router = Router();

router.get("/bots/restart-schedule", (_req, res) => {
  res.json({
    nextRestart: getNextRestartTime().toISOString(),
    intervalHours: getIntervalHours(),
  });
});

router.get("/bots/stats/summary", async (req, res) => {
  const bots = await db.select().from(botsTable);
  res.json({
    total: bots.length,
    running: bots.filter((b) => b.status === "running").length,
    stopped: bots.filter((b) => b.status === "stopped").length,
    error: bots.filter((b) => b.status === "error").length,
  });
});

router.get("/bots", async (req, res) => {
  const query = ListBotsQueryParams.parse(req.query);
  const conditions = [];
  if (query.userId !== undefined) conditions.push(eq(botsTable.userId, query.userId));
  if (query.status !== undefined) conditions.push(eq(botsTable.status, query.status));

  const bots = await db
    .select({
      id: botsTable.id,
      userId: botsTable.userId,
      userName: usersTable.username,
      name: botsTable.name,
      botToken: botsTable.botToken,
      contactDm: botsTable.contactDm,
      status: botsTable.status,
      uptime: botsTable.uptime,
      createdAt: botsTable.createdAt,
      updatedAt: botsTable.updatedAt,
    })
    .from(botsTable)
    .leftJoin(usersTable, eq(botsTable.userId, usersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(botsTable.createdAt);

  res.json(bots);
});

router.post("/bots", async (req, res) => {
  const body = CreateBotBody.parse(req.body);
  const [bot] = await db
    .insert(botsTable)
    .values({
      ...body,
      status: "stopped",
    })
    .returning();
  res.status(201).json(bot);
});

router.get("/bots/:id", async (req, res) => {
  const { id } = GetBotParams.parse(req.params);
  const [bot] = await db
    .select({
      id: botsTable.id,
      userId: botsTable.userId,
      userName: usersTable.username,
      name: botsTable.name,
      botToken: botsTable.botToken,
      contactDm: botsTable.contactDm,
      status: botsTable.status,
      uptime: botsTable.uptime,
      createdAt: botsTable.createdAt,
      updatedAt: botsTable.updatedAt,
    })
    .from(botsTable)
    .leftJoin(usersTable, eq(botsTable.userId, usersTable.id))
    .where(eq(botsTable.id, id));
  if (!bot) return res.status(404).json({ error: "Bot not found" });
  res.json(bot);
});

router.put("/bots/:id", async (req, res) => {
  const { id } = UpdateBotParams.parse(req.params);
  const body = UpdateBotBody.parse(req.body);
  const [bot] = await db
    .update(botsTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(botsTable.id, id))
    .returning();
  if (!bot) return res.status(404).json({ error: "Bot not found" });
  res.json(bot);
});

router.delete("/bots/:id", async (req, res) => {
  const { id } = DeleteBotParams.parse(req.params);
  await db.delete(botsTable).where(eq(botsTable.id, id));
  res.json({ success: true, message: "Bot deleted" });
});

router.post("/bots/:id/start", async (req, res) => {
  const { id } = StartBotParams.parse(req.params);
  const [bot] = await db
    .update(botsTable)
    .set({ status: "running", uptime: "0m", updatedAt: new Date() })
    .where(eq(botsTable.id, id))
    .returning();
  if (!bot) return res.status(404).json({ error: "Bot not found" });
  res.json(bot);
});

router.post("/bots/:id/stop", async (req, res) => {
  const { id } = StopBotParams.parse(req.params);
  const [bot] = await db
    .update(botsTable)
    .set({ status: "stopped", uptime: null, updatedAt: new Date() })
    .where(eq(botsTable.id, id))
    .returning();
  if (!bot) return res.status(404).json({ error: "Bot not found" });
  res.json(bot);
});

export default router;
