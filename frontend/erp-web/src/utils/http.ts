import axios from 'axios'

const http = axios.create({
  baseURL: '/',          // 走 Vite 代理
  timeout: 15000,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (resp) => resp,
  (err) => {
    // 统一处理 401：登录过期/无权限
    if (err?.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('role')
      // 可按需跳转到登录页（后续接路由时加）
    }
    return Promise.reject(err)
  }
)

export default http
