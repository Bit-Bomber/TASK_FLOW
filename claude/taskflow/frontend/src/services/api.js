import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ---- Auth ----
export const authApi = {
  register: (data)  => api.post('/v1/auth/register', data),
  login:    (data)  => api.post('/v1/auth/login', data),
}

// ---- Tasks ----
export const taskApi = {
  create:  (data)                                    => api.post('/v1/tasks', data),
  getAll:  (params)                                  => api.get('/v1/tasks', { params }),
  getById: (id)                                      => api.get(`/v1/tasks/${id}`),
  update:  (id, data)                                => api.put(`/v1/tasks/${id}`, data),
  delete:  (id)                                      => api.delete(`/v1/tasks/${id}`),
  getStats:()                                        => api.get('/v1/tasks/stats'),
}

// ---- Admin ----
export const adminApi = {
  getAllUsers:      (params) => api.get('/v1/admin/users', { params }),
  getUserById:     (id)     => api.get(`/v1/admin/users/${id}`),
  toggleStatus:    (id)     => api.patch(`/v1/admin/users/${id}/toggle-status`),
  deleteUser:      (id)     => api.delete(`/v1/admin/users/${id}`),
  getAllTasks:      (params) => api.get('/v1/admin/tasks', { params }),
}

export default api
