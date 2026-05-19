import React, { useEffect, useState, useCallback } from 'react'
import {
  Box, Typography, Grid, Button, TextField, InputAdornment,
  Select, MenuItem, FormControl, InputLabel, Pagination, Alert,
  Fab, Tooltip, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress
} from '@mui/material'
import { Add, Search, FilterList, MenuBook, AutoStories } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { storyService, Story } from '../services/story.service'
import { useAuth } from '../context/AuthContext'
import StoryCard from '../components/StoryCard'
import ShareDialog from '../components/ShareDialog'
import { DashboardSkeleton } from '../components/LoadingSkeletons'
import Navbar from '../components/Navbar'

const DashboardPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stories, setStories] = useState<Story[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [shareStory, setShareStory] = useState<Story | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchStories = useCallback(async (p = page) => {
    setLoading(true); setError('')
    try {
      const res = await storyService.getAll(p, 9)
      setStories(res.stories)
      setTotal(res.total)
      setPages(res.pages)
    } catch {
      setError('Failed to load stories')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetchStories(page) }, [page])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await storyService.delete(deleteTarget)
      setDeleteTarget(null)
      fetchStories(page)
    } catch {
      setError('Failed to delete story')
    } finally {
      setDeleting(false)
    }
  }

  const handleShareUpdate = (updated: Story) => {
    setStories((prev) => prev.map((s) => s._id === updated._id ? updated : s))
    setShareStory(updated)
  }

  // Client-side filter
  const filtered = stories.filter((s) => {
    const matchSearch = !search ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.description?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || s.status === statusFilter
    return matchSearch && matchStatus
  })

  const myStories = filtered.filter((s) => s.author?._id === user?._id)
  const sharedStories = filtered.filter((s) => s.author?._id !== user?._id)

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />

      <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 4 }, py: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, mb: 0.5 }}>
              My Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Welcome back, <Box component="span" sx={{ color: 'primary.light', fontWeight: 600 }}>{user?.username}</Box>
              {' '}— {total} {total === 1 ? 'story' : 'stories'} total
            </Typography>
          </Box>
          <Button
            variant="contained" startIcon={<Add />} size="large"
            onClick={() => navigate('/stories/new')}
            sx={{ boxShadow: '0 4px 20px rgba(124,58,237,0.4)', flexShrink: 0 }}
          >
            New Story
          </Button>
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            placeholder="Search stories…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            size="small" sx={{ flexGrow: 1, maxWidth: 320 }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment>
            }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} label="Status">
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="published">Published</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
              <MenuItem value="primary">Primary</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {loading ? (
          <DashboardSkeleton />
        ) : filtered.length === 0 ? (
          // Empty state
          <Box sx={{
            textAlign: 'center', py: 10,
            background: 'rgba(167,139,250,0.04)',
            borderRadius: 4, border: '1px dashed rgba(167,139,250,0.2)',
          }}>
            <AutoStories sx={{ fontSize: 64, color: 'rgba(167,139,250,0.3)', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              {search || statusFilter !== 'all' ? 'No stories match your filters' : 'No stories yet'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Start your first story and let AI help you write it!'}
            </Typography>
            {!search && statusFilter === 'all' && (
              <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/stories/new')}>
                Create First Story
              </Button>
            )}
          </Box>
        ) : (
          <>
            {/* My Stories */}
            {myStories.length > 0 && (
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <MenuBook sx={{ color: 'primary.light', fontSize: 20 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>My Stories</Typography>
                  <Chip label={myStories.length} size="small"
                    sx={{ bgcolor: 'rgba(167,139,250,0.15)', color: 'primary.light', height: 20, fontSize: '0.7rem' }} />
                </Box>
                <Grid container spacing={3}>
                  {myStories.map((story) => (
                    <Grid key={story._id} size={{ xs: 12, sm: 6, md: 4 }}>
                      <StoryCard
                        story={story}
                        onEdit={(id) => navigate(`/stories/${id}/edit`)}
                        onDelete={(id) => setDeleteTarget(id)}
                        onShare={(s) => setShareStory(s)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* Shared with me */}
            {sharedStories.length > 0 && (
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Shared with Me</Typography>
                  <Chip label={sharedStories.length} size="small"
                    sx={{ bgcolor: 'rgba(96,165,250,0.15)', color: 'info.main', height: 20, fontSize: '0.7rem' }} />
                </Box>
                <Grid container spacing={3}>
                  {sharedStories.map((story) => (
                    <Grid key={story._id} size={{ xs: 12, sm: 6, md: 4 }}>
                      <StoryCard
                        story={story}
                        onEdit={(id) => navigate(`/stories/${id}/edit`)}
                        onDelete={(id) => setDeleteTarget(id)}
                        onShare={(s) => setShareStory(s)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={pages} page={page}
                  onChange={(_, p) => setPage(p)}
                  color="primary"
                  sx={{ '& .MuiPaginationItem-root': { color: 'text.secondary' } }}
                />
              </Box>
            )}
          </>
        )}
      </Box>

      {/* Share Dialog */}
      <ShareDialog
        open={!!shareStory} onClose={() => setShareStory(null)}
        story={shareStory} onUpdated={handleShareUpdate}
      />

      {/* Delete Confirm */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Story?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            This action cannot be undone. All chapters will be permanently deleted.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteTarget(null)} variant="outlined" size="small">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error" size="small" disabled={deleting}>
            {deleting ? <CircularProgress size={16} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default DashboardPage
