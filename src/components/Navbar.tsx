import React, { useEffect, useState } from 'react'
import {
  AppBar, Toolbar, Typography, Box, Button, IconButton,
  Avatar, Menu, MenuItem, Divider, Tooltip, useMediaQuery, useTheme,
  Drawer, List, ListItem, ListItemIcon, ListItemText, Badge,
  CircularProgress
} from '@mui/material'
import {
  AutoStories, Dashboard, Add, Person, Logout, Menu as MenuIcon,
  AutoAwesome, NotificationsNone, DoneAll, ClearAll
} from '@mui/icons-material'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { notificationService, NotificationItem } from '../services/notification.service'

const Navbar: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const muiTheme = useTheme()
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'))
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [notificationsAnchor, setNotificationsAnchor] = useState<null | HTMLElement>(null)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unread, setUnread] = useState(0)
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const refreshUnreadCount = async () => {
    try {
      const count = await notificationService.unreadCount()
      setUnread(count)
    } catch {
      // Ignore transient notification polling failures.
    }
  }

  const refreshNotifications = async () => {
    setNotificationsLoading(true)
    try {
      const res = await notificationService.getAll(1, 10)
      setNotifications(res.notifications)
      setUnread(res.unread)
    } catch {
      setNotifications([])
    } finally {
      setNotificationsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) return
    refreshUnreadCount()
    const intervalId = window.setInterval(refreshUnreadCount, 15000)

    const handleFocus = () => refreshUnreadCount()
    window.addEventListener('focus', handleFocus)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', handleFocus)
    }
  }, [user])

  const handleLogout = () => {
    logout()
    navigate('/login')
    setAnchorEl(null)
  }

  const navItems = [
    { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { label: 'New Story', icon: <Add />, path: '/stories/new' },
    { label: 'Profile', icon: <Person />, path: '/profile' },
  ]

  const openNotifications = async (event: React.MouseEvent<HTMLElement>) => {
    setNotificationsAnchor(event.currentTarget)
    refreshNotifications()
  }

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (!notification.readAt) {
      try {
        await notificationService.markRead(notification._id)
        setUnread((value) => Math.max(0, value - 1))
        setNotifications((items) =>
          items.map((item) =>
            item._id === notification._id
              ? { ...item, readAt: new Date().toISOString() }
              : item,
          ),
        )
      } catch {
        // Best-effort read receipts should not block navigation.
      }
    }
    setNotificationsAnchor(null)
    if (notification.story?._id) navigate(`/stories/${notification.story._id}/edit`)
  }

  const markAllNotificationsRead = async () => {
    try {
      await notificationService.markAllRead()
      setUnread(0)
      setNotifications((items) =>
        items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })),
      )
    } catch {
      // Keep the menu usable even when the read receipt request fails.
    }
  }

  const clearNotifications = async () => {
    try {
      await notificationService.clearAll()
      setNotifications([])
      setUnread(0)
    } catch {
      // Keep existing notifications visible if the clear request fails.
    }
  }

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
        {/* Logo */}
        <Box
          onClick={() => navigate('/dashboard')}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', mr: 4 }}
        >
          <Box sx={{
            background: 'linear-gradient(135deg, #7c3aed, #f472b6)',
            borderRadius: '10px',
            p: 0.8,
            display: 'flex',
            alignItems: 'center',
            boxShadow: '0 4px 15px rgba(124,58,237,0.5)',
          }}>
            <AutoStories sx={{ color: 'white', fontSize: 22 }} />
          </Box>
          <Typography variant="h6" sx={{
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #a78bfa, #f472b6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.5px',
          }}>
            StoryForge
          </Typography>
        </Box>

        {/* Desktop Nav */}
        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                startIcon={item.icon}
                variant={location.pathname === item.path ? 'contained' : 'text'}
                size="small"
                sx={{
                  color: location.pathname === item.path ? 'primary.contrastText' : 'text.secondary',
                  '&:hover': { color: 'primary.light' },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        )}

        <Box sx={{ flexGrow: isMobile ? 1 : 0 }} />

        {/* AI Badge */}
        {!isMobile && (
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 0.5, mr: 2,
            px: 1.5, py: 0.5, borderRadius: 20,
            background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(244,114,182,0.2))',
            border: '1px solid rgba(167,139,250,0.3)',
          }}>
            <AutoAwesome sx={{ fontSize: 14, color: 'primary.light' }} />
            <Typography variant="caption" sx={{ color: 'primary.light', fontWeight: 600 }}>
              AI Powered
            </Typography>
          </Box>
        )}

        {/* User Avatar */}
        {user && (
          <>
            <Tooltip title="Notifications">
              <IconButton onClick={openNotifications} sx={{ mr: 1, color: 'text.secondary' }}>
                <Badge badgeContent={unread} color="secondary" max={99}>
                  <NotificationsNone />
                </Badge>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={notificationsAnchor}
              open={Boolean(notificationsAnchor)}
              onClose={() => setNotificationsAnchor(null)}
              PaperProps={{ sx: { width: 360, maxWidth: 'calc(100vw - 24px)', mt: 1 } }}
            >
              <Box sx={{ px: 2, py: 1.25, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, flex: 1 }}>
                  Notifications
                </Typography>
                {unread > 0 && (
                  <Tooltip title="Mark all read">
                    <IconButton size="small" onClick={markAllNotificationsRead}>
                      <DoneAll fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {notifications.length > 0 && (
                  <Tooltip title="Clear notifications">
                    <IconButton size="small" onClick={clearNotifications}>
                      <ClearAll fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Divider />
              {notificationsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : notifications.length === 0 ? (
                <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No notifications yet
                  </Typography>
                </Box>
              ) : (
                notifications.map((notification) => (
                  <MenuItem
                    key={notification._id}
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      alignItems: 'flex-start',
                      gap: 1.25,
                      py: 1.25,
                      whiteSpace: 'normal',
                      bgcolor: notification.readAt ? 'transparent' : 'rgba(167,139,250,0.1)',
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: notification.readAt ? 'transparent' : 'secondary.main',
                        mt: 0.8,
                        flex: '0 0 auto',
                      }}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {notification.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {notification.message}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))
              )}
            </Menu>
            <Tooltip title={user.username}>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
                <Avatar sx={{
                  width: 36, height: 36,
                  background: 'linear-gradient(135deg, #7c3aed, #f472b6)',
                  fontSize: 14, fontWeight: 700,
                  boxShadow: '0 2px 10px rgba(124,58,237,0.4)',
                }}>
                  {user.username?.[0]?.toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { minWidth: 180, mt: 1 } }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{user.username}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null) }}>
                <Person fontSize="small" sx={{ mr: 1 }} /> Profile
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                <Logout fontSize="small" sx={{ mr: 1 }} /> Logout
              </MenuItem>
            </Menu>
          </>
        )}

        {/* Mobile Hamburger */}
        {isMobile && (
          <IconButton onClick={() => setDrawerOpen(true)} sx={{ ml: 1 }}>
            <MenuIcon />
          </IconButton>
        )}

        {/* Mobile Drawer */}
        <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <Box sx={{ width: 240, pt: 2 }}>
            <Box sx={{ px: 2, pb: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{user?.username}</Typography>
              <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
            </Box>
            <Divider />
            <List>
              {navItems.map((item) => (
                <ListItem
                  key={item.path}
                  onClick={() => { navigate(item.path); setDrawerOpen(false) }}
                  sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'rgba(167,139,250,0.1)' } }}
                >
                  <ListItemIcon sx={{ color: 'primary.light', minWidth: 36 }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItem>
              ))}
              <Divider sx={{ my: 1 }} />
              <ListItem onClick={handleLogout} sx={{ cursor: 'pointer', color: 'error.main' }}>
                <ListItemIcon sx={{ color: 'error.main', minWidth: 36 }}><Logout /></ListItemIcon>
                <ListItemText primary="Logout" />
              </ListItem>
            </List>
          </Box>
        </Drawer>
      </Toolbar>
    </AppBar>
  )
}

export default Navbar
