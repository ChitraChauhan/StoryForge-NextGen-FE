import api from './api'

export type ExportJobStatus =
  | 'queued'
  | 'starting_worker'
  | 'worker_ready'
  | 'processing'
  | 'completed'
  | 'failed'

export type ExportJobFormat = 'pdf' | 'docx' | 'zip'

export interface ExportJob {
  _id: string
  story: string | {
    _id: string
    title: string
  }
  requestedBy: string | {
    _id: string
    username: string
    email: string
  }
  format: ExportJobFormat
  status: ExportJobStatus
  fileName: string
  resultUrl?: string
  resultKey?: string
  errorMessage?: string
  workerInstanceId?: string
  workerStartedAt?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface CreateExportJobResponse {
  job: ExportJob
  worker: null | {
    instanceId: string
    instanceState?: string
    action: 'start' | 'reuse'
    status: ExportJobStatus
    details?: unknown
  }
}

export const exportJobService = {
  create: async (storyId: string, format: ExportJobFormat = 'pdf'): Promise<CreateExportJobResponse> => {
    const res = await api.post(`/stories/${storyId}/export-jobs`, { format })
    return res.data
  },
  listForStory: async (storyId: string): Promise<ExportJob[]> => {
    const res = await api.get(`/stories/${storyId}/export-jobs`)
    return res.data
  },
  getOne: async (id: string): Promise<ExportJob> => {
    const res = await api.get(`/export-jobs/${id}`)
    return res.data
  },
}
