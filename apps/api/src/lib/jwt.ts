import jwt from "jsonwebtoken";
import { env } from "../config.js";

export type JwtPayload = { openid: string };

/**
 * 创建签过名的 JWT，默认 7 天有效。
 */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });
}

/**
 * 校验 JWT 并取回 payload；无效或过期会抛错。
 */
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}
