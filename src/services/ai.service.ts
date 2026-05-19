import api from './api'

export const aiService = {
  enhancePrompt: async (prompt: string): Promise<string> => {
    const res = await api.post('/ai/enhance-prompt', { prompt })
    return res.data.enhanced
  },
  generateIdeas: async (genre?: string, theme?: string): Promise<string[]> => {
    const res = await api.post('/ai/generate-ideas', { genre, theme })
    return res.data.ideas
  },
  improveChapter: async (content: string, instructions?: string): Promise<string> => {
    const res = await api.post('/ai/improve-chapter', { content, instructions })
    return res.data.improved
  },
}
