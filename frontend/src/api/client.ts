import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  login: (username: string, password: string) => {
    const fd = new FormData()
    fd.append('username', username)
    fd.append('password', password)
    return api.post('/auth/token', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
}

export const clustersApi = {
  list: () => api.get('/clusters/'),
  get: (id: number) => api.get(`/clusters/${id}`),
  create: (data: any) => api.post('/clusters/', data),
  destroy: (id: number) => api.delete(`/clusters/${id}`),
  logs: (id: number) => api.get(`/clusters/${id}/logs`),
}

export default api
