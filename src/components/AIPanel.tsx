import React, { useState } from 'react'
import {
  Box, Typography, Button, TextField, CircularProgress,
  Divider, Chip, List, ListItem, ListItemText, Paper,
  Select, MenuItem, FormControl, InputLabel, Collapse, Alert
} from '@mui/material'
import {
  AutoAwesome, Lightbulb, AutoFixHigh, ContentCopy, Check
} from '@mui/icons-material'
import { aiService } from '../services/ai.service'

interface AIPanelProps {
  chapterContent?: string
  storyTitle?: string
  onApplyImprovement?: (text: string) => void
  onApplyIdea?: (idea: string) => void
}

const AIPanel: React.FC<AIPanelProps> = ({
  chapterContent,
  storyTitle,
  onApplyImprovement,
  onApplyIdea,
}) => {
  const [activeTab, setActiveTab] = useState<'enhance' | 'ideas' | 'improve'>('enhance')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  // Enhance prompt
  const [prompt, setPrompt] = useState('')
  const [enhanced, setEnhanced] = useState('')

  // Ideas
  const [genre, setGenre] = useState('')
  const [theme, setTheme] = useState('')
  const [ideas, setIdeas] = useState<string[]>([])

  // Improve chapter
  const [instructions, setInstructions] = useState('')
  const [improved, setImproved] = useState('')

  const handleEnhance = async () => {
    if (!prompt.trim()) return
    setLoading(true); setError(''); setEnhanced('')
    try {
      const result = await aiService.enhancePrompt(prompt)
      setEnhanced(result)
    } catch (e: any) {
      setError(e.response?.data?.error || 'AI request failed')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateIdeas = async () => {
    setLoading(true); setError(''); setIdeas([])
    try {
      const result = await aiService.generateIdeas(genre || undefined, theme || undefined)
      setIdeas(result)
    } catch (e: any) {
      setError(e.response?.data?.error || 'AI request failed')
    } finally {
      setLoading(false)
    }
  }

  const handleImprove = async () => {
    if (!chapterContent?.trim()) { setError('No chapter content to improve'); return }
    setLoading(true); setError(''); setImproved('')
    try {
      const result = await aiService.improveChapter(chapterContent, instructions || undefined)
      setImproved(result)
    } catch (e: any) {
      setError(e.response?.data?.error || 'AI request failed')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const tabs = [
    { key: 'enhance', label: 'Enhance', icon: <AutoAwesome sx={{ fontSize: 14 }} /> },
    { key: 'ideas', label: 'Ideas', icon: <Lightbulb sx={{ fontSize: 14 }} /> },
    { key: 'improve', label: 'Improve', icon: <AutoFixHigh sx={{ fontSize: 14 }} /> },
  ] as const

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{
        p: 2, background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(244,114,182,0.1))',
        borderBottom: '1px solid rgba(167,139,250,0.15)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <AutoAwesome sx={{ color: 'primary.light', fontSize: 18 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.light' }}>
            AI Assistant
          </Typography>
        </Box>
        {/* Tab buttons */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              size="small"
              variant={activeTab === tab.key ? 'contained' : 'text'}
              startIcon={tab.icon}
              onClick={() => { setActiveTab(tab.key); setError('') }}
              sx={{
                flex: 1, fontSize: '0.7rem', py: 0.5,
                color: activeTab === tab.key ? 'primary.contrastText' : 'text.secondary',
              }}
            >
              {tab.label}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {error && <Alert severity="error" sx={{ mb: 2, fontSize: '0.8rem' }}>{error}</Alert>}

        {/* Enhance Prompt */}
        {activeTab === 'enhance' && (
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
              Enter a basic story prompt and AI will make it vivid and compelling.
            </Typography>
            <TextField
              fullWidth multiline rows={3}
              placeholder="A hero discovers a mysterious door…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              size="small" sx={{ mb: 1.5 }}
            />
            <Button
              fullWidth variant="contained" size="small"
              onClick={handleEnhance} disabled={loading || !prompt.trim()}
              startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <AutoAwesome />}
            >
              {loading ? 'Enhancing…' : 'Enhance Prompt'}
            </Button>
            {enhanced && (
              <Paper sx={{ mt: 2, p: 2, bgcolor: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)', position: 'relative' }}>
                <Typography variant="caption" color="primary.light" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                  ✨ Enhanced
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.7, color: 'text.primary' }}>{enhanced}</Typography>
                <Button
                  size="small" sx={{ mt: 1 }}
                  startIcon={copied ? <Check /> : <ContentCopy />}
                  onClick={() => copyToClipboard(enhanced)}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
              </Paper>
            )}
          </Box>
        )}

        {/* Generate Ideas */}
        {activeTab === 'ideas' && (
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              Generate creative story ideas (optionally filter by genre/theme).
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
              <InputLabel>Genre (optional)</InputLabel>
              <Select value={genre} onChange={(e) => setGenre(e.target.value)} label="Genre (optional)">
                <MenuItem value="">Any</MenuItem>
                {['Fantasy', 'Sci-Fi', 'Romance', 'Mystery', 'Thriller', 'Horror', 'Historical', 'Adventure'].map((g) => (
                  <MenuItem key={g} value={g}>{g}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth size="small" placeholder="Theme (e.g. redemption, loss…)"
              value={theme} onChange={(e) => setTheme(e.target.value)} sx={{ mb: 1.5 }}
            />
            <Button
              fullWidth variant="contained" size="small"
              onClick={handleGenerateIdeas} disabled={loading}
              startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Lightbulb />}
            >
              {loading ? 'Generating…' : 'Generate 5 Ideas'}
            </Button>
            {ideas.length > 0 && (
              <List dense sx={{ mt: 1.5, p: 0 }}>
                {ideas.map((idea, i) => (
                  <Paper key={i} sx={{
                    mb: 1, p: 1.5,
                    bgcolor: 'rgba(167,139,250,0.06)',
                    border: '1px solid rgba(167,139,250,0.15)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': { bgcolor: 'rgba(167,139,250,0.14)', borderColor: 'rgba(167,139,250,0.4)' },
                  }}
                    onClick={() => onApplyIdea?.(idea)}
                  >
                    <Typography variant="caption" color="primary.light" sx={{ fontWeight: 700 }}>
                      #{i + 1}
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.78rem', mt: 0.3, lineHeight: 1.6 }}>{idea}</Typography>
                  </Paper>
                ))}
              </List>
            )}
          </Box>
        )}

        {/* Improve Chapter */}
        {activeTab === 'improve' && (
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              AI will improve the currently selected chapter's content.
            </Typography>
            {!chapterContent?.trim() && (
              <Alert severity="info" sx={{ mb: 1.5, fontSize: '0.78rem' }}>
                Open a chapter with content to improve it.
              </Alert>
            )}
            <TextField
              fullWidth size="small" placeholder="Specific instructions (optional)…"
              value={instructions} onChange={(e) => setInstructions(e.target.value)}
              sx={{ mb: 1.5 }}
            />
            <Button
              fullWidth variant="contained" size="small"
              onClick={handleImprove} disabled={loading || !chapterContent?.trim()}
              startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <AutoAwesome />}
            >
              {loading ? 'Improving…' : 'Improve Chapter'}
            </Button>
            {improved && (
              <Paper sx={{ mt: 2, p: 2, bgcolor: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)' }}>
                <Typography variant="caption" color="success.main" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                  ✅ Improved version
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.7, fontSize: '0.82rem', maxHeight: 200, overflowY: 'auto' }}>
                  {improved}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                  <Button size="small" variant="contained" color="success"
                    onClick={() => onApplyImprovement?.(improved)}>
                    Apply
                  </Button>
                  <Button size="small" onClick={() => copyToClipboard(improved)}
                    startIcon={copied ? <Check /> : <ContentCopy />}>
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                </Box>
              </Paper>
            )}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default AIPanel
