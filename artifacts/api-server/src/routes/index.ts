import { Router, type IRouter } from "express";
import healthRouter from "./health";
import packagesRouter from "./packages";
import botsRouter from "./bots";
import usersRouter from "./users";
import settingsRouter from "./settings";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(packagesRouter);
router.use(botsRouter);
router.use(usersRouter);
router.use(settingsRouter);
router.use(adminRouter);

export default router;
