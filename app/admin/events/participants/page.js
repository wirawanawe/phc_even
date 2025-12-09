'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/admin/AdminLayout'
import { useAuth } from '@/contexts/AuthContext'

export default function EventParticipantsPage() {
  const { isAuthenticated, isAdmin } = useAuth()
  const router = useRouter()
  const [participants, setParticipants] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('all')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    if (!isAdmin) {
      router.push('/')
      return
    }

    fetchData()
  }, [isAuthenticated, isAdmin, router])

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      // Fetch participants
      const participantsRes = await fetch('/api/participants')
      const participantsJson = await participantsRes.json()
      
      // Fetch events
      const eventsRes = await fetch('/api/events')
      const eventsJson = await eventsRes.json()

      if (!participantsJson.success) {
        throw new Error(participantsJson.error || 'Gagal memuat data peserta')
      }

      if (!eventsJson.success) {
        throw new Error(eventsJson.error || 'Gagal memuat data event')
      }

      setParticipants(participantsJson.data || [])
      setEvents(eventsJson.data || [])

      // Fetch transactions to get event_id for each participant
      const transactionsRes = await fetch('/api/transactions')
      const transactionsJson = await transactionsRes.json()
      
      if (transactionsJson.success) {
        const transactions = transactionsJson.data || []
        const participantEventMap = {}
        
        transactions.forEach(t => {
          if (t.participant_id) {
            participantEventMap[t.participant_id] = t.event_id
          }
        })

        // Enhance participants with event info
        const enhancedParticipants = (participantsJson.data || []).map(p => {
          const eventId = participantEventMap[p.id]
          const event = (eventsJson.data || []).find(e => e.id === eventId)
          return {
            ...p,
            event_id: eventId,
            event_title: event?.title || '-'
          }
        })

        setParticipants(enhancedParticipants)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      const matchesSearch =
        p.first_name?.toLowerCase().includes(search.toLowerCase()) ||
        p.last_name?.toLowerCase().includes(search.toLowerCase()) ||
        p.email?.toLowerCase().includes(search.toLowerCase()) ||
        p.phone?.toLowerCase().includes(search.toLowerCase())
      
      const matchesEvent = eventFilter === 'all' || p.event_id?.toString() === eventFilter

      return matchesSearch && matchesEvent
    })
  }, [participants, search, eventFilter])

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

  if (!isAuthenticated || !isAdmin) {
    return (
      <AdminLayout pageTitle="Event Participants">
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
    <AdminLayout pageTitle="Event Participants">
      <section className="admin-participants">
        <div className="panel">
          <div className="panel-header">
            <h4 className="m-0">Filters</h4>
          </div>
          <div className="filters">
            <input
              type="text"
              placeholder="Cari nama, email, atau phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
              <option value="all">Semua Event</option>
              {events.map((event) => (
                <option key={event.id} value={event.id.toString()}>
                  {event.title}
                </option>
              ))}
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
            <h4 className="m-0">Participants List</h4>
          </div>
          <div className="table-responsive">
            <table className="participants-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Event</th>
                  <th>Registered At</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="text-center py-4">Loading participants...</div>
                    </td>
                  </tr>
                ) : filteredParticipants.length > 0 ? (
                  filteredParticipants.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td><strong>{p.first_name} {p.last_name}</strong></td>
                      <td>{p.email || '-'}</td>
                      <td>{p.phone || '-'}</td>
                      <td>{p.city || '-'}</td>
                      <td>{p.event_title || '-'}</td>
                      <td>{formatDate(p.created_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <div className="text-center py-4">Tidak ada peserta yang cocok.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <style jsx>{`
        .admin-participants { }
        .panel { background:#fff; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom:16px; }
        .panel-header{ padding:14px 18px; border-bottom:1px solid #f1f1f1; display:flex; align-items:center; justify-content:space-between; }
        .panel-header h4 { margin: 0; font-size: 15px; font-weight: 600; color: #1a1f3a; }
        .filters{ display:flex; flex-wrap:wrap; gap:10px; padding:14px 18px; }
        .filters input, .filters select{ padding:9px 12px; border:1px solid #e5e7eb; border-radius:8px; min-width:180px; font-size: 13px; }
        .filters input:focus, .filters select:focus{ outline:none; border-color:#4A0AB4; box-shadow:0 0 0 1px rgba(74,10,180,.1); }
        .table-responsive{ overflow:auto; }
        .participants-table{ width:100%; border-collapse:collapse; }
        .participants-table th, .participants-table td{ padding:12px 14px; border-bottom:1px solid #f3f3f3; text-align:left; font-size: 13px; }
        .participants-table th{ background:#f9fafb; font-weight:600; color:#374151; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }
        @media (max-width: 768px) {
          .filters { flex-direction:column; }
          .filters input, .filters select { width:100%; min-width:auto; }
        }
      `}</style>
    </AdminLayout>
  )
}

