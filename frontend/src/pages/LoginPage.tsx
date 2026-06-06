import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Server, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate('/dashboard')
    } catch {
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--font-mono)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(63,185,80,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(63,185,80,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        pointerEvents: 'none',
      }} />

      {/* Glow orb */}
      <div style={{
        position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
        width: '500px', height: '300px',
        background: 'radial-gradient(ellipse, rgba(63,185,80,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: '400px',
        padding: '40px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '10px',
            background: 'rgba(63,185,80,0.1)', border: '1px solid rgba(63,185,80,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <Server size={24} color="var(--accent-green)" />
          </div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
            Cluster Orchestrator
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            AUTOMATED INFRASTRUCTURE PLATFORM
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 14px', borderRadius: '6px', marginBottom: '20px',
            background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.25)',
            color: 'var(--accent-red)', fontSize: '12px',
          }}>
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Username', value: username, onChange: setUsername, type: 'text', placeholder: 'admin' },
            { label: 'Password', value: password, onChange: setPassword, type: 'password', placeholder: '••••••••' },
          ].map(({ label, value, onChange, type, placeholder }) => (
            <div key={label} style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '6px', textTransform: 'uppercase' }}>
                {label}
              </label>
              <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                required
                style={{
                  width: '100%', padding: '10px 12px',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: '6px', color: 'var(--text-primary)', fontSize: '13px',
                  outline: 'none', transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent-green)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '11px',
              background: loading ? 'rgba(63,185,80,0.3)' : 'var(--accent-green)',
              border: 'none', borderRadius: '6px',
              color: '#080c10', fontSize: '13px', fontWeight: 700,
              letterSpacing: '0.05em', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s', marginTop: '8px',
            }}
          >
            {loading ? '[ AUTHENTICATING... ]' : '[ AUTHENTICATE ]'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '10px', color: 'var(--text-muted)', marginTop: '24px' }}>
          Default credentials: <span style={{ color: 'var(--accent-green)' }}>admin / admin123</span>
        </p>
      </div>
    </div>
  )
}
