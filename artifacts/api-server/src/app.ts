import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import cookieParser from "cookie-parser";
import router from "./routes";
import { logger } from "./lib/logger";

if (!process.env.SESSION_SECRET) {
  logger.warn("SESSION_SECRET env var is not set — cookies will be insecure");
}
if (!process.env.DATABASE_URL) {
  logger.error("DATABASE_URL is not set — DB connections will fail");
}

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }),
);

// ── CORS: allow credentials from replit domains ─────────────────────────
const originAllowed = (origin: string | undefined): boolean => {
  if (!origin) return true; // same-origin / curl
  return /\.(replit\.app|replit\.dev|localhost)(:\d+)?$/.test(origin);
};

app.use(
  cors({
    origin: (origin, cb) => {
      cb(originAllowed(origin) ? null : new Error("CORS: origin not allowed"), originAllowed(origin));
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Signed-cookie auth (no session table needed) ────────────────────────
// Uses cookie-parser with a secret — the userId is stored in a signed
// httpOnly cookie, verified on every request via the HMAC signature.
const cookieSecret = process.env.SESSION_SECRET ?? "halla-dev-secret-change-in-prod";
app.use(cookieParser(cookieSecret));

app.use("/api", router);

export default app;
