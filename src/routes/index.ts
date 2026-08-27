import { Router, type IRouter } from "express";
import healthRouter from "./health";
import foodgoRouter from "./foodgo";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/foodgo", foodgoRouter);

export default router;
