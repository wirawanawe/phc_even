'use client'
import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Layout from '@/components/layout/Layout'

export default function AdminLayout({ children, pageTitle = 'Admin Dashboard' }) {
  const { isAuthenticated, isAdmin, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    if (!isAdmin) {
      router.push('/')
      return
    }

    // Handle mobile responsiveness
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
      if (window.innerWidth < 1024) {
        setSidebarOpen(false)
      }
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [isAuthenticated, isAdmin, router])

  const menuItems = [
    {
      title: 'Dashboard',
      icon: 'fa-chart-line',
      href: '/admin',
      active: pathname === '/admin'
    },
    {
      title: 'Events',
      icon: 'fa-calendar-alt',
      href: '/admin/events',
      active: pathname.startsWith('/admin/events') && pathname !== '/admin/events/participants'
    },
    {
      title: 'Event Participants',
      icon: 'fa-user-check',
      href: '/admin/events/participants',
      active: pathname === '/admin/events/participants'
    },
    {
      title: 'Transactions',
      icon: 'fa-receipt',
      href: '/admin/transactions',
      active: pathname === '/admin/transactions'
    },
    {
      title: 'Manage Users',
      icon: 'fa-users',
      href: '/admin/users',
      active: pathname === '/admin/users'
    },
    {
      title: 'Media Library',
      icon: 'fa-photo-video',
      href: '/admin/media',
      active: pathname === '/admin/media'
    },
    {
      title: 'Site Settings',
      icon: 'fa-cog',
      href: '/admin/settings',
      active: pathname === '/admin/settings'
    }
  ]

  const handleLogout = () => {
    logout()
    router.push('/')
  }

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
    <div className="admin-wrapper">
      {/* Mobile Overlay */}
      {sidebarOpen && isMobile && (
        <div className="admin-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="admin-sidebar-header">
          <Link href="/" className="admin-logo">
            <h3>EventFlow</h3>
            <span className="admin-subtitle">Admin Panel</span>
          </Link>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <i className={`fa fa-${sidebarOpen ? 'times' : 'bars'}`}></i>
          </button>
        </div>

        <div className="admin-sidebar-body">
          <nav className="admin-menu">
            <ul className="admin-menu-list">
              {menuItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`admin-menu-item ${item.active ? 'active' : ''}`}
                    onClick={() => isMobile && setSidebarOpen(false)}
                  >
                    <i className={`fa ${item.icon}`}></i>
                    <span> {item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fa fa-sign-out-alt"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Top Bar */}
        <div className="admin-topbar">
          <button 
            className="mobile-menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            <i className="fa fa-bars"></i>
          </button>
          <div className="admin-topbar-content">
            <h1 className="admin-page-title">{pageTitle}</h1>
            <div className="admin-user-info">
              <span>Welcome, Admin</span>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="admin-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .admin-wrapper {
          display: flex;
          min-height: 100vh;
          background: #f5f7fa;
        }

        .admin-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          z-index: 998;
          backdrop-filter: blur(2px);
        }

        .admin-sidebar {
          width: 280px;
          background: linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #334155 100%);
          color: #fff;
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          height: 100vh;
          z-index: 999;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;
          box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
          border-right: 1px solid rgba(255, 255, 255, 0.05);
          overflow: hidden;
        }

        @media (max-width: 1023px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }
          .admin-sidebar.open {
            transform: translateX(0);
            box-shadow: 8px 0 32px rgba(0, 0, 0, 0.4);
          }
        }

        .admin-sidebar-header {
          padding: 28px 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
        }

        .admin-logo {
          flex: 1;
        }

        .admin-logo {
          flex: 1;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .admin-logo:hover {
          transform: scale(1.02);
        }

        .admin-logo h3 {
          margin: 0;
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, #B20D5D 0%, #4A0AB4 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .admin-subtitle {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.5);
          display: block;
          margin-top: 4px;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 500;
        }

        .sidebar-toggle {
          display: none;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #fff;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          cursor: pointer;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          font-size: 16px;
        }

        .sidebar-toggle:hover {
          background: rgba(255, 255, 255, 0.15);
          transform: scale(1.05);
        }

        @media (max-width: 1023px) {
          .sidebar-toggle {
            display: flex;
          }
        }

        .admin-sidebar-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow: hidden;
        }

        .admin-menu {
          flex: 1;
          padding: 24px 16px;
          overflow-y: auto;
          overflow-x: hidden;
          min-height: 0;
        }

        .admin-menu-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .admin-menu-list li {
          margin: 0;
          padding: 0;
        }

        .admin-menu::-webkit-scrollbar {
          width: 6px;
        }

        .admin-menu::-webkit-scrollbar-track {
          background: transparent;
        }

        .admin-menu::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }

        .admin-menu::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .admin-menu-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 18px;
          margin: 0;
          color: rgba(255, 255, 255, 0.8);
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border-left: 4px solid transparent;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 500;
          position: relative;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.02);
        }

        .admin-menu-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #B20D5D 0%, #4A0AB4 100%);
          border-radius: 0 4px 4px 0;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .admin-menu-item::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
          transition: left 0.5s ease;
        }

        .admin-menu-item:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
          transform: translateX(6px);
          border-left-color: #B20D5D;
          box-shadow: 0 4px 12px rgba(178, 13, 93, 0.15);
        }

        .admin-menu-item:hover::before {
          opacity: 1;
        }

        .admin-menu-item:hover::after {
          left: 100%;
        }

        .admin-menu-item.active {
          background: linear-gradient(90deg, rgba(178, 13, 93, 0.25) 0%, rgba(74, 10, 180, 0.2) 100%);
          color: #fff;
          border-left-color: #B20D5D;
          font-weight: 600;
          box-shadow: 0 4px 16px rgba(178, 13, 93, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
          transform: translateX(4px);
        }

        .admin-menu-item.active::before {
          opacity: 1;
          box-shadow: 0 0 10px rgba(178, 13, 93, 0.5);
        }

        .admin-menu-item i {
          width: 28px;
          height: 28px;
          font-size: 18px;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.9;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          position: relative;
          z-index: 1;
        }

        .admin-menu-item:hover i {
          opacity: 1;
          background: rgba(255, 255, 255, 0.1);
          transform: scale(1.08) rotate(3deg);
          font-size: 19px;
        }

        .admin-menu-item.active i {
          opacity: 1;
          background: linear-gradient(135deg, rgba(178, 13, 93, 0.3) 0%, rgba(74, 10, 180, 0.3) 100%);
          transform: scale(1.1);
          box-shadow: 0 2px 8px rgba(178, 13, 93, 0.4);
          font-size: 19px;
        }

        .admin-menu-item span {
          position: relative;
          z-index: 1;
          letter-spacing: 0.3px;
        }

        .admin-menu-item.active span {
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        }

        .admin-sidebar-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: 12px;
          background: rgba(255, 255, 255, 0.02);
          margin-top: auto;
          flex-shrink: 0;
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 18px;
          color: rgba(255, 255, 255, 0.75);
          text-decoration: none;
          transition: all 0.25s ease;
          border-left: 4px solid transparent;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 500;
          background: rgba(255, 255, 255, 0.02);
          border: none;
          cursor: pointer;
          font-family: inherit;
          position: relative;
        }

        .logout-btn::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: #dc3545;
          border-radius: 0 3px 3px 0;
          opacity: 0;
          transition: opacity 0.25s ease;
        }

        .logout-btn:hover {
          background: rgba(220, 53, 69, 0.15);
          color: #fff;
          transform: translateX(4px);
          border-left-color: #dc3545;
        }

        .logout-btn:hover::before {
          opacity: 1;
        }

        .logout-btn i {
          width: 28px;
          height: 28px;
          font-size: 18px;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }

        .admin-main {
          flex: 1;
          margin-left: 280px;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        @media (max-width: 1023px) {
          .admin-main {
            margin-left: 0;
          }
        }

        .admin-topbar {
          background: #fff;
          padding: 16px 24px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          display: flex;
          align-items: center;
          gap: 16px;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .mobile-menu-toggle {
          display: none;
          background: none;
          border: none;
          font-size: 20px;
          color: #333;
          cursor: pointer;
          padding: 8px;
          border-radius: 6px;
          transition: background 0.2s;
        }

        .mobile-menu-toggle:hover {
          background: #f5f7fa;
        }

        @media (max-width: 1023px) {
          .mobile-menu-toggle {
            display: block;
          }
        }

        .admin-topbar-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .admin-page-title {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
          color: #1a1f3a;
        }

        .admin-user-info {
          color: #6c757d;
          font-size: 14px;
        }

        .admin-content {
          flex: 1;
          padding: 20px 24px;
          max-width: 100%;
        }

        @media (max-width: 768px) {
          .admin-content {
            padding: 16px;
          }
          .admin-topbar {
            padding: 12px 16px;
          }
          .admin-page-title {
            font-size: 20px;
          }
        }
      `}</style>
    </div>
  )
}

