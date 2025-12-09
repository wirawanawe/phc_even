'use client'

import { useEffect, useMemo, useState } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'

export default function ManageUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/users')
        const json = await res.json()
        if (!json.success) {
          throw new Error(json.error || 'Gagal memuat data pengguna')
        }
        setUsers(json.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        (user.name || '').toLowerCase().includes(search.toLowerCase())
      const matchesRole = roleFilter === 'all' || user.role === roleFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? user.is_active : !user.is_active)
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  return (
    <AdminLayout pageTitle="Manage Users">
      <section className="admin-users">
        

        <div className="panel">
            <div className="panel-header">
              <h4 className="m-0">Filters</h4>
            </div>
            <div className="filters">
              <input
                type="text"
                placeholder="Cari email atau nama..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="all">Semua Role</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Non Aktif</option>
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
              <h4 className="m-0">User List</h4>
            </div>
            <div className="table-responsive">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Updated At</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="text-center py-4">Loading users...</div>
                      </td>
                    </tr>
                  ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>#{user.id}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`role-badge ${user.role}`}>{user.role.toUpperCase()}</span>
                        </td>
                        <td>
                          <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                            {user.is_active ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                        <td>{new Date(user.created_at).toLocaleString('id-ID')}</td>
                        <td>{new Date(user.updated_at).toLocaleString('id-ID')}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6}>
                        <div className="text-center py-4">Tidak ada pengguna yang cocok dengan filter.</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
      </section>

      <style jsx>{`
        .admin-users { }
        .page-header { margin-bottom: 20px; }
        .page-title { font-size: 24px; font-weight: 700; color: #1a1f3a; margin: 0 0 6px; }
        .page-subtitle { color: #6c757d; margin: 0; font-size: 14px; }
        .panel { background:#fff; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom:16px; }
        .panel-header{ padding:14px 18px; border-bottom:1px solid #f1f1f1; display:flex; align-items:center; justify-content:space-between; }
        .panel-header h4 { margin: 0; font-size: 15px; font-weight: 600; color: #1a1f3a; }
        .filters{ display:flex; flex-wrap:wrap; gap:10px; padding:14px 18px; }
        .filters input, .filters select{ padding:9px 12px; border:1px solid #e5e7eb; border-radius:8px; min-width:180px; font-size: 13px; }
        .filters input:focus, .filters select:focus{ outline:none; border-color:#4A0AB4; box-shadow:0 0 0 1px rgba(74,10,180,.1); }
        .table-responsive{ overflow:auto; }
        .users-table{ width:100%; border-collapse:collapse; }
        .users-table th, .users-table td{ padding:12px 14px; border-bottom:1px solid #f3f3f3; text-align:left; font-size: 13px; }
        .users-table th{ background:#f9fafb; font-weight:600; color:#374151; }
        .role-badge{ padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; text-transform:uppercase; }
        .role-badge.admin{ background:#fee2e2; color:#b91c1c; }
        .role-badge.user{ background:#dbeafe; color:#1d4ed8; }
        .status-badge{ padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; }
        .status-badge.active{ background:#dcfce7; color:#15803d; }
        .status-badge.inactive{ background:#fee2e2; color:#b91c1c; }
        .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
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

