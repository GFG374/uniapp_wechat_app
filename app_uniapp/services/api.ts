import { request, uploadFile } from './request';

export const api = {
  // Health check
  health: () => request({ url: '/health', method: 'GET' }),

  // Debug Supabase ping
  pingSupabase: () => request({ url: '/v1/debug/ping-supabase', method: 'GET' }),

  // Login
  wxLogin: (code: string, profile?: { nickname?: string; avatarUrl?: string }) => request({
    url: '/v1/auth/wx-login',
    method: 'POST',
    data: { code, ...(profile ?? {}) }
  }),
  getProfile: () => request({
    url: '/v1/auth/me',
    method: 'GET'
  }),

  // Options
  getOptions: (kind: 'region' | 'milk_tea_brand') =>
    request({ url: `/v1/options?kind=${kind}`, method: 'GET' }),
  createOption: (payload: { kind: 'region' | 'milk_tea_brand'; value: string }) =>
    request({ url: '/v1/options', method: 'POST', data: payload }),

  // Foods
  listFoods: (params: { category?: string } = {}) => {
    const query = params.category ? `?category=${params.category}` : '';
    return request({ url: `/v1/foods${query}`, method: 'GET' });
  },
  createFood: (payload: { name: string; category: string; region?: string; brand?: string; image?: string }) =>
    request({ url: '/v1/foods', method: 'POST', data: payload }),
  patchFood: (id: string | number, payload: Partial<{ name: string; category: string; region?: string; brand?: string; image?: string }>) =>
    request({ url: `/v1/foods/${id}`, method: 'PATCH', data: payload }),
  deleteFood: (id: string | number) =>
    request({ url: `/v1/foods/${id}`, method: 'DELETE' }),

  // Blindbox
  drawBlindbox: (payload: { categories?: string[]; region?: string; brand?: string }) =>
    request({ url: '/v1/blindbox/draw', method: 'POST', data: payload }),
  listBlindboxHistory: () =>
    request({ url: '/v1/blindbox/history', method: 'GET' }),
  addToHistory: (payload: { food_id: string | number; mood?: string }) =>
    request({ url: '/v1/blindbox/history', method: 'POST', data: payload }),
  deleteHistory: (id: string | number) =>
    request({ url: `/v1/blindbox/history/${id}`, method: 'DELETE' }),

  // Image Upload (Supabase Storage)
  uploadImage: (filePath: string) =>
    uploadFile<{ ok: boolean; url: string; message?: string }>({
      url: '/v1/upload/image',
      filePath,
      name: 'image'
    }),
};
