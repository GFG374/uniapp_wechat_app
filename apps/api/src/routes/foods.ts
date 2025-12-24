import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { supabase } from "../supabase.js";
import { requireAuth } from "../lib/auth.js";

const querySchema = z.object({
  category: z.string().optional()
});

const createSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  region: z.string().optional(),
  brand: z.string().optional(),
  image: z.string().optional()
});

const updateSchema = createSchema.partial();

const normalizeImagePayload = (image?: string) => {
  if (!image) return {};
  if (/^https?:\/\//i.test(image)) {
    return { image_url: image, image_path: null, image_updated_at: new Date().toISOString() };
  }
  return { image_path: image, image_updated_at: new Date().toISOString() };
};

const formatFood = (item: any) => ({
  ...item,
  image: item?.image_url || item?.image_path || item?.image || ""
});

const foodsRoutes: FastifyPluginAsync = async (fastify) => {
  // 获取菜品列表
  fastify.get("/v1/foods", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = querySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid query" });
    }
    const { category } = parsed.data;
    const openid = request.user!.openid;

    try {
      let query = supabase
        .from("food_items")
        .select("*")
        .eq("openid", openid)
        .order("created_at", { ascending: false });

      if (category) {
        query = query.eq("category", category);
      }

      const { data, error } = await query;
      if (error) {
        request.log.error({ error }, "list foods error");
        return reply.status(500).send({ ok: false, message: error.message || "database error" });
      }
      const formatted = (data || []).map(formatFood);
      return { ok: true, data: formatted };
    } catch (err: any) {
      request.log.error({ err }, "food_items table not ready");
      return reply.status(500).send({ ok: false, message: err?.message || "food_items table not ready" });
    }
  });

  // 创建菜品
  fastify.post("/v1/foods", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = createSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid body" });
    }
    const openid = request.user!.openid;
    const { image, ...rest } = parsed.data;
    const imagePayload = normalizeImagePayload(image);

    try {
      const { data, error } = await supabase
        .from("food_items")
        .insert({ ...rest, ...imagePayload, openid })
        .select()
        .single();

      if (error) {
        request.log.error({ error }, "insert food error");
        return reply.status(500).send({ ok: false, message: "database error" });
      }

      // Best-effort: store options for region/brand
      try {
        if (payload.region) {
          await supabase
            .from("user_options")
            .upsert({ kind: "region", value: payload.region, openid }, { onConflict: "openid,kind,value" });
        }
        if (payload.category === "milk_tea" && payload.brand) {
          await supabase
            .from("user_options")
            .upsert({ kind: "milk_tea_brand", value: payload.brand, openid }, { onConflict: "openid,kind,value" });
        }
      } catch (optionErr) {
        request.log.warn({ optionErr }, "failed to sync options");
      }

      return { ok: true, data: formatFood(data) };
    } catch (err) {
      request.log.error({ err }, "food_items table not ready");
      return reply.status(500).send({ ok: false, message: "food_items table not ready" });
    }
  });

  // 更新菜品
  fastify.patch("/v1/foods/:id", { preHandler: requireAuth }, async (request, reply) => {
    const bodyParsed = updateSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid body" });
    }
    const id = (request.params as any).id;
    if (!id) {
      return reply.status(400).send({ ok: false, message: "id required" });
    }
    const openid = request.user!.openid;

    try {
      const { image, ...rest } = bodyParsed.data;
      const imagePayload = normalizeImagePayload(image);

      const { data, error } = await supabase
        .from("food_items")
        .update({ ...rest, ...imagePayload })
        .eq("id", id)
        .eq("openid", openid)
        .select()
        .single();

      if (error) {
        request.log.error({ error }, "update food error");
        return reply.status(500).send({ ok: false, message: "database error" });
      }
      return { ok: true, data: formatFood(data) };
    } catch (err) {
      request.log.error({ err }, "food_items table not ready");
      return reply.status(500).send({ ok: false, message: "food_items table not ready" });
    }
  });

  // 删除菜品
  fastify.delete("/v1/foods/:id", { preHandler: requireAuth }, async (request, reply) => {
    const id = (request.params as any).id;
    if (!id) {
      return reply.status(400).send({ ok: false, message: "id required" });
    }
    const openid = request.user!.openid;

    try {
      const { error } = await supabase
        .from("food_items")
        .delete()
        .eq("id", id)
        .eq("openid", openid);

      if (error) {
        request.log.error({ error }, "delete food error");
        return reply.status(500).send({ ok: false, message: "database error" });
      }
      return { ok: true };
    } catch (err) {
      request.log.error({ err }, "food_items table not ready");
      return reply.status(500).send({ ok: false, message: "food_items table not ready" });
    }
  });
};

export default foodsRoutes;
