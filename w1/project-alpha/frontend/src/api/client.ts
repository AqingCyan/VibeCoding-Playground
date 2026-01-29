import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log error for debugging
    console.error('API Error:', error);

    // Enhance error message
    if (error.code === 'ECONNABORTED') {
      error.message = '请求超时，请检查网络连接';
    } else if (error.code === 'ERR_NETWORK') {
      error.message = '网络错误，无法连接到服务器';
    } else if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      if (status === 404) {
        error.message = '请求的资源不存在';
      } else if (status === 422) {
        error.message = error.response.data?.detail || '数据验证失败';
      } else if (status >= 500) {
        error.message = '服务器错误，请稍后重试';
      }
    }

    return Promise.reject(error);
  }
);
