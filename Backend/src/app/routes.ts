import { Router } from "express";
import { getDatabaseStatus } from "../config/db";
import { getMetricsSnapshot } from "../services/metrics.service";
import { getRequestId } from "../shared/utils/request";

export function createBaseRouter(): Router {
  const router = Router();

  router.get("/health", (req, res) => {
    res.status(200).json({
      status: "ok",
      requestId: getRequestId(req),
      uptime: process.uptime()
    });
  });

  router.get("/ready", (req, res) => {
    const database = getDatabaseStatus();
    const isReady = database.isReady;

    res.status(isReady ? 200 : 503).json({
      status: isReady ? "ready" : "not_ready",
      requestId: getRequestId(req),
      checks: {
        database
      }
    });
  });

  router.get("/metrics", (_req, res) => {
    res.status(200).json(getMetricsSnapshot());
  });

  return router;
}
