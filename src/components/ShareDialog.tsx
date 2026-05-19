import React, { useState, useEffect } from 'react'
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, List, ListItem, ListItemAvatar, ListItemText,
  Avatar, Typography, Box, Chip, IconButton, CircularProgress,
  InputAdornment, Divider, Alert
} from '@mui/material'
import { Search, PersonAdd, Close, Share, CheckCircle } from '@mui/icons-material'
import { userService, UserSummary } from '../services/user.service'
import { storyService, Story } from '../services/story.service'
import { useAuth } from '../context/AuthContext'

interface ShareDialogProps {
  open: boolean
  onClose: () => void
  story: Story | null
  onUpdated: (story: Story) => void
}

const ShareDialog: React.FC<ShareDialogProps> = ({ open, onClose, story, onUpdated }) => {
  const { user } = useAuth()
  const [users, setUsers] = useState<UserSummary[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [sharing, setSharing] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setLoading(true)
      userService.getAll()
        .then(setUsers)
        .catch(() => setError('Failed to load users'))
        .finally(() => setLoading(false))
    }
  }, [open])

  if (!story) return null

  const sharedIds = story.sharedWith?.map((u: any) => u._id || u.toString()) || []
  const filtered = users.filter(
    (u) =>
      u._id !== user?._id &&
      u._id !== story.author?._id &&
      (u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())),
  )

  const handleShare = async (targetUserId: string) => {
    setSharing(targetUserId)
    setError('')
    try {
      const updated = await storyService.share(story._id, targetUserId)
      onUpdated(updated)
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to share')
    } finally {
      setSharing(null)
    }
  }

  const handleRemoveShare = async (targetUserId: string) => {
    setSharing(targetUserId)
    setError('')
    try {
      const updated = await storyService.removeShare(story._id, targetUserId)
      onUpdated(updated)
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to remove share')
    } finally {
      setSharing(null)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
        <Share sx={{ color: 'primary.light' }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif' }}>Share Story</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: -0.5 }}>
            {story.title}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Current shares */}
        {sharedIds.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Currently shared with
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
              {story.sharedWith?.filter((u: any) => !!(u._id && u.username)).map((u: any) => (
                <Chip
                  key={u._id}
                  label={u.username}
                  avatar={<Avatar sx={{ background: 'linear-gradient(135deg,#7c3aed,#f472b6)', fontSize: '0.7rem' }}>{(u.username || '?')[0].toUpperCase()}</Avatar>}
                  onDelete={() => handleRemoveShare(u._id)}
                  size="small"
                  sx={{ borderColor: 'rgba(167,139,250,0.4)' }}
                  variant="outlined"
                />
              ))}
            </Box>
            <Divider sx={{ mt: 2 }} />
          </Box>
        )}

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Search users by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ mb: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 18, color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
        />

        {/* User list */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={32} />
          </Box>
        ) : (
          <List dense sx={{ maxHeight: 280, overflow: 'auto' }}>
            {filtered.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                No users found
              </Typography>
            )}
            {filtered.map((u) => {
              const isShared = sharedIds.includes(u._id)
              return (
                <ListItem
                  key={u._id}
                  sx={{
                    borderRadius: 2, mb: 0.5,
                    bgcolor: isShared ? 'rgba(167,139,250,0.08)' : 'transparent',
                    '&:hover': { bgcolor: 'rgba(167,139,250,0.12)' },
                  }}
                  secondaryAction={
                    sharing === u._id ? (
                      <CircularProgress size={20} />
                    ) : isShared ? (
                      <IconButton size="small" onClick={() => handleRemoveShare(u._id)}
                        sx={{ color: 'success.main' }}>
                        <CheckCircle fontSize="small" />
                      </IconButton>
                    ) : (
                      <IconButton size="small" onClick={() => handleShare(u._id)}
                        sx={{ color: 'primary.light', '&:hover': { bgcolor: 'rgba(167,139,250,0.2)' } }}>
                        <PersonAdd fontSize="small" />
                      </IconButton>
                    )
                  }
                >
                  <ListItemAvatar>
                    <Avatar sx={{
                      width: 32, height: 32, fontSize: '0.8rem',
                      background: isShared
                        ? 'linear-gradient(135deg, #34d399, #059669)'
                        : 'linear-gradient(135deg, #7c3aed, #f472b6)',
                    }}>
                      {u.username[0].toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Typography variant="body2" fontWeight={600}>{u.username}</Typography>}
                    secondary={<Typography variant="caption" color="text.secondary">{u.email}</Typography>}
                  />
                </ListItem>
              )
            })}
          </List>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined" size="small">Done</Button>
      </DialogActions>
    </Dialog>
  )
}

export default ShareDialog
