import React, { useEffect, useState } from 'react'
import {
  Box, Typography, TextField, Button, Avatar, Card, CardContent,
  Divider, Alert, CircularProgress, Chip, Grid, Skeleton
} from '@mui/material'
import { Edit, Save, Cancel, Person, Email, CalendarToday } from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/auth.service'
import { storyService } from '../services/story.service'
import Navbar from '../components/Navbar'

const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [username, setUsername] = useState(user?.username || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [profile, setProfile] = useState<any>(null)
  const [storyCount, setStoryCount] = useState(0)
  const [profileLoading, setProfileLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setProfileLoading(true)
      try {
        const [prof, stories] = await Promise.all([
          authService.getProfile(),
          storyService.getAll(1, 1),
        ])
        setProfile(prof)
        setUsername(prof.username)
        setStoryCount(stories.total)
      } catch {
        setError('Failed to load profile')
      } finally {
        setProfileLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async () => {
    if (!username.trim()) { setError('Username cannot be empty'); return }
    setLoading(true); setError(''); setSuccess('')
    try {
      const updated = await authService.updateProfile({ username })
      updateUser({ ...user!, username: updated.username })
      setProfile(updated)
      setEditing(false)
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (e: any) {
      setError(e.response?.data?.error || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  const avatarLetter = (profile?.username || user?.username || 'U')[0].toUpperCase()
  const joinDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—'

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Box sx={{ maxWidth: 800, mx: 'auto', px: { xs: 2, md: 4 }, py: 5 }}>
        <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, mb: 4 }}>
          My Profile
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

        <Grid container spacing={3}>
          {/* Avatar card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ textAlign: 'center', p: 3 }}>
              <Box sx={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 96, height: 96, borderRadius: '50%',
                background: 'linear-gradient(135deg, #7c3aed, #f472b6)',
                boxShadow: '0 8px 32px rgba(124,58,237,0.4)', mb: 2,
              }}>
                <Typography variant="h3" sx={{ color: 'white', fontWeight: 700, lineHeight: 1 }}>
                  {avatarLetter}
                </Typography>
              </Box>
              {profileLoading ? (
                <>
                  <Skeleton width="70%" sx={{ mx: 'auto', mb: 1 }} />
                  <Skeleton width="90%" sx={{ mx: 'auto' }} />
                </>
              ) : (
                <>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {profile?.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{profile?.email}</Typography>
                </>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Stats */}
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.light' }}>
                    {profileLoading ? <Skeleton width={30} sx={{ mx: 'auto' }} /> : storyCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Stories</Typography>
                </Box>
              </Box>
            </Card>
          </Grid>

          {/* Edit card */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Account Details</Typography>
                  {!editing ? (
                    <Button startIcon={<Edit />} size="small" variant="outlined"
                      onClick={() => { setEditing(true); setError('') }}>
                      Edit
                    </Button>
                  ) : (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button startIcon={<Cancel />} size="small" variant="text"
                        onClick={() => { setEditing(false); setUsername(profile?.username || ''); setError('') }}>
                        Cancel
                      </Button>
                      <Button startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Save />}
                        size="small" variant="contained" onClick={handleSave} disabled={loading}>
                        Save
                      </Button>
                    </Box>
                  )}
                </Box>

                {/* Fields */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Person sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Username
                      </Typography>
                    </Box>
                    {editing ? (
                      <TextField
                        fullWidth size="small" value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        inputProps={{ minLength: 2, maxLength: 50 }}
                      />
                    ) : (
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {profileLoading ? <Skeleton width="40%" /> : profile?.username}
                      </Typography>
                    )}
                  </Box>

                  <Divider />

                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Email sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Email
                      </Typography>
                    </Box>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {profileLoading ? <Skeleton width="60%" /> : profile?.email}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">Email cannot be changed</Typography>
                  </Box>

                  <Divider />

                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Member Since
                      </Typography>
                    </Box>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {profileLoading ? <Skeleton width="50%" /> : joinDate}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  )
}

export default ProfilePage
