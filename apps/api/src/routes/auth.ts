import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { codeToOpenid } from "../wechat.js";
import { signToken } from "../lib/jwt.js";
import { requireAuth } from "../lib/auth.js";
import { supabase } from "../supabase.js";

const LoginSchema = z.object({
  code: z.string().min(1),
  nickname: z.string().trim().min(1).max(64).optional(),
  avatarUrl: z.string().url().optional(),
});

const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/v1/auth/wx-login", async (request, reply) => {
    const bodyResult = LoginSchema.safeParse(request.body);
    if (!bodyResult.success) {
      return reply.status(400).send({ ok: false, message: "Invalid request body", errors: bodyResult.error.format() });
    }

    const { code, nickname, avatarUrl } = bodyResult.data;

    try {
      const openid = await codeToOpenid(code);

      const userPayload: { openid: string; nickname?: string; avatar_url?: string } = { openid };
      if (nickname) {
        userPayload.nickname = nickname;
      }
      if (avatarUrl) {
        userPayload.avatar_url = avatarUrl;
      }

      // Upsert user
      const { error: upsertError } = await supabase
        .from("users")
        .upsert(userPayload, { onConflict: "openid" });

      if (upsertError) {
        request.log.error(upsertError, "Supabase upsert error");
        return reply.status(500).send({ ok: false, message: "Database error" });
      }

      const token = signToken({ openid });

      return { ok: true, openid, token, nickname: userPayload.nickname, avatarUrl: userPayload.avatar_url };
    } catch (err: any) {
      request.log.error(err, "Login failed");
      return reply.status(400).send({ ok: false, message: err.message || "Login failed" });
    }
  });

  fastify.get("/v1/auth/me", { preHandler: requireAuth }, async (request) => {
    const openid = request.user?.openid;
    if (!openid) {
      return { ok: false, message: "unauthorized" };
    }

    const { data, error } = await supabase
      .from("users")
      .select("openid, nickname, avatar_url")
      .eq("openid", openid)
      .maybeSingle();

    if (error) {
      request.log.error(error, "Supabase fetch user error");
      return { ok: false, message: "Database error" };
    }

    return {
      ok: true,
      openid,
      nickname: data?.nickname ?? null,
      avatarUrl: data?.avatar_url ?? null,
    };
  });
};

export default authRoutes;
