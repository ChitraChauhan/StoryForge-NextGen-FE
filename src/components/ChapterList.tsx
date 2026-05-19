import React from 'react'
import {
  Box, List, ListItem, ListItemText, ListItemButton,
  Typography, IconButton, Tooltip, Chip, Button, Divider
} from '@mui/material'
import { Add, Delete } from '@mui/icons-material'
import { Chapter } from '../services/story.service'

interface ChapterListProps {
  chapters: Chapter[]
  activeIndex: number
  onSelect: (index: number) => void
  onAdd: () => void
  onDelete: (index: number) => void
  isAuthor: boolean
}

const ChapterList: React.FC<ChapterListProps> = ({
  chapters, activeIndex, onSelect, onAdd, onDelete, isAuthor,
}) => {
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{
        p: 2, borderBottom: '1px solid rgba(167,139,250,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.light' }}>
          Chapters
        </Typography>
        <Chip label={chapters.length} size="small"
          sx={{ height: 20, bgcolor: 'rgba(167,139,250,0.15)', color: 'primary.light', fontSize: '0.7rem' }} />
      </Box>

      {/* Chapter list */}
      <List dense sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
        {chapters.length === 0 && (
          <Box sx={{ px: 2, py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              No chapters yet
            </Typography>
            {isAuthor && (
              <Typography variant="caption" color="text.secondary">
                Click "Add Chapter" to start writing
              </Typography>
            )}
          </Box>
        )}
        {chapters.map((chapter, index) => (
          <ListItem
            key={index}
            disablePadding
            sx={{ mb: 0.3 }}
            secondaryAction={
              isAuthor ? (
                <Tooltip title="Delete chapter">
                  <IconButton
                    size="small"
                    onClick={(e) => { e.stopPropagation(); onDelete(index) }}
                    sx={{
                      opacity: 0, transition: 'opacity 0.2s',
                      color: 'error.main',
                      '.MuiListItem-root:hover &': { opacity: 1 },
                    }}
                  >
                    <Delete sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              ) : undefined
            }
          >
            <ListItemButton
              selected={activeIndex === index}
              onClick={() => onSelect(index)}
              sx={{
                borderRadius: 2, mx: 1, py: 1,
                '&.Mui-selected': {
                  bgcolor: 'rgba(167,139,250,0.15)',
                  borderLeft: '3px solid #a78bfa',
                  pl: '9px',
                },
                '&.Mui-selected:hover': { bgcolor: 'rgba(167,139,250,0.2)' },
                '&:hover': { bgcolor: 'rgba(167,139,250,0.08)' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', overflow: 'hidden' }}>
                <Typography variant="caption" sx={{
                  color: activeIndex === index ? 'primary.light' : 'text.secondary',
                  fontWeight: 700, minWidth: 20, flexShrink: 0,
                }}>
                  {String(index + 1).padStart(2, '0')}
                </Typography>
                <Box sx={{ overflow: 'hidden', flexGrow: 1 }}>
                  <Typography variant="body2" sx={{
                    fontWeight: activeIndex === index ? 700 : 400,
                    color: activeIndex === index ? 'text.primary' : 'text.secondary',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    fontSize: '0.82rem',
                  }}>
                    {chapter.title || `Chapter ${index + 1}`}
                  </Typography>
                  {chapter.content && (
                    <Typography variant="caption" color="text.secondary" sx={{
                      display: 'block',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      fontSize: '0.7rem',
                    }}>
                      {chapter.content.replace(/<[^>]*>/g, '').substring(0, 40)}…
                    </Typography>
                  )}
                </Box>
              </Box>
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Add Chapter button */}
      {isAuthor && (
        <Box sx={{ p: 1.5, borderTop: '1px solid rgba(167,139,250,0.1)' }}>
          <Button
            fullWidth variant="outlined" size="small"
            startIcon={<Add />} onClick={onAdd}
            sx={{ borderStyle: 'dashed', borderColor: 'rgba(167,139,250,0.3)', color: 'text.secondary',
              '&:hover': { borderColor: 'primary.light', color: 'primary.light', bgcolor: 'rgba(167,139,250,0.08)' } }}
          >
            Add Chapter
          </Button>
        </Box>
      )}
    </Box>
  )
}

export default ChapterList
