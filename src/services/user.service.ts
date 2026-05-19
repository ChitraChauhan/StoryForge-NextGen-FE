import api from './api'

export interface UserSummary {
  _id: string
  email: string
  username: string
}

export const userService = {
  getAll: async (): Promise<UserSummary[]> => {
    const res = await api.get('/users')
    return res.data
  },
  getOne: async (id: string): Promise<UserSummary> => {
    const res = await api.get(`/users/${id}`)
    return res.data
  },
}
