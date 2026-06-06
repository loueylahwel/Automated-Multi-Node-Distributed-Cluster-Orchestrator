import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { clustersApi } from '../api/client'
import type { Cluster } from '../types'
import StatusBadge from '../components/StatusBadge'
import { Plus, RefreshCw, Server, Cpu, Database, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function DashboardPage() {
  const [clusters, setClusters] = useState<Cluster[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const navigate = useNavigate()

  const fetchClusters = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const res = await clustersApi.list()
      setClusters(res.data)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchClusters()
    const interval = setInterval(() => fetchClusters(true), 5000)
    return () => clearInterval(interval)
  }, [fetchClusters])

  const stats = {
    total: clusters.length,
    running: clusters.filter(c => c.status === 'running').length,
    provisioning: clusters.filter(c => ['provisioning', 'configuring'].includes(c.status)).length,
    failed: clusters.filter(c => c.status === 'failed').length,
  }

  return (
    <div style={{ padding: '28px', maxWidth: '1200px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <div style={{ fontSize: '10px', color: 'var(--accent-green)', letterSpacing: '0.12em', marginBottom: '4px' }}>
            ▸ SYSTEM OVERVIEW
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Cluster Dashboard
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => fetchClusters(true)}
            disabled={refreshing}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', background: 'var(--bg-surface)',
              border: '1px solid var(--border)', borderRadius: '6px',
              color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer',
            }}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </button>
          <button
            onClick={() => navigate('/clusters/new')}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px', background: 'var(--accent-green)',
              border: 'none', borderRadius: '6px',
              color: '#080c10', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
            }}
          >
            <Plus size={14} /> New Cluster
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '28px' }}>
        {[
          { label: 'Total Clusters', value: stats.total, color: 'var(--text-primary)', icon: Server },
          { label: 'Running', value: stats.running, color: 'var(--accent-green)', icon: Database },
          { label: 'Provisioning', value: stats.provisioning, color: 'var(--accent-blue)', icon: Cpu },
          { label: 'Failed', value: stats.failed, color: 'var(--accent-red)', icon: Clock },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} style={{
            background: 'var(--bg-surface)', border: '1px solid var(--border)',
            borderRadius: '8px', padding: '18px 20px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase' }}>{label}</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
              </div>
              <div style={{ padding: '8px', background: 'var(--bg-elevated)', borderRadius: '6px' }}>
                <Icon size={16} color={color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cluster table */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.06em' }}>
            ALL CLUSTERS
          </span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            Auto-refreshes every 5s
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            <span className="cursor-blink">Loading clusters</span>
          </div>
        ) : clusters.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <Server size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>No clusters found</div>
            <button onClick={() => navigate('/clusters/new')} style={{
              padding: '8px 20px', background: 'var(--accent-green)',
              border: 'none', borderRadius: '6px', color: '#080c10',
              fontSize: '12px', fontWeight: 700, cursor: 'pointer',
            }}>
              Create your first cluster
            </button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Name', 'Status', 'Nodes', 'Stack', 'Resources', 'Created'].map(h => (
                  <th key={h} style={{
                    padding: '10px 20px', textAlign: 'left',
                    fontSize: '10px', color: 'var(--text-muted)',
                    letterSpacing: '0.08em', fontWeight: 600, textTransform: 'uppercase',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clusters.map((cluster, i) => (
                <tr
                  key={cluster.id}
                  onClick={() => navigate(`/clusters/${cluster.id}`)}
                  style={{
                    borderBottom: i < clusters.length - 1 ? '1px solid var(--border-muted)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>{cluster.name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>#{cluster.id}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <StatusBadge status={cluster.status} />
                  </td>
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '12px' }}>
                    <span style={{ color: 'var(--accent-blue)' }}>{cluster.master_nodes}M</span>
                    {' + '}
                    <span style={{ color: 'var(--accent-green)' }}>{cluster.worker_nodes}W</span>
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <div>Hadoop {cluster.hadoop_version}</div>
                    <div>Spark {cluster.spark_version}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <div>{cluster.cpu_per_node} CPU/node</div>
                    <div>{cluster.memory_per_node} RAM/node</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    {formatDistanceToNow(new Date(cluster.created_at), { addSuffix: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
