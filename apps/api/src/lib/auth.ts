import { FastifyReply, FastifyRequest } from "fastify";
import { getOpenid } from "./openid.js";

declare module "fastify" {
  interface FastifyRequest {
    user?: { openid: string };
  }
}

/**
 * Fastify preHandler: enforce openid on every request.
 * - Verify Authorization Bearer token first
 * - In development, allow DEV_OPENID fallback
 * - On failure, respond 401 and stop the handler chain
 */
export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const openid = getOpenid(request, reply);
  if (!openid) return;
  request.user = { openid };
}
