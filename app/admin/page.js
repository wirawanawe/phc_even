'use client'
import { useEffect, useState } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboardData, setDashboardData] = useState(null)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/dashboard')
        const json = await res.json()

        if (!json.success) {
          throw new Error(json.error || 'Gagal memuat data dashboard')
        }

        setDashboardData(json.data)
      } catch (e) {
        console.error('Error loading dashboard:', e)
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const formatPrice = (price) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price || 0)
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  return (
    <AdminLayout pageTitle="Dashboard">
      <section className="admin-dashboard">
        

        {error && (
          <div className="alert alert-danger"><strong>Error:</strong> {error}</div>
        )}

        <div className="stats-grid">
          <div className="stats-card">
            <div className="stats-icon primary"><i className="fa fa-money-bill-wave" /></div>
            <div className="stats-content">
              <h3>{dashboardData ? formatPrice(dashboardData.statistics.totalRevenue) : 'Rp 0'}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
          <div className="stats-card">
            <div className="stats-icon success"><i className="fa fa-receipt" /></div>
            <div className="stats-content">
              <h3>{dashboardData?.statistics.totalTransactions || 0}</h3>
              <p>Total Transactions</p>
            </div>
          </div>
          <div className="stats-card">
            <div className="stats-icon warning"><i className="fa fa-ticket-alt" /></div>
            <div className="stats-content">
              <h3>{dashboardData?.statistics.totalTickets || 0}</h3>
              <p>Tickets Sold</p>
            </div>
          </div>
          <div className="stats-card">
            <div className="stats-icon info"><i className="fa fa-users" /></div>
            <div className="stats-content">
              <h3>{dashboardData?.statistics.totalUsers || 0}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stats-card">
            <div className="stats-icon purple"><i className="fa fa-user-check" /></div>
            <div className="stats-content">
              <h3>{dashboardData?.statistics.totalParticipants || 0}</h3>
              <p>Participants</p>
            </div>
          </div>
          <div className="stats-card">
            <div className="stats-icon dark"><i className="fa fa-calendar-alt" /></div>
            <div className="stats-content">
              <h3>{dashboardData?.statistics.totalEvents || 0}</h3>
              <p>Events</p>
            </div>
          </div>
          <div className="stats-card">
            <div className="stats-icon secondary"><i className="fa fa-photo-video" /></div>
            <div className="stats-content">
              <h3>{dashboardData?.statistics.totalMedia || 0}</h3>
              <p>Media Items</p>
            </div>
          </div>
        </div>

         
              <div className="panel">
                <div className="panel-header">
                  <h4 className="m-0">Transaksi Terbaru</h4>
                </div>
                <div className="orders-table-container">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Event</th>
                        <th>Qty</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData?.recentTransactions?.length > 0 ? (
                        dashboardData.recentTransactions.map((t) => (
                          <tr key={t.id}>
                            <td>#{t.id}</td>
                            <td>{t.first_name || '-'} {t.last_name || ''}</td>
                            <td>{t.event_title || '-'}</td>
                            <td>{t.quantity || '-'}</td>
                            <td>{formatPrice(t.total_amount)}</td>
                            <td><span className={`status-badge ${t.payment_status || 'pending'}`}>{(t.payment_status || 'pending').toUpperCase()}</span></td>
                            <td>{t.created_at ? formatDate(t.created_at) : '-'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7}>
                            <div className="no-orders">Belum ada transaksi.</div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            

        {/* Participants Table */}
        <div className="panel">
          <div className="panel-header">
            <h4 className="m-0">Data Peserta Event</h4>
          </div>
          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama Lengkap</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Kota</th>
                  <th>Gender</th>
                  <th>Tanggal Daftar</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData?.recentParticipants?.length > 0 ? (
                  dashboardData.recentParticipants.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td>{p.first_name} {p.last_name}</td>
                      <td>{p.email || '-'}</td>
                      <td>{p.phone || '-'}</td>
                      <td>{p.city || '-'}</td>
                      <td>{p.gender ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1) : '-'}</td>
                      <td>{p.created_at ? formatDate(p.created_at) : '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <div className="no-orders">Belum ada peserta terdaftar.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Events */}
        {dashboardData?.topEvents?.length > 0 && (
          <div className="panel">
            <div className="panel-header">
              <h4 className="m-0">Top Events (Berdasarkan Penjualan Tiket)</h4>
            </div>
            <div className="orders-table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Tanggal</th>
                    <th>Transaksi</th>
                    <th>Tiket Terjual</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.topEvents.map((event) => (
                    <tr key={event.id}>
                      <td><strong>{event.title || 'N/A'}</strong></td>
                      <td>{event.start_date ? formatDate(event.start_date) : '-'}</td>
                      <td>{event.transaction_count || 0}</td>
                      <td>{event.tickets_sold || 0}</td>
                      <td>{formatPrice(event.revenue || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center py-4">Loading...</div>
        )}
      </section>

      <style jsx>{`
        .admin-dashboard { }
        .dashboard-header { margin-bottom: 20px; }
        .dashboard-title { font-size: 24px; font-weight: 700; color: #1a1f3a; margin: 0 0 6px; }
        .dashboard-subtitle { color: #6c757d; margin: 0; font-size: 14px; }
        
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 20px; }
        .stats-card { background:#fff; border-radius:12px; padding:20px; box-shadow:0 2px 8px rgba(0,0,0,.08); display:flex; align-items:center; gap:14px; transition: transform 0.2s, box-shadow 0.2s; }
        .stats-card:hover { transform: translateY(-2px); box-shadow:0 4px 12px rgba(0,0,0,.12); }
        .stats-icon { width:56px; height:56px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#fff; flex-shrink: 0; }
        .stats-icon.primary{ background:#0d6efd; } .stats-icon.success{ background:#198754; } .stats-icon.warning{ background:#fd7e14; }
        .stats-icon.info{ background:#0dcaf0; } .stats-icon.purple{ background:#6f42c1; } .stats-icon.dark{ background:#343a40; }
        .stats-icon.secondary{ background:#6c757d; }
        .stats-icon i{ font-size:22px; }
        .stats-content h3{ font-size:24px; margin:0 0 4px; color:#111; font-weight: 700; }
        .stats-content p{ margin:0; color:#6c757d; font-size: 14px; }

        .dashboard-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 16px; }
        @media (max-width: 1024px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }

        .panel { background:#fff; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom: 16px; }
        .panel-header{ padding:14px 18px; border-bottom:1px solid #f1f1f1; }
        .panel-header h4 { margin: 0; font-size: 15px; font-weight: 600; color: #1a1f3a; }
        .orders-table-container { overflow:auto; }
        .orders-table{ width:100%; border-collapse:collapse; }
        .orders-table th, .orders-table td { padding:12px 14px; border-bottom:1px solid #f3f3f3; text-align:left; font-size: 13px; }
        .orders-table th { background:#f8f9fa; font-weight:600; color:#333; }
        .orders-table tbody tr:hover{ background:#fafafa; }
        .no-orders{ text-align:center; color:#6c757d; padding:24px; }

        .status-badge{ padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; }
        .status-badge.paid, .status-badge.confirmed { background:#d1e7dd; color:#0f5132; }
        .status-badge.pending { background:#fff3cd; color:#664d03; }
        .status-badge.failed, .status-badge.cancelled { background:#f8d7da; color:#842029; }

        .system-status{ list-style:none; padding:12px 16px; margin:0; }
        .system-status li{ display:flex; align-items:center; justify-content:space-between; padding:10px 0; border-bottom:1px dashed #eee; font-size: 14px; }
        .system-status li:last-child{ border-bottom:none; }

        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }

        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: 1fr; }
          .dashboard-title { font-size: 24px; }
        }
      `}</style>
    </AdminLayout>
  )
}

function StatusPill({ ok }) {
  return (
    <span className={`status-pill ${ok ? 'ok' : 'down'}`}>
      <style jsx>{`
        .status-pill{ display:inline-flex; align-items:center; gap:8px; padding:6px 10px; border-radius:999px; font-size:12px; font-weight:600; }
        .status-pill.ok{ background:#d1e7dd; color:#0f5132; }
        .status-pill.down{ background:#f8d7da; color:#842029; }
      `}</style>
      <i className={`fa ${ok ? 'fa-check-circle' : 'fa-times-circle'}`} /> {ok ? 'Operational' : 'Degraded'}
    </span>
  )
}
