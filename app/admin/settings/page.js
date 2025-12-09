'use client'
import { useEffect, useState } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { predefinedSettings } from '@/lib/siteSettingsDefaults'

const formatLabelFromKey = (key) =>
  key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

const mergeSettingsWithDefaults = (rawSettings) => {
  const map = new Map()
  rawSettings.forEach(setting => {
    map.set(setting.setting_key, { ...setting })
  })

  predefinedSettings.forEach(def => {
    if (map.has(def.key)) {
      const existing = map.get(def.key)
      existing.display_label = def.label
      existing.group = def.group
      existing.setting_type = existing.setting_type || def.type
      existing.description = existing.description || def.description
      if (existing.setting_value === null || existing.setting_value === undefined) {
        existing.setting_value = def.defaultValue
      }
    } else {
      map.set(def.key, {
        id: `virtual-${def.key}`,
        setting_key: def.key,
        setting_value: def.defaultValue,
        setting_type: def.type,
        description: def.description,
        is_public: def.is_public ?? true,
        display_label: def.label,
        group: def.group
      })
    }
  })

  return Array.from(map.values())
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [settings, setSettings] = useState([])
  const [editedSettings, setEditedSettings] = useState({})

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/settings')
      const json = await res.json()

      if (!json.success) {
        throw new Error(json.error || 'Gagal memuat settings')
      }

      const enriched = mergeSettingsWithDefaults(json.data || [])
      setSettings(enriched)
      // Initialize edited settings with current values
      const initial = {}
      enriched.forEach(setting => {
        if (setting.setting_type === 'json') {
          initial[setting.setting_key] = typeof setting.setting_value === 'string'
            ? setting.setting_value
            : JSON.stringify(setting.setting_value, null, 2)
        } else {
          initial[setting.setting_key] = setting.setting_value ?? ''
        }
      })
      setEditedSettings(initial)
    } catch (e) {
      console.error('Error loading settings:', e)
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleChange(key, value) {
    setEditedSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  async function handleSave(key, setting) {
    setSaving(true)
    setError('')
    setSuccess('')
    
    try {
      const value = editedSettings[key]
      let valueToSend = value

      // Handle JSON type settings
      if (setting.setting_type === 'json') {
        try {
          valueToSend = typeof value === 'string' ? JSON.parse(value) : value
        } catch {
          setError(`Invalid JSON format for ${key}`)
          setSaving(false)
          return
        }
      } else if (setting.setting_type === 'number') {
        valueToSend = Number(value) || 0
      } else if (setting.setting_type === 'boolean') {
        valueToSend = Boolean(value)
      }

      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          setting_key: key,
          setting_value: valueToSend,
          setting_type: setting.setting_type,
          description: setting.description,
          is_public: setting.is_public
        })
      })

      const json = await res.json()

      if (!json.success) {
        throw new Error(json.error || 'Gagal menyimpan setting')
      }

      setSuccess(`Setting "${setting.setting_key}" berhasil disimpan!`)
      setTimeout(() => setSuccess(''), 3000)
      
      // Reload settings to get updated values
      await loadSettings()
    } catch (e) {
      console.error('Error saving setting:', e)
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  function renderInput(setting) {
    const storedValue = editedSettings[setting.setting_key]
    const value = storedValue !== undefined ? storedValue : ''
    const key = setting.setting_key

    if (setting.setting_type === 'json') {
      const displayValue = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
      return (
        <textarea
          className="form-control"
          rows="4"
          value={displayValue}
          onChange={(e) => handleChange(key, e.target.value)}
          placeholder={'Masukkan JSON (contoh: {"key": "value"})'}
        />
      )
    } else if (setting.setting_type === 'boolean') {
      return (
        <select
          className="form-control"
          value={value ? 'true' : 'false'}
          onChange={(e) => handleChange(key, e.target.value === 'true')}
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </select>
      )
    } else if (setting.setting_type === 'number') {
      return (
        <input
          type="number"
          className="form-control"
          value={value}
          onChange={(e) => handleChange(key, parseFloat(e.target.value) || 0)}
        />
      )
    } else {
      return (
        <input
          type="text"
          className="form-control"
          value={value}
          onChange={(e) => handleChange(key, e.target.value)}
        />
      )
    }
  }

  // Group settings by category
  const groupedSettings = {
    'Organisasi': [],
    'Kontak': [],
    'Media': [],
    'Website': [],
    'Pembayaran': [],
    'Email': [],
    'Backgrounds': [],
    'Lainnya': []
  }

  settings.forEach(setting => {
    const explicitGroup = setting.group
    if (explicitGroup && groupedSettings[explicitGroup]) {
      groupedSettings[explicitGroup].push(setting)
      return
    }

    if (setting.setting_key.includes('organization')) {
      groupedSettings['Organisasi'].push(setting)
    } else if (setting.setting_key.includes('contact') || setting.setting_key.includes('phone') || setting.setting_key.includes('address')) {
      groupedSettings['Kontak'].push(setting)
    } else if (setting.setting_key.includes('logo') || setting.setting_key.includes('favicon') || setting.setting_key.includes('media')) {
      groupedSettings['Media'].push(setting)
    } else if (setting.setting_key.includes('site') || setting.setting_key.includes('social') || setting.setting_key.includes('map')) {
      groupedSettings['Website'].push(setting)
    } else if (setting.setting_key.includes('payment')) {
      groupedSettings['Pembayaran'].push(setting)
    } else if (setting.setting_key.includes('email') || setting.setting_key.includes('smtp')) {
      groupedSettings['Email'].push(setting)
    } else {
      groupedSettings['Lainnya'].push(setting)
    }
  })

  return (
    <AdminLayout pageTitle="Site Settings">
      <section className="admin-settings">
        

        {error && (
          <div className="alert alert-danger">
            <strong>Error:</strong> {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <strong>Success:</strong> {success}
          </div>
        )}

          {loading ? (
            <div className="text-center py-5">
              <p>Loading settings...</p>
            </div>
          ) : (
            Object.entries(groupedSettings).map(([category, categorySettings]) => {
              if (categorySettings.length === 0) return null
              
              return (
                <div key={category} className="panel">
                  <div className="panel-header">
                    <h4 className="m-0">{category}</h4>
                  </div>
                  <div className="settings-content">
                    {categorySettings.map((setting) => (
                      <div key={setting.id} className="setting-item">
                        <div className="setting-label">
                          <label>{setting.display_label || formatLabelFromKey(setting.setting_key)}</label>
                          {setting.description && (
                            <small className="text-muted d-block">{setting.description}</small>
                          )}
                        </div>
                        <div className="setting-input">
                          {renderInput(setting)}
                        </div>
                        <div className="setting-action">
                          <button
                            className="btn-save"
                            onClick={() => handleSave(setting.setting_key, setting)}
                            disabled={saving}
                          >
                            {saving ? 'Menyimpan...' : 'Simpan'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })
          )}
      </section>

      <style jsx>{`
        .admin-settings { }
        .page-header { margin-bottom: 20px; }
        .page-title { font-size: 24px; font-weight: 700; color: #1a1f3a; margin: 0 0 6px; }
        .page-subtitle { color: #6c757d; margin: 0; font-size: 14px; }
        
        .panel { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,.08); margin-bottom: 16px; }
        .panel-header { padding: 14px 18px; border-bottom: 1px solid #f1f1f1; }
        .panel-header h4 { color: #1a1f3a; font-weight: 600; margin: 0; font-size: 15px; }
        
        .settings-content { padding: 18px; }
        .setting-item { display: grid; grid-template-columns: 1fr 2fr auto; gap: 16px; align-items: start; padding: 16px 0; border-bottom: 1px solid #f0f0f0; }
        .setting-item:last-child { border-bottom: none; }
        
        .setting-label label { font-weight: 600; color: #333; display: block; margin-bottom: 4px; font-size: 14px; }
        .setting-label small { font-size: 12px; color: #6c757d; }
        
        .setting-input { min-width: 0; }
        .form-control { width: 100%; padding: 10px 14px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; }
        .form-control:focus { outline: none; border-color: #B20D5D; }
        
        .setting-action { display: flex; align-items: center; }
        .btn-save { padding: 10px 20px; background: #B20D5D; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; white-space: nowrap; transition: background 0.2s; }
        .btn-save:hover:not(:disabled) { background: #4A0AB4; }
        .btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
        
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }
        .alert-success { background: #d1e7dd; color: #0f5132; border: 1px solid #badbcc; }
        
        @media (max-width: 768px) {
          .setting-item { grid-template-columns: 1fr; gap: 12px; }
          .setting-action { width: 100%; }
          .btn-save { width: 100%; }
          .page-title { font-size: 24px; }
        }
      `}</style>
    </AdminLayout>
  )
}

