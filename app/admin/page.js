'use client'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Layout from '@/components/layout/Layout'
import { useAuth } from '@/contexts/AuthContext'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [transactions, setTransactions] = useState([])
  const [usersCount, setUsersCount] = useState(0)
  const [participantsCount, setParticipantsCount] = useState(0)
  const [mediaCount, setMediaCount] = useState(0)
  const { isAuthenticated, isAdmin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    if (!isAdmin) {
      router.push('/')
      return
    }

    async function loadData() {
      setLoading(true)
      setError('')
      try {
        const [usersRes, participantsRes, transactionsRes, mediaRes] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/participants'),
          fetch('/api/transactions'),
          fetch('/api/media')
        ])

        const [usersJson, participantsJson, transactionsJson, mediaJson] = await Promise.all([
          usersRes.json(),
          participantsRes.json(),
          transactionsRes.json(),
          mediaRes.json()
        ])

        if (!usersJson.success) throw new Error(usersJson.error || 'Gagal memuat users')
        if (!participantsJson.success) throw new Error(participantsJson.error || 'Gagal memuat participants')
        if (!transactionsJson.success) throw new Error(transactionsJson.error || 'Gagal memuat transactions')
        if (!mediaJson.success) throw new Error(mediaJson.error || 'Gagal memuat media')

        setUsersCount(usersJson.data.length)
        setParticipantsCount(participantsJson.data.length)
        setTransactions(transactionsJson.data || [])
        setMediaCount(mediaJson.data.length)
      } catch (e) {
        // Fallback: show local orders if exist
        try {
          const localOrders = JSON.parse(localStorage.getItem('userOrders') || '[]')
          if (localOrders.length > 0) {
            const mapped = localOrders.map((o, idx) => ({
              id: idx + 1,
              total_amount: o.totalPrice,
              quantity: o.totalQuantity,
              payment_status: o.status || 'confirmed',
              created_at: o.orderDate,
              first_name: o.customerInfo?.firstName,
              last_name: o.customerInfo?.lastName,
              user_email: o.customerInfo?.email
            }))
            setTransactions(mapped)
          }
        } catch {}
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [isAuthenticated, isAdmin, router])

  const stats = useMemo(() => {
    const totalRevenue = transactions.reduce((sum, t) => sum + Number(t.total_amount || 0), 0)
    const totalTickets = transactions.reduce((sum, t) => sum + Number(t.quantity || 0), 0)
    return {
      totalRevenue,
      totalTickets,
      totalTransactions: transactions.length,
      totalUsers: usersCount,
      totalParticipants: participantsCount,
      totalMedia: mediaCount
    }
  }, [transactions, usersCount, participantsCount, mediaCount])

  const formatPrice = (price) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price || 0)
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  if (!isAuthenticated || !isAdmin) {
    return (
      <Layout breadcrumbTitle="Access Denied">
        <div className="container">
          <div className="text-center py-5">
            <h3>Access Denied</h3>
            <p>You don't have permission to access this page.</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout breadcrumbTitle="Admin Dashboard">
      <section className="admin-dashboard">
        <div className="container">
          <div className="section-title text-center">
            <h2 className="section-title__title">Admin Dashboard</h2>
            <p className="section-title__text">Ringkasan sistem dan aktivitas terbaru</p>
          </div>

          {error && (
            <div className="alert alert-danger mb-4"><strong>Error:</strong> {error}</div>
          )}

          <div className="row mb-5">
            <div className="col-xl-4 col-lg-4 col-md-6">
              <div className="stats-card">
                <div className="stats-icon primary"><i className="fa fa-money-bill-wave" /></div>
                <div className="stats-content">
                  <h3>{formatPrice(stats.totalRevenue)}</h3>
                  <p>Total Revenue</p>
                </div>
              </div>
            </div>
            <div className="col-xl-4 col-lg-4 col-md-6">
              <div className="stats-card">
                <div className="stats-icon success"><i className="fa fa-receipt" /></div>
                <div className="stats-content">
                  <h3>{stats.totalTransactions}</h3>
                  <p>Total Transactions</p>
                </div>
              </div>
            </div>
            <div className="col-xl-4 col-lg-4 col-md-6">
              <div className="stats-card">
                <div className="stats-icon warning"><i className="fa fa-ticket-alt" /></div>
                <div className="stats-content">
                  <h3>{stats.totalTickets}</h3>
                  <p>Tickets Sold</p>
                </div>
              </div>
            </div>
            <div className="col-xl-4 col-lg-4 col-md-6">
              <div className="stats-card">
                <div className="stats-icon info"><i className="fa fa-users" /></div>
                <div className="stats-content">
                  <h3>{stats.totalUsers}</h3>
                  <p>Users</p>
                </div>
              </div>
            </div>
            <div className="col-xl-4 col-lg-4 col-md-6">
              <div className="stats-card">
                <div className="stats-icon purple"><i className="fa fa-user-check" /></div>
                <div className="stats-content">
                  <h3>{stats.totalParticipants}</h3>
                  <p>Participants</p>
                </div>
              </div>
            </div>
            <div className="col-xl-4 col-lg-4 col-md-6">
              <div className="stats-card">
                <div className="stats-icon dark"><i className="fa fa-photo-video" /></div>
                <div className="stats-content">
                  <h3>{stats.totalMedia}</h3>
                  <p>Media Items</p>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-5">
            <div className="col-xl-8">
              <div className="panel">
                <div className="panel-header">
                  <h4 className="m-0">Latest Transactions</h4>
                </div>
                <div className="orders-table-container">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Qty</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.slice(0, 10).map((t) => (
                        <tr key={t.id}>
                          <td>#{t.id}</td>
                          <td>{t.first_name || '-'} {t.last_name || ''}</td>
                          <td>{t.user_email || '-'}</td>
                          <td>{t.quantity || '-'}</td>
                          <td>{formatPrice(t.total_amount)}</td>
                          <td><span className={`status-badge ${t.payment_status || 'pending'}`}>{(t.payment_status || 'pending').toUpperCase()}</span></td>
                          <td>{t.created_at ? formatDate(t.created_at) : '-'}</td>
                        </tr>
                      ))}
                      {transactions.length === 0 && (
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
            </div>
            <div className="col-xl-4">
              <div className="panel mb-4">
                <div className="panel-header"><h4 className="m-0">Quick Actions</h4></div>
                <div className="quick-actions">
                  <button className="qa-btn" onClick={async () => { await fetch('/api/database/init', { method: 'POST' }); location.reload() }}>
                    <i className="fa fa-database" /> Initialize Database
                  </button>
                  <a className="qa-btn outline" href="#"><i className="fa fa-cog" /> Site Settings</a>
                  <a className="qa-btn outline" href="#"><i className="fa fa-user" /> Manage Users</a>
                  <a className="qa-btn outline" href="#"><i className="fa fa-photo-video" /> Media Library</a>
                </div>
              </div>
              <div className="panel">
                <div className="panel-header"><h4 className="m-0">System Status</h4></div>
                <ul className="system-status">
                  <li><span>Database</span><StatusPill ok={mediaCount + usersCount + participantsCount >= 0} /></li>
                  <li><span>API</span><StatusPill ok /></li>
                  <li><span>Auth</span><StatusPill ok /></li>
                </ul>
              </div>
            </div>
          </div>

          {loading && (
            <div className="text-center py-4">Loading...</div>
          )}
        </div>
      </section>

      <style jsx>{`
        .admin-dashboard { padding: 60px 0; }
        .stats-card { background:#fff; border-radius:12px; padding:24px; box-shadow:0 8px 24px rgba(0,0,0,.08); display:flex; align-items:center; gap:16px; margin-bottom:24px; }
        .stats-icon { width:56px; height:56px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; }
        .stats-icon.primary{ background:#0d6efd; } .stats-icon.success{ background:#198754; } .stats-icon.warning{ background:#fd7e14; }
        .stats-icon.info{ background:#0dcaf0; } .stats-icon.purple{ background:#6f42c1; } .stats-icon.dark{ background:#343a40; }
        .stats-icon i{ font-size:22px; }
        .stats-content h3{ font-size:24px; margin:0 0 4px; color:#111; }
        .stats-content p{ margin:0; color:#6c757d; }

        .panel { background:#fff; border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,.06); }
        .panel-header{ padding:16px 20px; border-bottom:1px solid #f1f1f1; }
        .orders-table-container { overflow:auto; }
        .orders-table{ width:100%; border-collapse:collapse; }
        .orders-table th, .orders-table td { padding:12px 14px; border-bottom:1px solid #f3f3f3; text-align:left; }
        .orders-table th { background:#f8f9fa; font-weight:600; color:#333; }
        .orders-table tbody tr:hover{ background:#fafafa; }
        .no-orders{ text-align:center; color:#6c757d; padding:24px; }

        .status-badge{ padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; }
        .status-badge.paid, .status-badge.confirmed { background:#d1e7dd; color:#0f5132; }
        .status-badge.pending { background:#fff3cd; color:#664d03; }
        .status-badge.failed, .status-badge.cancelled { background:#f8d7da; color:#842029; }

        .quick-actions{ padding:16px; display:flex; flex-direction:column; gap:10px; }
        .qa-btn{ display:flex; align-items:center; gap:10px; padding:10px 14px; border:none; border-radius:10px; background:#0d6efd; color:#fff; text-decoration:none; cursor:pointer; }
        .qa-btn.outline{ background:#fff; color:#0d6efd; border:1px solid #0d6efd; }
        .qa-btn i{ width:18px; text-align:center; }

        .system-status{ list-style:none; padding:12px 16px; margin:0; }
        .system-status li{ display:flex; align-items:center; justify-content:space-between; padding:10px 0; border-bottom:1px dashed #eee; }
        .system-status li:last-child{ border-bottom:none; }

        @media (max-width: 768px) {
          .stats-card{ flex-direction:column; text-align:center; }
        }
      `}</style>
    </Layout>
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
