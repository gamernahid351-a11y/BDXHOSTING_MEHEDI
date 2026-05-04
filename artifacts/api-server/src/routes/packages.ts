import { Router } from "express";
import { db } from "@workspace/db";
import { packagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreatePackageBody,
  UpdatePackageBody,
  GetPackageParams,
  UpdatePackageParams,
  DeletePackageParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/packages", async (req, res) => {
  const packages = await db.select().from(packagesTable).orderBy(packagesTable.id);
  res.json(
    packages.map((p) => ({
      ...p,
      priceMonthly: Number(p.priceMonthly),
    }))
  );
});

router.post("/packages", async (req, res) => {
  const body = CreatePackageBody.parse(req.body);
  const [pkg] = await db
    .insert(packagesTable)
    .values({
      ...body,
      priceMonthly: String(body.priceMonthly),
      isActive: body.isActive ?? true,
    })
    .returning();
  res.status(201).json({ ...pkg, priceMonthly: Number(pkg!.priceMonthly) });
});

router.get("/packages/:id", async (req, res) => {
  const { id } = GetPackageParams.parse(req.params);
  const [pkg] = await db.select().from(packagesTable).where(eq(packagesTable.id, id));
  if (!pkg) return res.status(404).json({ error: "Package not found" });
  res.json({ ...pkg, priceMonthly: Number(pkg.priceMonthly) });
});

router.put("/packages/:id", async (req, res) => {
  const { id } = UpdatePackageParams.parse(req.params);
  const body = UpdatePackageBody.parse(req.body);
  const [pkg] = await db
    .update(packagesTable)
    .set({
      ...body,
      priceMonthly: body.priceMonthly !== undefined ? String(body.priceMonthly) : undefined,
    })
    .where(eq(packagesTable.id, id))
    .returning();
  if (!pkg) return res.status(404).json({ error: "Package not found" });
  res.json({ ...pkg, priceMonthly: Number(pkg.priceMonthly) });
});

router.delete("/packages/:id", async (req, res) => {
  const { id } = DeletePackageParams.parse(req.params);
  await db.delete(packagesTable).where(eq(packagesTable.id, id));
  res.json({ success: true, message: "Package deleted" });
});

export default router;
