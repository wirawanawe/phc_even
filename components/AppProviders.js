'use client'
import { SessionProvider } from 'next-auth/react'
import { AuthProvider } from '@/contexts/AuthContext'
import { SiteSettingsProvider } from '@/contexts/SiteSettingsContext'

export default function AppProviders({ children }) {
  return (
    <SessionProvider>
      <AuthProvider>
        <SiteSettingsProvider>
          {children}
        </SiteSettingsProvider>
      </AuthProvider>
    </SessionProvider>
  )
}


