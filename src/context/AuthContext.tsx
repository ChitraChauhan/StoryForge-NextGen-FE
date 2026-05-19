import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/auth.service'

interface User {
  _id: string
  email: string
  username: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string, phoneNumber?: string) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
  requestMobileOtp: (phoneNumber: string) => Promise<{ message: string; otpCode?: string }>
  loginWithMobileOtp: (phoneNumber: string, otp: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('sf_token')
    const storedUser = localStorage.getItem('sf_user')
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('sf_token')
        localStorage.removeItem('sf_refresh_token')
        localStorage.removeItem('sf_user')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await authService.login(email, password)
    localStorage.setItem('sf_token', res.access_token)
    localStorage.setItem('sf_refresh_token', res.refresh_token)
    localStorage.setItem('sf_user', JSON.stringify(res.user))
    setToken(res.access_token)
    setUser(res.user)
  }, [])

  const register = useCallback(async (email: string, username: string, password: string, phoneNumber?: string) => {
    const res = await authService.register(email, username, password, phoneNumber)
    localStorage.setItem('sf_token', res.access_token)
    localStorage.setItem('sf_refresh_token', res.refresh_token)
    localStorage.setItem('sf_user', JSON.stringify(res.user))
    setToken(res.access_token)
    setUser(res.user)
  }, [])

  const requestMobileOtp = useCallback(async (phoneNumber: string) => {
    return await authService.requestMobileOtp(phoneNumber)
  }, [])

  const loginWithMobileOtp = useCallback(async (phoneNumber: string, otp: string) => {
    const res = await authService.loginWithMobileOtp(phoneNumber, otp)
    localStorage.setItem('sf_token', res.access_token)
    localStorage.setItem('sf_refresh_token', res.refresh_token)
    localStorage.setItem('sf_user', JSON.stringify(res.user))
    setToken(res.access_token)
    setUser(res.user)
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((updated: User) => {
    setUser(updated)
    localStorage.setItem('sf_user', JSON.stringify(updated))
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser, requestMobileOtp, loginWithMobileOtp }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
