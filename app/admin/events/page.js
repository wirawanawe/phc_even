'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/admin/AdminLayout'
import { useAuth } from '@/contexts/AuthContext'

export default function ManageEventsPage() {
  const { isAuthenticated, isAdmin, user } = useAuth()
  const router = useRouter()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    venue: '',
    address: '',
    capacity: '',
    status: 'draft'
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    if (!isAdmin) {
      router.push('/')
      return
    }

    fetchEvents()
  }, [isAuthenticated, isAdmin, router])

  const fetchEvents = async () => {
    setLoading(true)
    setError('')
    try {
      const url = new URL('/api/events', window.location.origin)
      if (statusFilter !== 'all') url.searchParams.append('status', statusFilter)
      if (search) url.searchParams.append('search', search)

      const res = await fetch(url)
      const json = await res.json()
      if (!json.success) {
        throw new Error(json.error || 'Gagal memuat data event')
      }
      setEvents(json.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [statusFilter])

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        event.title?.toLowerCase().includes(search.toLowerCase()) ||
        event.description?.toLowerCase().includes(search.toLowerCase()) ||
        event.venue?.toLowerCase().includes(search.toLowerCase())
      return matchesSearch
    })
  }, [events, search])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const url = editingEvent ? `/api/events/${editingEvent.id}` : '/api/events'
      const method = editingEvent ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          created_by: user?.id,
          capacity: formData.capacity ? parseInt(formData.capacity) : null
        })
      })

      const json = await res.json()
      if (!json.success) {
        throw new Error(json.error || 'Gagal menyimpan event')
      }

      setShowModal(false)
      setEditingEvent(null)
      setFormData({
        title: '',
        description: '',
        start_date: '',
        end_date: '',
        venue: '',
        address: '',
        capacity: '',
        status: 'draft'
      })
      fetchEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (event) => {
    setEditingEvent(event)
    setFormData({
      title: event.title || '',
      description: event.description || '',
      start_date: event.start_date ? event.start_date.slice(0, 16) : '',
      end_date: event.end_date ? event.end_date.slice(0, 16) : '',
      venue: event.venue || '',
      address: event.address || '',
      capacity: event.capacity || '',
      status: event.status || 'draft'
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus event ini?')) return

    try {
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!json.success) {
        throw new Error(json.error || 'Gagal menghapus event')
      }
      fetchEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(price || 0)
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <AdminLayout pageTitle="Manage Events">
        <div className="container">
          <div className="text-center py-5">
            <h3>Access Denied</h3>
            <p>You don't have permission to access this page.</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout pageTitle="Manage Events">
      <section className="admin-events">
        <div className="panel">
          <div className="panel-header">
            <h4 className="m-0">Filters</h4>
            <button className="btn-add" onClick={() => { setEditingEvent(null); setFormData({ title: '', description: '', start_date: '', end_date: '', venue: '', address: '', capacity: '', status: 'draft' }); setShowModal(true) }}>
              <i className="fa fa-plus"></i> Add Event
            </button>
          </div>
          <div className="filters">
            <input
              type="text"
              placeholder="Cari event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger">
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="panel">
          <div className="panel-header">
            <h4 className="m-0">Events List</h4>
          </div>
          <div className="table-responsive">
            <table className="events-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Start Date</th>
                  <th>Venue</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Revenue</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="text-center py-4">Loading events...</div>
                    </td>
                  </tr>
                ) : filteredEvents.length > 0 ? (
                  filteredEvents.map((event) => (
                    <tr key={event.id}>
                      <td>#{event.id}</td>
                      <td><strong>{event.title}</strong></td>
                      <td>{formatDate(event.start_date)}</td>
                      <td>{event.venue || '-'}</td>
                      <td>{event.capacity ? `${event.current_registrations || 0}/${event.capacity}` : '-'}</td>
                      <td>
                        <span className={`status-badge ${event.status}`}>
                          {event.status?.toUpperCase()}
                        </span>
                      </td>
                      <td>{formatPrice(event.total_revenue)}</td>
                      <td>
                        <button className="btn-action edit" onClick={() => handleEdit(event)}>
                          <i className="fa fa-edit"></i>
                        </button>
                        <button className="btn-action delete" onClick={() => handleDelete(event.id)}>
                          <i className="fa fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8}>
                      <div className="text-center py-4">Tidak ada event yang cocok.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingEvent(null) }}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editingEvent ? 'Edit Event' : 'Add New Event'}</h3>
                <button className="modal-close" onClick={() => { setShowModal(false); setEditingEvent(null) }}>
                  <i className="fa fa-times"></i>
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="4"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date *</label>
                    <input
                      type="datetime-local"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date *</label>
                    <input
                      type="datetime-local"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Venue</label>
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows="2"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Capacity</label>
                    <input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); setEditingEvent(null) }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    {editingEvent ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      <style jsx>{`
        .admin-events { }
        .panel { background:#fff; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom:16px; }
        .panel-header{ padding:14px 18px; border-bottom:1px solid #f1f1f1; display:flex; align-items:center; justify-content:space-between; }
        .panel-header h4 { margin: 0; font-size: 15px; font-weight: 600; color: #1a1f3a; }
        .filters{ display:flex; flex-wrap:wrap; gap:10px; padding:14px 18px; }
        .filters input, .filters select{ padding:9px 12px; border:1px solid #e5e7eb; border-radius:8px; min-width:180px; font-size: 13px; }
        .filters input:focus, .filters select:focus{ outline:none; border-color:#4A0AB4; box-shadow:0 0 0 1px rgba(74,10,180,.1); }
        .btn-add { padding: 8px 16px; background: #B20D5D; color: #fff; border: none; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 6px; }
        .btn-add:hover { background: #4A0AB4; }
        .table-responsive{ overflow:auto; }
        .events-table{ width:100%; border-collapse:collapse; }
        .events-table th, .events-table td{ padding:12px 14px; border-bottom:1px solid #f3f3f3; text-align:left; font-size: 13px; }
        .events-table th{ background:#f9fafb; font-weight:600; color:#374151; }
        .status-badge{ padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; }
        .status-badge.draft{ background:#e5e7eb; color:#374151; }
        .status-badge.published{ background:#dcfce7; color:#15803d; }
        .status-badge.cancelled{ background:#fee2e2; color:#b91c1c; }
        .status-badge.completed{ background:#dbeafe; color:#1d4ed8; }
        .btn-action { padding: 6px 10px; border: none; border-radius: 6px; cursor: pointer; margin-right: 6px; }
        .btn-action.edit { background: #dbeafe; color: #1d4ed8; }
        .btn-action.delete { background: #fee2e2; color: #b91c1c; }
        .btn-action:hover { opacity: 0.8; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: #fff; border-radius: 12px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
        .modal-header { padding: 20px; border-bottom: 1px solid #f1f1f1; display: flex; justify-content: space-between; align-items: center; }
        .modal-header h3 { margin: 0; font-size: 18px; font-weight: 600; }
        .modal-close { background: none; border: none; font-size: 20px; cursor: pointer; color: #6c757d; }
        .modal-content form { padding: 20px; }
        .form-group { margin-bottom: 16px; }
        .form-group label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 500; color: #374151; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 9px 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 13px; }
        .form-group input:focus, .form-group textarea:focus, .form-group select:focus { outline: none; border-color: #4A0AB4; box-shadow: 0 0 0 1px rgba(74,10,180,.1); }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .modal-footer { padding-top: 20px; border-top: 1px solid #f1f1f1; display: flex; justify-content: flex-end; gap: 12px; }
        .btn-cancel, .btn-submit { padding: 10px 20px; border: none; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; }
        .btn-cancel { background: #e5e7eb; color: #374151; }
        .btn-submit { background: #B20D5D; color: #fff; }
        .btn-submit:hover { background: #4A0AB4; }
        @media (max-width: 768px) {
          .filters { flex-direction:column; }
          .filters input, .filters select { width:100%; min-width:auto; }
          .form-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </AdminLayout>
  )
}

