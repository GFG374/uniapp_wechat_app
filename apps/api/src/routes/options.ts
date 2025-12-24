import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { supabase } from "../supabase.js";
import { requireAuth } from "../lib/auth.js";

const querySchema = z.object({
  kind: z.enum(["region", "milk_tea_brand"])
});

const createSchema = z.object({
  kind: z.enum(["region", "milk_tea_brand"]),
  value: z.string().min(1)
});

const optionsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/v1/options", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = querySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid query" });
    }
    const { kind } = parsed.data;
    const openid = request.user!.openid;

    // Collect options from dedicated table (if exists)
    let fromOptions: string[] = [];
    try {
      const { data, error } = await supabase
        .from("user_options")
        .select("value")
        .eq("kind", kind)
        .eq("openid", openid);
      if (!error && data) {
        fromOptions = data.map((row: any) => row.value).filter(Boolean);
      }
    } catch (err) {
      request.log.warn({ err }, "user_options table not ready, fallback to foods");
    }

    // Derive from food_items
    let fromFoods: string[] = [];
    try {
      const { data, error } = await supabase
        .from("food_items")
        .select("region, brand, category")
        .eq("openid", openid);
      if (!error && data) {
        if (kind === "region") {
          fromFoods = data.map((row: any) => row.region).filter(Boolean);
        } else {
          fromFoods = data
            .filter((row: any) => row.category === "milk_tea")
            .map((row: any) => row.brand)
            .filter(Boolean);
        }
      }
    } catch (err) {
      request.log.warn({ err }, "food_items table not ready when reading options");
    }

    const values = Array.from(new Set([...fromOptions, ...fromFoods])).filter(Boolean);
    return { ok: true, data: values };
  });

  fastify.post("/v1/options", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = createSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid body" });
    }
    const { kind, value } = parsed.data;
    const openid = request.user!.openid;

    try {
      const { data, error } = await supabase
        .from("user_options")
        .upsert(
          { kind, value, openid },
          { onConflict: "openid,kind,value" }
        )
        .select()
        .single();

      if (error) {
        request.log.error({ error }, "insert option error");
        return reply.status(500).send({ ok: false, message: "database error" });
      }

      return { ok: true, data };
    } catch (err) {
      request.log.error({ err }, "options upsert failed");
      return reply.status(500).send({ ok: false, message: "options table not ready" });
    }
  });
};

export default optionsRoutes;
