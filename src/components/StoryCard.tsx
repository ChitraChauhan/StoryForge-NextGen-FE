import React from 'react'
import {
  Card, CardContent, CardActions, Typography, Chip, Box,
  IconButton, Tooltip, Avatar, AvatarGroup
} from '@mui/material'
import {
  Edit, Delete, Share, MenuBook,
  AccessTime, PersonOutlined, Visibility
} from '@mui/icons-material'
import { Story } from '../services/story.service'
import { useAuth } from '../context/AuthContext'

interface StoryCardProps {
  story: Story
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onShare: (story: Story) => void
}

const STATUS_CONFIG: Record<string, { color: any; label: string }> = {
  draft: { color: 'default', label: 'Draft' },
  published: { color: 'success', label: 'Published' },
  archived: { color: 'warning', label: 'Archived' },
  primary: { color: 'primary', label: 'Primary' },
}

const STATUS_COLORS: Record<string, string> = {
  draft: '#6b7280',
  published: '#34d399',
  archived: '#fbbf24',
  primary: '#a78bfa',
}

const StoryCard: React.FC<StoryCardProps> = ({ story, onEdit, onDelete, onShare }) => {
  const { user } = useAuth()
  const statusCfg = STATUS_CONFIG[story.status] || STATUS_CONFIG.draft
  const isAuthor = story.author?._id === user?._id
  const wordCount = story.chapters.reduce((acc, ch) => acc + (ch.content?.split(/\s+/).filter(Boolean).length || 0), 0)
  const updatedDate = new Date(story.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'visible' }}>
      {/* Status indicator line */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${STATUS_COLORS[story.status]}, transparent)`,
        borderRadius: '12px 12px 0 0',
      }} />

      {story.coverImageUrl && (
        <Box
          component="img"
          src={story.coverImageUrl}
          alt={`${story.title} cover`}
          sx={{
            width: '100%',
            height: 150,
            objectFit: 'cover',
            borderRadius: '8px 8px 0 0',
          }}
        />
      )}

      <CardContent sx={{ flexGrow: 1, pt: story.coverImageUrl ? 2 : 3 }}>
        {/* Header row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Chip
            label={statusCfg.label}
            color={statusCfg.color}
            size="small"
            sx={{ height: 22, fontSize: '0.7rem' }}
          />
          {!isAuthor && (
            <Chip label="Shared" size="small" variant="outlined"
              sx={{ height: 22, fontSize: '0.7rem', borderColor: 'rgba(167,139,250,0.4)', color: 'primary.light' }} />
          )}
        </Box>

        {/* Title */}
        <Typography variant="h6" sx={{
          fontFamily: '"Playfair Display", serif',
          fontWeight: 700, mb: 1, lineHeight: 1.3,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {story.title}
        </Typography>

        {/* Description */}
        {story.description && (
          <Typography variant="body2" color="text.secondary" sx={{
            mb: 2, display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.6,
          }}>
            {story.description}
          </Typography>
        )}

        {/* Stats */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <MenuBook sx={{ fontSize: 14, color: 'primary.light' }} />
            <Typography variant="caption" color="text.secondary">
              {story.chapters.length} {story.chapters.length === 1 ? 'chapter' : 'chapters'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AccessTime sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">{updatedDate}</Typography>
          </Box>
          {wordCount > 0 && (
            <Typography variant="caption" color="text.secondary">{wordCount.toLocaleString()} words</Typography>
          )}
        </Box>

        {/* Author / Shared users */}
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <PersonOutlined sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              {isAuthor ? 'You' : story.author?.username || 'Unknown'}
            </Typography>
          </Box>
          {story.sharedWith?.length > 0 && (
            <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 22, height: 22, fontSize: '0.6rem' } }}>
              {story.sharedWith.map((u) => (
                <Tooltip key={u._id} title={u.username}>
                  <Avatar sx={{ background: 'linear-gradient(135deg, #7c3aed, #f472b6)' }}>
                    {u.username?.[0]?.toUpperCase()}
                  </Avatar>
                </Tooltip>
              ))}
            </AvatarGroup>
          )}
        </Box>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, pt: 0, gap: 0.5 }}>
        <Tooltip title={isAuthor ? 'Edit story' : 'View story'}>
          <IconButton size="small" onClick={() => onEdit(story._id)}
            sx={{ color: 'primary.light', '&:hover': { bgcolor: 'rgba(167,139,250,0.15)' } }}>
            {isAuthor ? <Edit fontSize="small" /> : <Visibility fontSize="small" />}
          </IconButton>
        </Tooltip>
        {isAuthor && (
          <>
            <Tooltip title="Share story">
              <IconButton size="small" onClick={() => onShare(story)}
                sx={{ color: 'info.main', '&:hover': { bgcolor: 'rgba(96,165,250,0.15)' } }}>
                <Share fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete story">
              <IconButton size="small" onClick={() => onDelete(story._id)}
                sx={{ color: 'error.main', '&:hover': { bgcolor: 'rgba(248,113,113,0.15)' } }}>
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        )}
      </CardActions>
    </Card>
  )
}

export default StoryCard
