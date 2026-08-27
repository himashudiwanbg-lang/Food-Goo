import { Router, type IRouter } from "express";

const router: IRouter = Router();

type HealthCheckResponse = {
  status: string;
};

router.get("/healthz", (_req, res) => {
  const data: HealthCheckResponse = { status: "ok" };
  res.json(data);
});

export default router;
