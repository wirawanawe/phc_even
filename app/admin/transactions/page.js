'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/admin/AdminLayout'
import { useAuth } from '@/contexts/AuthContext'

export default function TransactionsPage() {
  const { isAuthenticated, isAdmin } = useAuth()
  const router = useRouter()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    if (!isAdmin) {
      router.push('/')
      return
    }

    fetchTransactions()
  }, [isAuthenticated, isAdmin, router])

  const fetchTransactions = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/transactions')
      const json = await res.json()
      if (!json.success) {
        throw new Error(json.error || 'Gagal memuat data transaksi')
      }
      setTransactions(json.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.first_name?.toLowerCase().includes(search.toLowerCase()) ||
        t.last_name?.toLowerCase().includes(search.toLowerCase()) ||
        t.event_title?.toLowerCase().includes(search.toLowerCase()) ||
        t.transaction_id?.toLowerCase().includes(search.toLowerCase()) ||
        t.order_number?.toLowerCase().includes(search.toLowerCase())
      
      const matchesStatus = statusFilter === 'all' || t.payment_status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [transactions, search, statusFilter])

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

  const totalRevenue = useMemo(() => {
    return filteredTransactions
      .filter(t => t.payment_status === 'paid')
      .reduce((sum, t) => sum + (parseFloat(t.total_amount) || 0), 0)
  }, [filteredTransactions])

  if (!isAuthenticated || !isAdmin) {
    return (
      <AdminLayout pageTitle="Transactions">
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
    <AdminLayout pageTitle="Transactions">
      <section className="admin-transactions">
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-value">{filteredTransactions.length}</div>
            <div className="stat-label">Total Transactions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{formatPrice(totalRevenue)}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {filteredTransactions.filter(t => t.payment_status === 'paid').length}
            </div>
            <div className="stat-label">Paid Transactions</div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h4 className="m-0">Filters</h4>
          </div>
          <div className="filters">
            <input
              type="text"
              placeholder="Cari transaksi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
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
            <h4 className="m-0">Transactions List</h4>
          </div>
          <div className="table-responsive">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Ticket Type</th>
                  <th>Quantity</th>
                  <th>Total Amount</th>
                  <th>Payment Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10}>
                      <div className="text-center py-4">Loading transactions...</div>
                    </td>
                  </tr>
                ) : filteredTransactions.length > 0 ? (
                  filteredTransactions.map((t) => (
                    <tr key={t.id}>
                      <td>#{t.id}</td>
                      <td><code>{t.order_number || '-'}</code></td>
                      <td>{t.first_name || '-'} {t.last_name || ''}</td>
                      <td>{t.event_title || '-'}</td>
                      <td>{t.ticket_type_name || '-'}</td>
                      <td>{t.quantity || '-'}</td>
                      <td><strong>{formatPrice(t.total_amount)}</strong></td>
                      <td>{t.payment_method?.replace('_', ' ').toUpperCase() || '-'}</td>
                      <td>
                        <span className={`status-badge ${t.payment_status || 'pending'}`}>
                          {(t.payment_status || 'pending').toUpperCase()}
                        </span>
                      </td>
                      <td>{formatDate(t.created_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10}>
                      <div className="text-center py-4">Tidak ada transaksi yang cocok.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <style jsx>{`
        .admin-transactions { }
        .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px; }
        .stat-card { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
        .stat-value { font-size: 24px; font-weight: 700; color: #1a1f3a; margin-bottom: 4px; }
        .stat-label { font-size: 13px; color: #6c757d; }
        .panel { background:#fff; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom:16px; }
        .panel-header{ padding:14px 18px; border-bottom:1px solid #f1f1f1; display:flex; align-items:center; justify-content:space-between; }
        .panel-header h4 { margin: 0; font-size: 15px; font-weight: 600; color: #1a1f3a; }
        .filters{ display:flex; flex-wrap:wrap; gap:10px; padding:14px 18px; }
        .filters input, .filters select{ padding:9px 12px; border:1px solid #e5e7eb; border-radius:8px; min-width:180px; font-size: 13px; }
        .filters input:focus, .filters select:focus{ outline:none; border-color:#4A0AB4; box-shadow:0 0 0 1px rgba(74,10,180,.1); }
        .table-responsive{ overflow:auto; }
        .transactions-table{ width:100%; border-collapse:collapse; }
        .transactions-table th, .transactions-table td{ padding:12px 14px; border-bottom:1px solid #f3f3f3; text-align:left; font-size: 13px; }
        .transactions-table th{ background:#f9fafb; font-weight:600; color:#374151; }
        .status-badge{ padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; }
        .status-badge.paid{ background:#dcfce7; color:#15803d; }
        .status-badge.pending{ background:#fff3cd; color:#664d03; }
        .status-badge.failed{ background:#f8d7da; color:#842029; }
        .status-badge.refunded{ background:#e5e7eb; color:#374151; }
        code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
        .alert-danger { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; }
        @media (max-width: 768px) {
          .filters { flex-direction:column; }
          .filters input, .filters select { width:100%; min-width:auto; }
          .stats-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </AdminLayout>
  )
}

