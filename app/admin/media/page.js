'use client'

import { useEffect, useMemo, useState } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'

export default function MediaLibraryPage() {
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sectionFilter, setSectionFilter] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const fetchMedia = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/media')
        const json = await res.json()
        if (!json.success) {
          throw new Error(json.error || 'Gagal memuat media')
        }
        setMediaItems(json.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMedia()
  }, [])

  const filteredMedia = useMemo(() => {
    return mediaItems.filter((item) => {
      const matchesType = typeFilter === 'all' || item.media_type === typeFilter
      const matchesSection = sectionFilter === 'all' || item.page_section === sectionFilter
      const matchesSearch =
        item.title?.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.file_name.toLowerCase().includes(search.toLowerCase())
      return matchesType && matchesSection && matchesSearch
    })
  }, [mediaItems, typeFilter, sectionFilter, search])

  const uniqueSections = Array.from(new Set(mediaItems.map((item) => item.page_section).filter(Boolean)))

  return (
    <AdminLayout pageTitle="Media Library">
      <section className="media-library">
        

        <div className="panel">
            <div className="panel-header">
              <h4 className="m-0">Filters</h4>
            </div>
            <div className="filters">
              <input
                type="text"
                placeholder="Cari judul atau nama file..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">Semua Tipe</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="document">Document</option>
                <option value="audio">Audio</option>
              </select>
              <select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
                <option value="all">Semua Section</option>
                {uniqueSections.map((section) => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
            </div>
          </div>

        {error && (
          <div className="alert alert-danger">
            <strong>Error:</strong> {error}
          </div>
        )}

          <div className="media-grid">
            {loading ? (
              <div className="text-center py-5 w-100">Loading media...</div>
            ) : filteredMedia.length > 0 ? (
              filteredMedia.map((item) => (
                <div className="media-card" key={item.id}>
                  <div className="media-preview">
                    {item.media_type === 'image' ? (
                      <img src={item.file_path} alt={item.title || item.file_name} />
                    ) : (
                      <div className="media-placeholder">
                        <i className="fa fa-file"></i>
                        <span>{item.media_type}</span>
                      </div>
                    )}
                  </div>
                  <div className="media-content">
                    <h5>{item.title || item.original_name}</h5>
                    <p className="media-meta">
                      <span>{item.media_type}</span>
                      {item.page_section && <span>{item.page_section}</span>}
                    </p>
                    {item.description && <p className="media-description">{item.description}</p>}
                    <div className="media-actions">
                      <button onClick={() => navigator.clipboard.writeText(item.file_path)}>
                        <i className="fa fa-copy"></i> Copy URL
                      </button>
                      {item.file_path?.startsWith('http') && (
                        <a href={item.file_path} target="_blank" rel="noreferrer">
                          <i className="fa fa-external-link-alt"></i> Open
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-5 w-100">Belum ada media yang cocok.</div>
            )}
          </div>
      </section>

      <style jsx>{`
        .media-library { }
        .page-header { margin-bottom: 20px; }
        .page-title { font-size: 24px; font-weight: 700; color: #1a1f3a; margin: 0 0 6px; }
        .page-subtitle { color: #6c757d; margin: 0; font-size: 14px; }
        .panel { background:#fff; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom: 16px; }
        .panel-header{ padding:14px 18px; border-bottom:1px solid #f1f1f1; }
        .panel-header h4 { margin: 0; font-size: 16px; font-weight: 600; color: #1a1f3a; }
        .filters{ display:flex; flex-wrap:wrap; gap:10px; padding:14px 18px; }
        .filters input, .filters select{ padding:9px 12px; border:1px solid #e5e7eb; border-radius:8px; min-width:180px; font-size: 13px; }
        .filters input:focus, .filters select:focus{ outline:none; border-color:#4A0AB4; box-shadow:0 0 0 1px rgba(74,10,180,.1); }
        .media-grid{ display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:16px; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }
        .media-card{ background:#fff; border-radius:14px; box-shadow:0 2px 8px rgba(0,0,0,.08); overflow:hidden; display:flex; flex-direction:column; transition: transform 0.2s, box-shadow 0.2s; }
        .media-card:hover{ transform: translateY(-2px); box-shadow:0 4px 12px rgba(0,0,0,.12); }
        .media-preview{ position:relative; padding-top:56%; background:#0f172a; }
        .media-preview img{ position:absolute; top:0; left:0; width:100%; height:100%; object-fit:cover; }
        .media-placeholder{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#fff; gap:8px; font-weight:600; text-transform:uppercase; letter-spacing:.1em; }
        .media-content{ padding:18px; display:flex; flex-direction:column; gap:10px; }
        .media-content h5{ margin:0; font-size:16px; color:#0f172a; }
        .media-meta{ display:flex; gap:8px; flex-wrap:wrap; font-size:12px; text-transform:uppercase; letter-spacing:.08em; color:#64748b; }
        .media-meta span{ background:#f1f5f9; padding:4px 10px; border-radius:999px; }
        .media-description{ font-size:14px; color:#475569; margin:0; }
        .media-actions{ display:flex; gap:10px; flex-wrap:wrap; }
        .media-actions button,
        .media-actions a{ flex:1; text-align:center; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; background:#fff; color:#0f172a; font-size:14px; font-weight:600; cursor:pointer; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:6px; transition:background .2s ease; }
        .media-actions button:hover,
        .media-actions a:hover{ background:#f8fafc; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }
        @media (max-width: 768px) {
          .filters { flex-direction:column; }
          .filters input, .filters select { width:100%; min-width:auto; }
          .page-title { font-size: 24px; }
        }
      `}</style>
    </AdminLayout>
  )
}

