import axios from 'axios'

const baseURL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sf_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let isRefreshing = false
let failedQueue: any[] = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error?.status === 401 && !originalRequest._retry && !window.location.pathname.startsWith('/login')) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject })
        })
          .then(token => {
            return api.request({
              ...originalRequest,
              headers: {
                ...originalRequest.headers,
                Authorization: `Bearer ${token}`
              }
            })
          })
          .catch(err => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('sf_refresh_token')

      if (!refreshToken) {
        localStorage.removeItem('sf_token')
        localStorage.removeItem('sf_refresh_token')
        localStorage.removeItem('sf_user')
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${baseURL}/auth/refresh`, {}, {
          headers: {
            Authorization: `Bearer ${refreshToken}`
          }
        })


        localStorage.setItem('sf_token', data.access_token)
        localStorage.setItem('sf_refresh_token', data.refresh_token)

        processQueue(null, data.access_token)

        return api.request({
          ...originalRequest,
          headers: {
            ...originalRequest.headers,
            Authorization: `Bearer ${data.access_token}`
          }
        })
      } catch (err) {
        processQueue(err, null)
        localStorage.removeItem('sf_token')
        localStorage.removeItem('sf_refresh_token')
        localStorage.removeItem('sf_user')
        window.location.href = '/login'
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default api
