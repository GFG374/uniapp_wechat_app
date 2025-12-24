import { env } from "./config.js";

export async function codeToOpenid(code: string): Promise<string> {
  const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${env.WX_APPID}&secret=${env.WX_SECRET}&js_code=${code}&grant_type=authorization_code`;

  const response = await fetch(url);
  const data = await response.json() as any;

  if (data.errcode) {
    throw new Error(`WeChat API Error: ${data.errcode} - ${data.errmsg}`);
  }

  if (!data.openid) {
    throw new Error("WeChat API Error: No openid received");
  }

  return data.openid;
}
