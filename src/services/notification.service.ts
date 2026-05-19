import api from './api'

export interface NotificationItem {
  _id: string
  type: string
  title: string
  message: string
  readAt?: string
  metadata?: Record<string, any>
  actor?: { _id: string; username: string; email: string }
  story?: { _id: string; title: string; status: string }
  createdAt: string
}

export interface NotificationsResponse {
  notifications: NotificationItem[]
  total: number
  unread: number
  page: number
  pages: number
}

export const notificationService = {
  getAll: async (page = 1, limit = 10): Promise<NotificationsResponse> => {
    const res = await api.get(`/notifications?page=${page}&limit=${limit}`)
    return res.data
  },
  unreadCount: async (): Promise<number> => {
    const res = await api.get('/notifications/unread-count')
    return res.data.unread
  },
  markRead: async (id: string): Promise<NotificationItem> => {
    const res = await api.patch(`/notifications/${id}/read`)
    return res.data
  },
  markAllRead: async (): Promise<{ updated: number }> => {
    const res = await api.patch('/notifications/read-all')
    return res.data
  },
  clearAll: async (): Promise<{ deleted: number }> => {
    const res = await api.delete('/notifications/clear-all')
    return res.data
  },
}
