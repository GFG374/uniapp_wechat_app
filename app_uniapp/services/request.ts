// Simple wrapper for uni.request

const getBaseUrl = () => {
  // Try to retrieve from environment
  // In a real Vite project, variables usually need VITE_ prefix.
  // We check likely locations or fallback to localhost.
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.API_BASE_URL) {
      // @ts-ignore
      return import.meta.env.API_BASE_URL;
    }
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && process.env.API_BASE_URL) {
      // @ts-ignore
      return process.env.API_BASE_URL;
    }
  } catch (e) {
    // ignore
  }
  return 'http://localhost:3000';
};

const BASE_URL = getBaseUrl();

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  data?: any;
  header?: any;
}

export const request = <T = any>(options: RequestOptions): Promise<T> => {
  return new Promise((resolve, reject) => {
    const method = options.method || 'GET';
    const payload = method === 'DELETE' && options.data === undefined ? {} : options.data;
    const hasBody = payload !== undefined && payload !== null
      && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);

    // Retrieve token (if present)
    const token = uni.getStorageSync('token');

    const header: Record<string, string> = {
      ...options.header,
    };

    if (hasBody && !header['Content-Type']) {
      header['Content-Type'] = 'application/json';
    }
    if (!hasBody && method === 'DELETE' && !header['Content-Type']) {
      // Avoid Fastify rejecting an empty JSON body for DELETE requests.
      header['Content-Type'] = 'text/plain';
    }

    if (token) {
      header['Authorization'] = `Bearer ${token}`;
    }

    let url = options.url;
    if (!url.startsWith('http')) {
      url = `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    }

    uni.request({
      url,
      method,
      data: method === 'GET' || hasBody ? payload : undefined,
      header,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as T);
        } else if (res.statusCode === 401) {
          uni.showToast({ title: '登录状态已失效，请重新登录', icon: 'none' });
          reject(res);
        } else {
          const message = (res.data as any)?.message || '请求失败，请稍后重试';
          uni.showToast({ title: message, icon: 'none' });
          reject(res);
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络开小差了，请检查后重试', icon: 'none' });
        reject(err);
      },
    });
  });
};

// 文件上传函数
interface UploadOptions {
  url: string;
  filePath: string;
  name?: string;
  formData?: Record<string, any>;
}

export const uploadFile = <T = any>(options: UploadOptions): Promise<T> => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token');

    let url = options.url;
    if (!url.startsWith('http')) {
      url = `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    }

    uni.uploadFile({
      url,
      filePath: options.filePath,
      name: options.name || 'file',
      formData: options.formData,
      header: token ? { 'Authorization': `Bearer ${token}` } : {},
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const data = JSON.parse(res.data);
            resolve(data as T);
          } catch {
            resolve(res.data as T);
          }
        } else if (res.statusCode === 401) {
          uni.showToast({ title: '登录状态已失效，请重新登录', icon: 'none' });
          reject(res);
        } else {
          uni.showToast({ title: '上传失败，请稍后重试', icon: 'none' });
          reject(res);
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络开小差了，请检查后重试', icon: 'none' });
        reject(err);
      },
    });
  });
};
