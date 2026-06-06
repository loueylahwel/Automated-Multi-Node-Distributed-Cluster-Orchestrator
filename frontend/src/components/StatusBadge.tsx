import type { ClusterStatus } from '../types'

const STATUS_CONFIG: Record<ClusterStatus, { color: string; bg: string; border: string; dot: string; label: string }> = {
  pending:      { color: '#8b949e', bg: 'rgba(139,148,158,0.08)', border: 'rgba(139,148,158,0.2)', dot: '#8b949e', label: 'PENDING' },
  provisioning: { color: '#388bfd', bg: 'rgba(56,139,253,0.08)', border: 'rgba(56,139,253,0.2)', dot: '#388bfd', label: 'PROVISIONING' },
  configuring:  { color: '#d29922', bg: 'rgba(210,153,34,0.08)', border: 'rgba(210,153,34,0.2)', dot: '#d29922', label: 'CONFIGURING' },
  running:      { color: '#3fb950', bg: 'rgba(63,185,80,0.08)', border: 'rgba(63,185,80,0.2)', dot: '#3fb950', label: 'RUNNING' },
  destroying:   { color: '#f0883e', bg: 'rgba(240,136,62,0.08)', border: 'rgba(240,136,62,0.2)', dot: '#f0883e', label: 'DESTROYING' },
  destroyed:    { color: '#484f58', bg: 'rgba(72,79,88,0.08)', border: 'rgba(72,79,88,0.2)', dot: '#484f58', label: 'DESTROYED' },
  failed:       { color: '#f85149', bg: 'rgba(248,81,73,0.08)', border: 'rgba(248,81,73,0.2)', dot: '#f85149', label: 'FAILED' },
}

const PULSING: ClusterStatus[] = ['provisioning', 'configuring', 'destroying']

export default function StatusBadge({ status }: { status: ClusterStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending
  const pulse = PULSING.includes(status)

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '3px 10px', borderRadius: '4px', fontSize: '10px',
      fontWeight: 600, letterSpacing: '0.08em',
      color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
    }}>
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%',
        background: cfg.dot,
        boxShadow: `0 0 6px ${cfg.dot}`,
        animation: pulse ? 'pulse 1.5s ease-in-out infinite' : 'none',
      }} />
      {cfg.label}
    </span>
  )
}
