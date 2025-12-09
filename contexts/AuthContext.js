'use client'
import { createContext, useContext, useState, useEffect } from 'react'
import { getSession, signOut } from 'next-auth/react'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    async function syncAuth() {
      try {
        const session = await getSession()
        if (!isMounted) return
        if (session?.user) {
          setUser({
            id: session.user.id || 'session',
            email: session.user.email,
            name: session.user.name,
            role: 'user',
            provider: session.provider
          })
          setLoading(false)
          return
        }
        const savedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null
        if (savedUser) {
          setUser(JSON.parse(savedUser))
        } else {
          setUser(null)
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    syncAuth()
    return () => { isMounted = false }
  }, [])

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
    // Clear cart data
    localStorage.removeItem('ticketOrder')
    // Jika sedang menggunakan NextAuth, lakukan signOut agar session terhapus
    try { 
      signOut({ 
        callbackUrl: window.location.origin + '/',
        redirect: true
      }) 
    } catch (e) {
      // Fallback jika NextAuth tidak tersedia
      window.location.href = '/'
    }
  }

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
