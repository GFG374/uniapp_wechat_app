import Fastify from "fastify";
import { env } from "./config.js";
import { supabase } from "./supabase.js";
import authRoutes from "./routes/auth.js";
import optionsRoutes from "./routes/options.js";
import foodsRoutes from "./routes/foods.js";
import blindboxRoutes from "./routes/blindbox.js";

const app = Fastify({ logger: true });

app.register(authRoutes);
app.register(optionsRoutes);
app.register(foodsRoutes);
app.register(blindboxRoutes);

app.get("/health", async () => ({ ok: true }));

app.get("/v1/debug/ping-supabase", async () => {
  const { data, error } = await supabase
    .from("users")
    .select("id, openid, created_at")
    .limit(1);

  if (error) {
    return {
      ok: false,
      error: { message: error.message, details: error.details, hint: error.hint }
    };
  }
  return { ok: true, sample: data };
});

// 调试接口：检查 food_items 表
app.get("/v1/debug/food-items", async () => {
  try {
    const { data, error } = await supabase
      .from("food_items")
      .select("*")
      .limit(5);

    if (error) {
      return {
        ok: false,
        table: "food_items",
        error: { message: error.message, code: error.code, details: error.details, hint: error.hint }
      };
    }
    return { ok: true, table: "food_items", count: data?.length || 0, sample: data };
  } catch (err: any) {
    return { ok: false, table: "food_items", exception: err?.message };
  }
});

// 调试接口：检查 blindbox_history 表
app.get("/v1/debug/blindbox-history", async () => {
  try {
    const { data, error } = await supabase
      .from("blindbox_history")
      .select("*")
      .limit(5);

    if (error) {
      return {
        ok: false,
        table: "blindbox_history",
        error: { message: error.message, code: error.code, details: error.details, hint: error.hint }
      };
    }
    return { ok: true, table: "blindbox_history", count: data?.length || 0, sample: data };
  } catch (err: any) {
    return { ok: false, table: "blindbox_history", exception: err?.message };
  }
});

// 调试接口：测试插入 blindbox_history
app.post("/v1/debug/test-insert-history", async (request) => {
  const openid = "ouh5F1wyDqGDyugnEOW7fecgduDA";
  try {
    const { data, error } = await supabase
      .from("blindbox_history")
      .insert({
        openid,
        result: "测试菜品",
        category: "main",
        mood: "开心"
      })
      .select()
      .single();

    if (error) {
      return {
        ok: false,
        error: { message: error.message, code: error.code, details: error.details, hint: error.hint }
      };
    }
    return { ok: true, data };
  } catch (err: any) {
    return { ok: false, exception: err?.message };
  }
});

app.listen({ port: env.PORT, host: "0.0.0.0" })
  .then(() => app.log.info(`API listening on http://localhost:${env.PORT}`))
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
