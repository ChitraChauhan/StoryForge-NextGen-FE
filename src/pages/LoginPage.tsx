import React, { useState } from 'react'
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Tab, Tabs, Alert, CircularProgress, InputAdornment, IconButton, Divider
} from '@mui/material'
import { Email, Lock, Person, Visibility, VisibilityOff, AutoStories, Phone } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const LoginPage: React.FC = () => {
  const { login, register, requestMobileOtp, loginWithMobileOtp } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPw, setShowPw] = useState(false)

  // OTP State
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password')
  const [otpStep, setOtpStep] = useState<1 | 2>(1)
  const [loginPhone, setLoginPhone] = useState('')
  const [loginOtp, setLoginOtp] = useState('')
  const [devOtp, setDevOtp] = useState('')


  // Login fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPw, setLoginPw] = useState('')

  // Register fields
  const [regEmail, setRegEmail] = useState('')
  const [regUsername, setRegUsername] = useState('')
  const [regPw, setRegPw] = useState('')
  const [regPhone, setRegPhone] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await login(loginEmail, loginPw)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (regPw.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      await register(regEmail, regUsername, regPw, regPhone || undefined)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginPhone) { setError('Phone number is required'); return }
    setLoading(true); setError(''); setDevOtp('')
    try {
      const res = await requestMobileOtp(loginPhone)
      setOtpStep(2)
      if (res.otpCode) setDevOtp(res.otpCode)
    } catch (err: any) {
      console.error('Error requesting OTP:', err)
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginOtp) { setError('OTP is required'); return }
    setLoading(true); setError('')
    try {
      await loginWithMobileOtp(loginPhone, loginOtp)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: 2,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative blobs */}
      <Box sx={{
        position: 'absolute', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
        top: -100, left: -100, pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'absolute', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(244,114,182,0.1) 0%, transparent 70%)',
        bottom: -50, right: -50, pointerEvents: 'none',
      }} />

      <Box sx={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 64, height: 64, borderRadius: 3,
            background: 'linear-gradient(135deg, #7c3aed, #f472b6)',
            boxShadow: '0 8px 32px rgba(124,58,237,0.5)', mb: 2,
          }}>
            <AutoStories sx={{ color: 'white', fontSize: 32 }} />
          </Box>
          <Typography variant="h3" sx={{
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #a78bfa, #f472b6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 0.5,
          }}>
            StoryForge
          </Typography>
          <Typography variant="body2" color="text.secondary">
            AI-powered story creation platform
          </Typography>
        </Box>

        <Card>
          <CardContent sx={{ p: 0 }}>
            <Tabs
              value={tab} onChange={(_, v) => { setTab(v); setError('') }}
              variant="fullWidth"
              sx={{
                borderBottom: '1px solid rgba(167,139,250,0.15)',
                '& .MuiTab-root': { py: 2, fontWeight: 600 },
                '& .Mui-selected': { color: 'primary.light' },
                '& .MuiTabs-indicator': { background: 'linear-gradient(90deg, #7c3aed, #f472b6)' },
              }}
            >
              <Tab label="Sign In" id="tab-login" />
              <Tab label="Create Account" id="tab-register" />
            </Tabs>

            <Box sx={{ p: 3 }}>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              {/* LOGIN */}
              {tab === 0 && (
                <Box>
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <Button
                      variant={loginMethod === 'password' ? 'contained' : 'outlined'}
                      onClick={() => setLoginMethod('password')}
                      fullWidth
                    >
                      Password
                    </Button>
                    <Button
                      variant={loginMethod === 'otp' ? 'contained' : 'outlined'}
                      onClick={() => { setLoginMethod('otp'); setOtpStep(1); setError(''); setDevOtp(''); }}
                      fullWidth
                    >
                      Mobile OTP
                    </Button>
                  </Box>

                  {loginMethod === 'password' ? (
                    <Box component="form" onSubmit={handleLogin}>
                      <TextField
                        fullWidth label="Email" type="email" required
                        value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                        sx={{ mb: 2 }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
                      />
                      <TextField
                        fullWidth label="Password" required
                        type={showPw ? 'text' : 'password'}
                        value={loginPw} onChange={(e) => setLoginPw(e.target.value)}
                        sx={{ mb: 3 }}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><Lock sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment>,
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton size="small" onClick={() => setShowPw(!showPw)} edge="end">
                                {showPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <Button
                        type="submit" fullWidth variant="contained" size="large"
                        disabled={loading}
                        sx={{ py: 1.5 }}
                      >
                        {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
                      </Button>
                    </Box>
                  ) : (
                    <Box component="form" onSubmit={otpStep === 1 ? handleRequestOtp : handleLoginOtp}>
                      {otpStep === 1 ? (
                        <>
                          <TextField
                            fullWidth label="Phone Number" type="tel" required
                            placeholder="+1234567890"
                            value={loginPhone} onChange={(e) => setLoginPhone(e.target.value)}
                            sx={{ mb: 3 }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Phone sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
                          />
                          <Button
                            type="submit" fullWidth variant="contained" size="large"
                            disabled={loading}
                            sx={{ py: 1.5 }}
                          >
                            {loading ? <CircularProgress size={22} color="inherit" /> : 'Send OTP'}
                          </Button>
                        </>
                      ) : (
                        <>
                          <TextField
                            fullWidth label="6-Digit OTP" type="text" required
                            value={loginOtp} onChange={(e) => setLoginOtp(e.target.value)}
                            sx={{ mb: 3 }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
                          />
                          <Button
                            type="submit" fullWidth variant="contained" size="large"
                            disabled={loading}
                            sx={{ py: 1.5 }}
                          >
                            {loading ? <CircularProgress size={22} color="inherit" /> : 'Verify & Login'}
                          </Button>
                          <Button fullWidth onClick={() => { setOtpStep(1); setDevOtp(''); }} sx={{ mt: 1 }}>
                            Back
                          </Button>

                          {devOtp && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                              <strong>Development Only:</strong> Your OTP is <code>{devOtp}</code>
                            </Alert>
                          )}
                        </>
                      )}
                    </Box>
                  )}
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>
                    Don't have an account?{' '}
                    <Box component="span" sx={{ color: 'primary.light', cursor: 'pointer', fontWeight: 600 }}
                      onClick={() => setTab(1)}>
                      Create one
                    </Box>
                  </Typography>
                </Box>
              )}

              {/* REGISTER */}
              {tab === 1 && (
                <Box component="form" onSubmit={handleRegister}>
                  <TextField
                    fullWidth label="Username" required
                    value={regUsername} onChange={(e) => setRegUsername(e.target.value)}
                    sx={{ mb: 2 }}
                    inputProps={{ minLength: 2, maxLength: 50 }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
                  />
                  <TextField
                    fullWidth label="Email" type="email" required
                    value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                    sx={{ mb: 2 }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
                  />
                  <TextField
                    fullWidth label="Phone Number (Optional)" type="tel"
                    placeholder="+1234567890"
                    value={regPhone} onChange={(e) => setRegPhone(e.target.value)}
                    sx={{ mb: 2 }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Phone sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
                  />
                  <TextField
                    fullWidth label="Password" required
                    type={showPw ? 'text' : 'password'}
                    value={regPw} onChange={(e) => setRegPw(e.target.value)}
                    helperText="Minimum 6 characters"
                    sx={{ mb: 3 }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><Lock sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment>,
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setShowPw(!showPw)} edge="end">
                            {showPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button
                    type="submit" fullWidth variant="contained" size="large"
                    disabled={loading} sx={{ py: 1.5 }}
                  >
                    {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
                  </Button>
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>
                    Already have an account?{' '}
                    <Box component="span" sx={{ color: 'primary.light', cursor: 'pointer', fontWeight: 600 }}
                      onClick={() => setTab(0)}>
                      Sign in
                    </Box>
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}

export default LoginPage
