import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { supabase } from "../supabase.js";
import { requireAuth } from "../lib/auth.js";

const drawSchema = z.object({
  categories: z.array(z.string()).optional(),
  region: z.string().optional(),
  brand: z.string().optional()
});

const addHistorySchema = z.object({
  food_id: z.string().or(z.number()),
  mood: z.string().optional()
});

const blindboxRoutes: FastifyPluginAsync = async (fastify) => {
  // 抽取盲盒
  fastify.post("/v1/blindbox/draw", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = drawSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid body" });
    }
    const { categories = [], region, brand } = parsed.data;
    const openid = request.user!.openid;

    try {
      let query = supabase
        .from("food_items")
        .select("*")
        .eq("openid", openid);

      if (categories.length > 0) {
        query = query.in("category", categories);
      }

      const { data, error } = await query;
      if (error) {
        request.log.error({ error }, "fetch foods for blindbox failed");
        return reply.status(500).send({ ok: false, message: error.message || "database error" });
      }

      let pool = data || [];
      if (region) {
        pool = pool.filter((item: any) => item.region === region);
      }
      if (brand) {
        pool = pool.filter((item: any) => {
          if (item.category === "milk_tea") {
            return item.brand === brand;
          }
          return true;
        });
      }

      if (!pool.length) {
        return reply.status(400).send({ ok: false, message: "没有可抽取的选项，请先添加菜品" });
      }

      const picked = pool[Math.floor(Math.random() * pool.length)];

      return { ok: true, data: picked };
    } catch (err: any) {
      request.log.error({ err }, "blindbox draw failed");
      return reply.status(500).send({ ok: false, message: err?.message || "blindbox not ready" });
    }
  });

  // 获取历史记录
  fastify.get("/v1/blindbox/history", { preHandler: requireAuth }, async (request, reply) => {
    const openid = request.user!.openid;
    try {
      const { data, error } = await supabase
        .from("blindbox_history")
        .select("*")
        .eq("openid", openid)
        .order("created_at", { ascending: false });

      if (error) {
        request.log.error({ error }, "fetch blindbox history error");
        return reply.status(500).send({ ok: false, message: error.message || "database error" });
      }

      // 转换为前端期望的格式（支持 name 或 result 字段）
      const formattedData = (data || []).map((item: any) => ({
        id: item.id,
        title: item.item_name || item.result || '',
        category: item.category || '',
        region: item.region || '',
        brand: item.brand || '',
        date: item.created_at ? item.created_at.split('T')[0] : '',
        food_id: item.item_id || item.food_id
      }));

      return { ok: true, data: formattedData };
    } catch (err: any) {
      request.log.error({ err }, "blindbox history failed");
      return reply.status(500).send({ ok: false, message: err?.message || "blindbox history not ready" });
    }
  });

  // 添加历史记录
  fastify.post("/v1/blindbox/history", { preHandler: requireAuth }, async (request, reply) => {
    const parsed = addHistorySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, message: "invalid body", errors: parsed.error.errors });
    }
    const { food_id } = parsed.data;
    const openid = request.user!.openid;

    try {
      // 先获取菜品信息
      const { data: food, error: foodError } = await supabase
        .from("food_items")
        .select("id, name, category, region, brand")
        .eq("id", food_id)
        .eq("openid", openid)
        .single();

      if (foodError || !food) {
        request.log.error({ foodError, food_id, openid }, "fetch food for history failed");
        return reply.status(400).send({ ok: false, message: "菜品不存在", debug: { food_id, openid, error: foodError?.message } });
      }

      // 写入历史记录
      // blindbox_history 表可能字段名是 name 或 result，需要尝试
      const insertData: Record<string, any> = {
        openid,
        result: food.name,
        item_id: food.id,
        item_name: food.name,
        category: food.category
      };

      // 可选字段
      if (food.region) insertData.region = food.region;
      if (food.brand) insertData.brand = food.brand;

      const { data, error } = await supabase
        .from("blindbox_history")
        .insert(insertData)
        .select()
        .single();

      if (error) {
        request.log.error({ error, insertData }, "insert blindbox history error");
        return reply.status(500).send({ ok: false, message: "database error", debug: error.message });
      }

      return { ok: true, data };
    } catch (err: any) {
      request.log.error({ err }, "add blindbox history failed");
      return reply.status(500).send({ ok: false, message: err?.message || "add history failed" });
    }
  });

  // 删除历史记录
  fastify.delete("/v1/blindbox/history/:id", { preHandler: requireAuth }, async (request, reply) => {
    const id = (request.params as any).id;
    if (!id) {
      return reply.status(400).send({ ok: false, message: "id required" });
    }
    const openid = request.user!.openid;

    try {
      const { error } = await supabase
        .from("blindbox_history")
        .delete()
        .eq("id", id)
        .eq("openid", openid);

      if (error) {
        request.log.error({ error }, "delete blindbox history error");
        return reply.status(500).send({ ok: false, message: "database error" });
      }
      return { ok: true };
    } catch (err) {
      request.log.error({ err }, "delete blindbox history failed");
      return reply.status(500).send({ ok: false, message: "delete history failed" });
    }
  });
};

export default blindboxRoutes;
