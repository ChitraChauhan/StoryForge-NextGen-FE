import React, { useEffect, useState, useCallback } from 'react'
import {
  Box, Typography, TextField, Button, IconButton,
  Alert, CircularProgress, Chip, Drawer, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Select, MenuItem, FormControl, InputLabel, Tooltip,
  useMediaQuery, useTheme, Paper, Snackbar
} from '@mui/material'
import {
  ArrowBack, Save, AutoAwesome, PictureAsPdf, Settings,
  Add, Close, Menu as MenuIcon, Share, Image, CloudQueue
} from '@mui/icons-material'
import { useNavigate, useParams } from 'react-router-dom'
import { storyService, Story } from '../services/story.service'
import { exportJobService, ExportJob } from '../services/export-job.service'
import { useAuth } from '../context/AuthContext'
import ChapterList from '../components/ChapterList'
import AIPanel from '../components/AIPanel'
import ShareDialog from '../components/ShareDialog'
import { exportStoryToPDF } from '../utils/PDFExport'
import Navbar from '../components/Navbar'
import { EditorSkeleton } from '../components/LoadingSkeletons'

const DRAWER_WIDTH = 240
const AI_PANEL_WIDTH = 300

const StoryEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const muiTheme = useTheme()
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('lg'))

  const [story, setStory] = useState<Story | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [queueingExport, setQueueingExport] = useState(false)
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([])
  const [error, setError] = useState('')
  const [snack, setSnack] = useState('')

  const [activeChapter, setActiveChapter] = useState(0)
  const [chapterTitle, setChapterTitle] = useState('')
  const [chapterContent, setChapterContent] = useState('')
  const [isDirty, setIsDirty] = useState(false)

  // Sidebar toggles
  const [chapterDrawerOpen, setChapterDrawerOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  // Story metadata edit
  const [storyTitle, setStoryTitle] = useState('')
  const [storyDesc, setStoryDesc] = useState('')
  const [storyStatus, setStoryStatus] = useState('draft')
  const [metaOpen, setMetaOpen] = useState(false)
  const [metaSaving, setMetaSaving] = useState(false)
  const [coverUploading, setCoverUploading] = useState(false)

  // Add chapter dialog
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [addChapterOpen, setAddChapterOpen] = useState(false)

  // Chapter delete confirmation
  const [deleteChapterIndex, setDeleteChapterIndex] = useState<number | null>(null)
  const [deletingChapter, setDeletingChapter] = useState(false)

  const isAuthor = story?.author?._id === user?._id

  useEffect(() => {
    if (!id) return
    const load = async () => {
      setLoading(true)
      try {
        const [s, jobs] = await Promise.all([
          storyService.getOne(id),
          exportJobService.listForStory(id),
        ])
        setStory(s)
        setExportJobs(jobs)
        setStoryTitle(s.title)
        setStoryDesc(s.description || '')
        setStoryStatus(s.status)
        if (s.chapters.length > 0) {
          setChapterTitle(s.chapters[0].title)
          setChapterContent(s.chapters[0].content)
        }
      } catch (e: any) {
        setError(e.response?.data?.error || 'Failed to load story')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const selectChapter = useCallback((index: number) => {
    if (!story) return
    setActiveChapter(index)
    setChapterTitle(story.chapters[index]?.title || '')
    setChapterContent(story.chapters[index]?.content || '')
    setIsDirty(false)
    setChapterDrawerOpen(false)
  }, [story])

  const saveChapter = async () => {
    if (!story || !id) return
    setSaving(true)
    try {
      const updated = await storyService.updateChapter(id, activeChapter, {
        title: chapterTitle,
        content: chapterContent,
      })
      setStory(updated)
      setIsDirty(false)
      setSnack('Chapter saved!')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleAddChapter = async () => {
    if (!newChapterTitle.trim() || !id) return
    try {
      const updated = await storyService.addChapter(id, { title: newChapterTitle })
      setStory(updated)
      const newIndex = updated.chapters.length - 1
      selectChapter(newIndex)
      setNewChapterTitle('')
      setAddChapterOpen(false)
      setSnack('Chapter added!')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to add chapter')
    }
  }

  const handleDeleteChapter = (index: number) => {
    setDeleteChapterIndex(index)
  }

  const confirmDeleteChapter = async () => {
    if (!id || !story || deleteChapterIndex === null) return
    setDeletingChapter(true)

    try {
      const index = deleteChapterIndex
      const updated = await storyService.deleteChapter(id, index)
      setStory(updated)
      setSnack('Chapter deleted')
      setDeleteChapterIndex(null)

      // If we deleted the active chapter or an earlier one, we need to adjust
      if (index === activeChapter) {
        const nextIndex = Math.max(0, index - 1)
        if (updated.chapters.length > 0) {
          selectChapter(nextIndex)
        } else {
          setActiveChapter(0)
          setChapterTitle('')
          setChapterContent('')
        }
      } else if (index < activeChapter) {
        setActiveChapter(activeChapter - 1)
      }
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to delete chapter')
    } finally {
      setDeletingChapter(false)
    }
  }

  const handleSaveMetadata = async () => {
    if (!id) return
    setMetaSaving(true)
    try {
      const updated = await storyService.update(id, {
        title: storyTitle,
        description: storyDesc,
        status: storyStatus,
      } as any)
      setStory({ ...story!, title: updated.title, description: updated.description, status: updated.status })
      setMetaOpen(false)
      setSnack('Story settings saved!')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to save settings')
    } finally {
      setMetaSaving(false)
    }
  }

  const handleExportPDF = async () => {
    if (!story) return
    setExporting(true)
    try {
      const result = await exportStoryToPDF(story)
      const updatedStory = await storyService.uploadPdfExport(
        story._id,
        result.blob,
        result.fileName,
      )
      setStory(updatedStory)
      const latestExport = [...(updatedStory.pdfExports || [])]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]

      if (latestExport?.key) {
        console.info('StoryForge PDF uploaded to S3', {
          bucketPath: latestExport.key,
          url: latestExport.url,
        })
        setSnack(`PDF uploaded to S3: ${latestExport.key}`)
      } else {
        setSnack('PDF downloaded and uploaded successfully.')
      }
    } catch (e: any) {
      setError(e.response?.data?.message || e.response?.data?.error || 'PDF export failed')
    } finally {
      setExporting(false)
    }
  }

  const handleQueueExport = async () => {
    if (!story) return
    setQueueingExport(true)
    try {
      const created = await exportJobService.create(story._id, 'pdf')
      const jobs = await exportJobService.listForStory(story._id)
      setExportJobs(jobs)

      if (created.worker?.action === 'start') {
        setSnack('EC2 export queued. Worker instance is starting.')
      } else if (created.worker?.status === 'worker_ready') {
        setSnack('EC2 export queued. Worker is ready.')
      } else {
        setSnack('EC2 export job created.')
      }
    } catch (e: any) {
      setError(e.response?.data?.message || e.response?.data?.error || 'EC2 export request failed')
    } finally {
      setQueueingExport(false)
    }
  }

  const handleCoverUpload = async (file: File | null) => {
    if (!file || !story) return
    setCoverUploading(true)
    try {
      const updated = await storyService.uploadCover(story._id, file)
      setStory(updated)
      setSnack('Cover image uploaded!')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Cover upload failed')
    } finally {
      setCoverUploading(false)
    }
  }

  const handleApplyImprovement = (text: string) => {
    setChapterContent(text)
    setIsDirty(true)
    setSnack('AI improvement applied — save to keep it')
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navbar />
        <Box sx={{ maxWidth: 900, mx: 'auto', px: 4, py: 5 }}><EditorSkeleton /></Box>
      </Box>
    )
  }

  if (error && !story) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navbar />
        <Box sx={{ maxWidth: 600, mx: 'auto', px: 4, py: 10, textAlign: 'center' }}>
          <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </Box>
      </Box>
    )
  }

  const hasChapters = (story?.chapters?.length || 0) > 0

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Editor toolbar */}
      <Box sx={{
        px: { xs: 2, md: 3 }, py: 1.5,
        display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap',
        borderBottom: '1px solid rgba(167,139,250,0.1)',
        bgcolor: 'rgba(26,16,53,0.6)', backdropFilter: 'blur(10px)',
        position: 'sticky', top: 64, zIndex: 10,
      }}>
        <IconButton size="small" onClick={() => navigate('/dashboard')} sx={{ color: 'text.secondary' }}>
          <ArrowBack fontSize="small" />
        </IconButton>

        {isMobile && (
          <IconButton size="small" onClick={() => setChapterDrawerOpen(true)} sx={{ color: 'primary.light' }}>
            <MenuIcon fontSize="small" />
          </IconButton>
        )}

        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Typography variant="subtitle1" sx={{
            fontFamily: '"Playfair Display", serif', fontWeight: 700,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {story?.title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip label={story?.status} size="small"
              sx={{ height: 18, fontSize: '0.65rem', bgcolor: 'rgba(167,139,250,0.15)', color: 'primary.light' }} />
            <Typography variant="caption" color="text.secondary">
              {story?.chapters.length} {story?.chapters.length === 1 ? 'chapter' : 'chapters'}
            </Typography>
            {isDirty && <Chip label="Unsaved" size="small" color="warning" sx={{ height: 18, fontSize: '0.65rem' }} />}
          </Box>
        </Box>

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {isAuthor && hasChapters && (
            <Tooltip title="Save chapter">
              <Button
                size="small" variant="contained" startIcon={saving ? <CircularProgress size={12} color="inherit" /> : <Save />}
                onClick={saveChapter} disabled={saving}
              >
                Save
              </Button>
            </Tooltip>
          )}
          {isAuthor && (
            <Tooltip title="Story settings">
              <IconButton size="small" onClick={() => setMetaOpen(true)} sx={{ color: 'text.secondary' }}>
                <Settings fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Share story">
            <IconButton size="small" onClick={() => setShareOpen(true)} sx={{ color: 'info.main' }}>
              <Share fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export as PDF">
            <IconButton size="small" onClick={handleExportPDF} disabled={exporting} sx={{ color: 'secondary.light' }}>
              {exporting ? <CircularProgress size={16} /> : <PictureAsPdf fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Queue EC2 export">
            <IconButton size="small" onClick={handleQueueExport} disabled={queueingExport} sx={{ color: 'warning.light' }}>
              {queueingExport ? <CircularProgress size={16} /> : <CloudQueue fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="AI Assistant">
            <IconButton
              size="small"
              onClick={() => isMobile ? setAiDrawerOpen(true) : setAiDrawerOpen(!aiDrawerOpen)}
              sx={{
                color: aiDrawerOpen ? 'primary.light' : 'text.secondary',
                bgcolor: aiDrawerOpen ? 'rgba(167,139,250,0.15)' : 'transparent',
              }}
            >
              <AutoAwesome fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main layout */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        {/* Chapter sidebar — desktop */}
        {!isMobile && (
          <Box sx={{
            width: DRAWER_WIDTH, flexShrink: 0,
            borderRight: '1px solid rgba(167,139,250,0.1)',
            bgcolor: 'rgba(26,16,53,0.4)', overflowY: 'auto',
            height: 'calc(100vh - 128px)', position: 'sticky', top: 128,
          }}>
            <ChapterList
              chapters={story?.chapters || []}
              activeIndex={activeChapter}
              onSelect={selectChapter}
              onAdd={() => setAddChapterOpen(true)}
              onDelete={handleDeleteChapter}
              isAuthor={isAuthor}
            />
          </Box>
        )}

        {/* Chapter sidebar — mobile drawer */}
        <Drawer anchor="left" open={chapterDrawerOpen} onClose={() => setChapterDrawerOpen(false)}
          PaperProps={{ sx: { width: DRAWER_WIDTH } }}>
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" fontWeight={700}>Chapters</Typography>
            <IconButton size="small" onClick={() => setChapterDrawerOpen(false)}><Close /></IconButton>
          </Box>
          <ChapterList
            chapters={story?.chapters || []}
            activeIndex={activeChapter}
            onSelect={selectChapter}
            onAdd={() => { setAddChapterOpen(true); setChapterDrawerOpen(false) }}
            onDelete={handleDeleteChapter}
            isAuthor={isAuthor}
          />
        </Drawer>

        {/* Editor content */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto', minWidth: 0 }}>
          {!hasChapters ? (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <Box sx={{ textAlign: 'center', maxWidth: 400 }}>
                <Typography variant="h5" sx={{ fontFamily: '"Playfair Display", serif', mb: 2 }}>
                  No chapters yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {isAuthor ? 'Add your first chapter to start writing your story.' : 'This story has no chapters yet.'}
                </Typography>
                {isAuthor && (
                  <Button variant="contained" startIcon={<Add />} onClick={() => setAddChapterOpen(true)}>
                    Add First Chapter
                  </Button>
                )}
              </Box>
            </Box>
          ) : (
            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 800, mx: 'auto', width: '100%' }}>
              {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>{error}</Alert>}

              {/* Chapter title */}
              <TextField
                fullWidth value={chapterTitle}
                onChange={(e) => { setChapterTitle(e.target.value); setIsDirty(true) }}
                variant="standard"
                disabled={!isAuthor}
                placeholder="Chapter title…"
                InputProps={{ disableUnderline: false }}
                sx={{
                  mb: 3,
                  '& input': {
                    fontFamily: '"Playfair Display", serif',
                    fontSize: { xs: '1.4rem', md: '1.9rem' },
                    fontWeight: 700,
                    color: 'text.primary',
                  },
                  '& .MuiInput-underline:before': { borderBottomColor: 'rgba(167,139,250,0.2)' },
                  '& .MuiInput-underline:hover:before': { borderBottomColor: 'rgba(167,139,250,0.5)' },
                  '& .MuiInput-underline:after': { borderBottomColor: '#a78bfa' },
                }}
              />

              {/* Chapter content */}
              <TextField
                fullWidth multiline
                value={chapterContent}
                onChange={(e) => { setChapterContent(e.target.value); setIsDirty(true) }}
                disabled={!isAuthor}
                placeholder="Start writing your story here…&#10;&#10;Let your imagination flow. Use the AI Assistant panel to get suggestions, improve your writing, or generate ideas."
                minRows={20}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    fontSize: '1rem', lineHeight: 1.9,
                    fontFamily: '"Inter", sans-serif',
                    '& fieldset': { borderColor: 'rgba(167,139,250,0.1)' },
                    '&:hover fieldset': { borderColor: 'rgba(167,139,250,0.3)' },
                    '&.Mui-focused fieldset': { borderColor: 'rgba(167,139,250,0.5)' },
                  },
                  '& textarea': { color: 'text.primary', lineHeight: 1.9 },
                }}
              />

              {/* Word / char count */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, gap: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  {chapterContent.split(/\s+/).filter(Boolean).length} words
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {chapterContent.length} characters
                </Typography>
              </Box>

              {/* Bottom save bar for mobile */}
              {isAuthor && isDirty && (
                <Paper sx={{
                  position: 'sticky', bottom: 16, mt: 3, p: 2,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  bgcolor: 'rgba(26,16,53,0.95)', border: '1px solid rgba(167,139,250,0.3)',
                  backdropFilter: 'blur(10px)',
                }}>
                  <Typography variant="body2" color="warning.main" sx={{ fontWeight: 600 }}>
                    You have unsaved changes
                  </Typography>
                  <Button variant="contained" size="small" onClick={saveChapter} disabled={saving}
                    startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <Save />}>
                    Save
                  </Button>
                </Paper>
              )}
            </Box>
          )}
        </Box>

        {/* AI Panel — desktop */}
        {!isMobile && aiDrawerOpen && (
          <Box sx={{
            width: AI_PANEL_WIDTH, flexShrink: 0,
            borderLeft: '1px solid rgba(167,139,250,0.1)',
            bgcolor: 'rgba(26,16,53,0.5)', overflowY: 'auto',
            height: 'calc(100vh - 128px)', position: 'sticky', top: 128,
          }}>
            <AIPanel
              chapterContent={chapterContent}
              storyTitle={story?.title}
              onApplyImprovement={isAuthor ? handleApplyImprovement : undefined}
              onApplyIdea={(idea) => {
                setChapterContent((prev) => prev ? prev + '\n\n' + idea : idea)
                setIsDirty(true)
              }}
            />
          </Box>
        )}

        {/* AI Panel — mobile drawer */}
        <Drawer anchor="right" open={aiDrawerOpen && isMobile} onClose={() => setAiDrawerOpen(false)}
          PaperProps={{ sx: { width: AI_PANEL_WIDTH } }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
            <IconButton size="small" onClick={() => setAiDrawerOpen(false)}><Close /></IconButton>
          </Box>
          <AIPanel
            chapterContent={chapterContent}
            storyTitle={story?.title}
            onApplyImprovement={isAuthor ? handleApplyImprovement : undefined}
            onApplyIdea={(idea) => {
              setChapterContent((prev) => prev ? prev + '\n\n' + idea : idea)
              setIsDirty(true)
              setAiDrawerOpen(false)
            }}
          />
        </Drawer>
      </Box>

      {/* Add Chapter Dialog */}
      <Dialog open={addChapterOpen} onClose={() => setAddChapterOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add New Chapter</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth autoFocus label="Chapter Title" value={newChapterTitle}
            onChange={(e) => setNewChapterTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAddChapter() }}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setAddChapterOpen(false)} variant="outlined" size="small">Cancel</Button>
          <Button onClick={handleAddChapter} variant="contained" size="small" disabled={!newChapterTitle.trim()}>
            Add Chapter
          </Button>
        </DialogActions>
      </Dialog>

      {/* Story Metadata Dialog */}
      <Dialog open={metaOpen} onClose={() => setMetaOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Story Settings</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
          <TextField fullWidth label="Title" value={storyTitle} onChange={(e) => setStoryTitle(e.target.value)} />
          <TextField fullWidth multiline rows={3} label="Description" value={storyDesc} onChange={(e) => setStoryDesc(e.target.value)} />
          <Box>
            {story?.coverImageUrl && (
              <Box
                component="img"
                src={story.coverImageUrl}
                alt={`${story.title} cover`}
                sx={{
                  width: '100%',
                  maxHeight: 220,
                  objectFit: 'cover',
                  borderRadius: 1,
                  mb: 1.5,
                  border: '1px solid rgba(167,139,250,0.2)',
                }}
              />
            )}
            <Button
              component="label"
              variant="outlined"
              size="small"
              startIcon={coverUploading ? <CircularProgress size={14} color="inherit" /> : <Image />}
              disabled={coverUploading}
            >
              {story?.coverImageUrl ? 'Change Cover Image' : 'Upload Cover Image'}
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => handleCoverUpload(e.target.files?.[0] || null)}
              />
            </Button>
          </Box>
          {exportJobs.length ? (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Export jobs
              </Typography>
              {exportJobs.slice(0, 5).map((job) => (
                <Box key={job._id} sx={{ mt: 0.75, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
                    <Typography variant="body2">
                      {job.fileName}
                    </Typography>
                    <Chip
                      label={job.status.replace(/_/g, ' ')}
                      size="small"
                      sx={{ textTransform: 'capitalize' }}
                      color={
                        job.status === 'completed'
                          ? 'success'
                          : job.status === 'failed'
                            ? 'error'
                            : 'default'
                      }
                    />
                  </Box>
                  {job.resultUrl ? (
                    <Typography variant="caption">
                      <Box component="a" href={job.resultUrl} target="_blank" rel="noreferrer" sx={{ color: 'primary.light' }}>
                        Open exported file
                      </Box>
                    </Typography>
                  ) : null}
                  {job.errorMessage ? (
                    <Typography variant="caption" color="error.main">
                      {job.errorMessage}
                    </Typography>
                  ) : null}
                </Box>
              ))}
            </Box>
          ) : null}
          {story?.pdfExports?.length ? (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Stored PDF exports
              </Typography>
              {story.pdfExports.slice(-3).reverse().map((pdf) => (
                <Typography key={pdf.key} variant="body2" sx={{ mt: 0.75 }}>
                  <Box component="a" href={pdf.url} target="_blank" rel="noreferrer" sx={{ color: 'primary.light' }}>
                    {pdf.fileName}
                  </Box>
                </Typography>
              ))}
            </Box>
          ) : null}
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select value={storyStatus} onChange={(e) => setStoryStatus(e.target.value)} label="Status">
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="published">Published</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
              <MenuItem value="primary">Primary</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setMetaOpen(false)} variant="outlined" size="small">Cancel</Button>
          <Button onClick={handleSaveMetadata} variant="contained" size="small" disabled={metaSaving}>
            {metaSaving ? <CircularProgress size={16} color="inherit" /> : 'Save Settings'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Share Dialog */}
      <ShareDialog
        open={shareOpen} onClose={() => setShareOpen(false)}
        story={story} onUpdated={(s) => setStory(s)}
      />

      {/* Chapter Delete Confirm */}
      <Dialog open={deleteChapterIndex !== null} onClose={() => setDeleteChapterIndex(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Chapter?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to delete "{deleteChapterIndex !== null && story?.chapters[deleteChapterIndex]?.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteChapterIndex(null)} variant="outlined" size="small">Cancel</Button>
          <Button onClick={confirmDeleteChapter} variant="contained" color="error" size="small" disabled={deletingChapter}>
            {deletingChapter ? <CircularProgress size={16} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={!!snack} autoHideDuration={3000} onClose={() => setSnack('')}
        message={snack}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  )
}

export default StoryEditorPage
