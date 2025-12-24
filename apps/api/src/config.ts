import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
  JWT_SECRET: z.string().min(32),
  WX_APPID: z.string().min(5),
  WX_SECRET: z.string().min(10),
  NODE_ENV: z.enum(["development", "production", "test"]).optional().default("development"),
  DEV_OPENID: z.string().optional(),
});

export const env = EnvSchema.parse(process.env);
