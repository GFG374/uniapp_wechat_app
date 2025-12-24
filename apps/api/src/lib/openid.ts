import { FastifyReply, FastifyRequest } from "fastify";
import { env } from "../config.js";
import { verifyToken } from "./jwt.js";

/**
 * Resolve the requester openid with strict priority:
 * 1) If Authorization: Bearer <token> exists, verify JWT and return openid
 * 2) If no token and NODE_ENV=development and DEV_OPENID is set, use DEV_OPENID
 * 3) Otherwise respond 401 immediately
 *
 * Returns undefined when a 401 response was sent; caller should stop executing.
 */
export function getOpenid(req: FastifyRequest, reply: FastifyReply): string | undefined {
  const authHeader = (req.headers.authorization || "").trim();

  // 1) Bearer token path
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const { openid } = verifyToken(token);
        return openid;
      } catch (err) {
        reply.status(401).send({ ok: false, message: "unauthorized" });
        return;
      }
    }
  }

  // 2) Development fallback
  if (env.NODE_ENV === "development" && env.DEV_OPENID) {
    return env.DEV_OPENID;
  }

  // 3) Block everything else
  reply.status(401).send({ ok: false, message: "unauthorized" });
  return;
}
