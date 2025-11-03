import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { router } from "./routes.js";

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(cors({ origin: corsOrigin, credentials: false }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req: Request, res: Response) => res.json({ ok: true }));

app.use("/api", router);

/** Basic error handler */
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  // eslint-disable-next-line no-console
  console.error("Backend Error:", err);
  // eslint-disable-next-line no-console
  console.error("Error Stack:", err?.stack);
  res.status(500).json({ 
    error: "Internal Server Error",
    message: err?.message || String(err),
    stack: process.env.NODE_ENV === "development" ? err?.stack : undefined
  });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`);
});
