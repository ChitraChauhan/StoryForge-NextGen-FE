import api from './api'

export interface Chapter {
  title: string
  content: string
  order: number
  createdAt: string
  updatedAt: string
}

export interface Story {
  _id: string
  title: string
  description: string
  author: { _id: string; username: string; email: string }
  sharedWith: { _id: string; username: string; email: string }[]
  chapters: Chapter[]
  status: 'draft' | 'published' | 'archived' | 'primary'
  coverImageUrl?: string
  coverImageKey?: string
  pdfExports?: {
    fileName: string
    url: string
    key: string
    exportedBy: string
    createdAt: string
  }[]
  createdAt: string
  updatedAt: string
}

export interface StoriesResponse {
  stories: Story[]
  total: number
  page: number
  pages: number
}

export const storyService = {
  getAll: async (page = 1, limit = 10): Promise<StoriesResponse> => {
    const res = await api.get(`/stories?page=${page}&limit=${limit}`)
    return res.data
  },
  getOne: async (id: string): Promise<Story> => {
    const res = await api.get(`/stories/${id}`)
    return res.data
  },
  create: async (data: { title: string; description?: string; status?: string }): Promise<Story> => {
    const res = await api.post('/stories', data)
    return res.data
  },
  update: async (id: string, data: Partial<Story>): Promise<Story> => {
    const res = await api.patch(`/stories/${id}`, data)
    return res.data
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/stories/${id}`)
  },
  addChapter: async (id: string, data: { title: string; content?: string }): Promise<Story> => {
    const res = await api.post(`/stories/${id}/chapters`, data)
    return res.data
  },
  updateChapter: async (id: string, index: number, data: { title?: string; content?: string }): Promise<Story> => {
    const res = await api.patch(`/stories/${id}/chapters/${index}`, data)
    return res.data
  },
  deleteChapter: async (id: string, index: number): Promise<Story> => {
    const res = await api.delete(`/stories/${id}/chapters/${index}`)
    return res.data
  },
  share: async (id: string, userId: string): Promise<Story> => {
    const res = await api.post(`/stories/${id}/share`, { userId })
    return res.data
  },
  removeShare: async (id: string, userId: string): Promise<Story> => {
    const res = await api.delete(`/stories/${id}/share/${userId}`)
    return res.data
  },
  uploadCover: async (id: string, file: File): Promise<Story> => {
    const data = new FormData()
    data.append('file', file)
    const res = await api.post(`/stories/${id}/cover`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },
  uploadPdfExport: async (id: string, file: Blob, fileName: string): Promise<Story> => {
    const data = new FormData()
    data.append('file', file, fileName)
    const res = await api.post(`/stories/${id}/pdf-export`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },
}
