import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { LayoutGrid, Plus, LogOut, Activity, Server, Terminal } from 'lucide-react'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: '220px',
        minWidth: '220px',
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '0',
      }}>
        {/* Logo */}
        <div style={{
          padding: '20px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <div style={{
            width: '28px', height: '28px',
            background: 'var(--accent-green)',
            borderRadius: '4px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Server size={16} color="#080c10" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.05em' }}>CLUSTER</div>
            <div style={{ fontSize: '9px', color: 'var(--accent-green)', letterSpacing: '0.12em' }}>ORCHESTRATOR</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px' }}>
          <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '0.1em', padding: '8px 8px 4px', textTransform: 'uppercase' }}>Navigation</div>
          
          {[
            { to: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
            { to: '/clusters/new', icon: Plus, label: 'New Cluster' },
          ].map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 10px',
              borderRadius: '6px',
              margin: '2px 0',
              color: isActive ? 'var(--accent-green)' : 'var(--text-secondary)',
              background: isActive ? 'rgba(63, 185, 80, 0.08)' : 'transparent',
              border: isActive ? '1px solid rgba(63, 185, 80, 0.2)' : '1px solid transparent',
              transition: 'all 0.15s ease',
              fontSize: '12px',
              fontWeight: isActive ? 500 : 400,
            })}>
              <Icon size={14} />
              {label}
            </NavLink>
          ))}

          <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '0.1em', padding: '16px 8px 4px', textTransform: 'uppercase' }}>Monitoring</div>
          <a href="http://localhost:3001" target="_blank" rel="noopener noreferrer" style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '8px 10px', borderRadius: '6px',
            color: 'var(--text-secondary)', fontSize: '12px',
            border: '1px solid transparent',
          }}>
            <Activity size={14} /> Grafana ↗
          </a>
          <a href="http://localhost:5555" target="_blank" rel="noopener noreferrer" style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '8px 10px', borderRadius: '6px',
            color: 'var(--text-secondary)', fontSize: '12px',
            border: '1px solid transparent',
          }}>
            <Terminal size={14} /> Flower ↗
          </a>
        </nav>

        {/* User */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>Logged in as</div>
          <div style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500, marginBottom: '2px' }}>{user?.username}</div>
          <div style={{ fontSize: '10px', color: user?.role === 'admin' ? 'var(--accent-orange)' : 'var(--accent-blue)', marginBottom: '10px' }}>
            [{user?.role?.toUpperCase()}]
          </div>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'transparent', border: '1px solid var(--border)',
            color: 'var(--text-muted)', padding: '5px 10px',
            borderRadius: '4px', fontSize: '11px', width: '100%',
            cursor: 'pointer', transition: 'all 0.15s',
          }}>
            <LogOut size={12} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{
        flex: 1,
        overflow: 'auto',
        background: 'var(--bg-base)',
      }}>
        <Outlet />
      </main>
    </div>
  )
}
