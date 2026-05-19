import api from './api'

export const authService = {
  register: async (email: string, username: string, password: string, phoneNumber?: string) => {
    const res = await api.post('/auth/register', { email, username, password, phoneNumber })
    return res.data
  },
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password })
    return res.data
  },
  requestMobileOtp: async (phoneNumber: string) => {
    const res = await api.post('/auth/request-mobile-otp', { phoneNumber })
    return res.data
  },
  loginWithMobileOtp: async (phoneNumber: string, otp: string) => {
    const res = await api.post('/auth/login-mobile-otp', { phoneNumber, otp })
    return res.data
  },
  getProfile: async () => {
    const res = await api.get('/auth/profile')
    return res.data
  },
  updateProfile: async (data: { username?: string }) => {
    const res = await api.patch('/auth/profile', data)
    return res.data
  },
  logout: async () => {
    try {
      await api.post('/auth/logout')
    } catch (e) {
      console.error(e)
    } finally {
      localStorage.removeItem('sf_token')
      localStorage.removeItem('sf_refresh_token')
      localStorage.removeItem('sf_user')
      window.location.href = '/login'
    }
  },
}
