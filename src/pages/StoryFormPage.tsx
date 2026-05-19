import React, { useState } from 'react'
import {
  Box, Typography, TextField, Button, MenuItem, Select,
  FormControl, InputLabel, Alert, CircularProgress, Breadcrumbs, Link, Chip
} from '@mui/material'
import { ArrowBack, Save, AutoAwesome, Image } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { storyService } from '../services/story.service'
import { aiService } from '../services/ai.service'
import Navbar from '../components/Navbar'

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
  { value: 'primary', label: 'Primary' },
]

const StoryFormPage: React.FC = () => {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('draft')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [enhancing, setEnhancing] = useState(false)
  const [coverFile, setCoverFile] = useState<File | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) { setError('Title is required'); return }
    setLoading(true); setError('')
    try {
      const story = await storyService.create({ title, description, status })
      if (coverFile) {
        await storyService.uploadCover(story._id, coverFile)
      }
      navigate(`/stories/${story._id}/edit`)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create story')
    } finally {
      setLoading(false)
    }
  }

  const handleEnhanceDescription = async () => {
    if (!description.trim()) { setError('Enter a description to enhance'); return }
    setEnhancing(true); setError('')
    try {
      const enhanced = await aiService.enhancePrompt(description)
      setDescription(enhanced)
    } catch (err: any) {
      setError('AI enhancement failed')
    } finally {
      setEnhancing(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Box sx={{ maxWidth: 680, mx: 'auto', px: 3, py: 5 }}>
        {/* Back */}
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard')}
          sx={{ mb: 3, color: 'text.secondary', '&:hover': { color: 'primary.light' } }}>
          Back to Dashboard
        </Button>

        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, mb: 1 }}>
            New Story
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Give your story a title and description to get started.
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth label="Story Title" required
            value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a compelling story title…"
            sx={{ mb: 3 }}
            inputProps={{ maxLength: 200 }}
            helperText={`${title.length}/200 characters`}
          />

          <Box sx={{ position: 'relative', mb: 3 }}>
            <TextField
              fullWidth multiline rows={4}
              label="Description / Prompt"
              value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your story premise, characters, setting…"
              inputProps={{ maxLength: 1000 }}
              helperText={`${description.length}/1000 — Use AI to enhance your description`}
            />
            <Button
              size="small"
              startIcon={enhancing ? <CircularProgress size={12} color="inherit" /> : <AutoAwesome />}
              onClick={handleEnhanceDescription}
              disabled={enhancing || !description.trim()}
              sx={{
                position: 'absolute', top: 12, right: 12, fontSize: '0.72rem',
                background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(244,114,182,0.2))',
                border: '1px solid rgba(167,139,250,0.3)',
                color: 'primary.light',
                '&:hover': { background: 'rgba(167,139,250,0.2)' },
              }}
            >
              {enhancing ? 'Enhancing…' : 'AI Enhance'}
            </Button>
          </Box>

          <FormControl fullWidth sx={{ mb: 4 }}>
            <InputLabel>Status</InputLabel>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} label="Status">
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ mb: 4 }}>
            <Button
              component="label"
              variant="outlined"
              startIcon={<Image />}
              sx={{ mb: 1 }}
            >
              {coverFile ? 'Change Cover Image' : 'Upload Cover Image'}
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              />
            </Button>
            {coverFile && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {coverFile.name}
              </Typography>
            )}
          </Box>

          {/* Status description */}
          <Box sx={{ mb: 4, p: 2, borderRadius: 2, bgcolor: 'rgba(167,139,250,0.06)', border: '1px solid rgba(167,139,250,0.12)' }}>
            <Typography variant="caption" color="text.secondary">
              {status === 'draft' && '📝 Draft — Only visible to you until published.'}
              {status === 'published' && '✅ Published — Visible to shared collaborators.'}
              {status === 'archived' && '📦 Archived — Stored for reference, not actively edited.'}
              {status === 'primary' && '⭐ Primary — Your featured story.'}
            </Typography>
          </Box>

          <Button
            type="submit" fullWidth variant="contained" size="large"
            disabled={loading} startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Save />}
            sx={{ py: 1.5 }}
          >
            {loading ? 'Creating…' : 'Create Story & Add Chapters'}
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default StoryFormPage
