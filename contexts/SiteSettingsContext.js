'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { settingsDefaultMap } from '@/lib/siteSettingsDefaults'

const SiteSettingsContext = createContext({
  settings: {},
  loading: true,
  error: '',
  getSetting: (key, fallback) => fallback ?? null,
  refresh: async () => {}
})

const cloneDefaultSettings = () => {
  const clone = {}
  Object.entries(settingsDefaultMap).forEach(([key, value]) => {
    clone[key] = typeof value === 'object' && value !== null
      ? JSON.parse(JSON.stringify(value))
      : value
  })
  return clone
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(cloneDefaultSettings)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchSettings = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/settings')
      const json = await response.json()

      if (!json.success) {
        throw new Error(json.error || 'Failed to load settings')
      }

      const merged = cloneDefaultSettings()
      json.data?.forEach((setting) => {
        merged[setting.setting_key] = setting.setting_value
      })
      setSettings(merged)
    } catch (err) {
      console.error('Failed to load site settings:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const value = useMemo(() => {
    const getSetting = (key, fallback = null) => {
      const value = settings[key]
      if (value === undefined || value === null || value === '') {
        return fallback
      }
      return value
    }

    return {
      settings,
      loading,
      error,
      getSetting,
      refresh: fetchSettings
    }
  }, [settings, loading, error])

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext)
}

