import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { clustersApi } from '../api/client'
import type { Cluster, ClusterLog } from '../types'
import StatusBadge from '../components/StatusBadge'
import { ArrowLeft, Trash2, RefreshCw, Server, Cpu, Database, Network, AlertTriangle } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'

const LOG_COLOR: Record<string, string> = {
  INFO: 'var(--text-secondary)',
  ERROR: 'var(--accent-red)',
  WARNING: 'var(--accent-yellow)',
  DEBUG: 'var(--text-muted)',
}

const SOURCE_COLOR: Record<string, string> = {
  terraform: 'var(--accent-blue)',
  ansible: 'var(--accent-purple)',
  celery: 'var(--accent-orange)',
  system: 'var(--accent-green)',
}

export default function ClusterDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [cluster, setCluster] = useState<Cluster | null>(null)
  const [logs, setLogs] = useState<ClusterLog[]>([])
  const [loading, setLoading] = useState(true)
  const [showDestroyConfirm, setShowDestroyConfirm] = useState(false)
  const [destroying, setDestroying] = useState(false)
  const logsEndRef = useRef<HTMLDivElement>(null)

  const fetchData = useCallback(async (silent = false) => {
    if (!id) return
    if (!silent) setLoading(true)
    try {
      const [clusterRes, logsRes] = await Promise.all([
        clustersApi.get(parseInt(id)),
        clustersApi.logs(parseInt(id)),
      ])
      setCluster(clusterRes.data)
      setLogs(logsRes.data)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => fetchData(true), 3000)
    return () => clearInterval(interval)
  }, [fetchData])

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  const handleDestroy = async () => {
    if (!cluster) return
    setDestroying(true)
    try {
      await clustersApi.destroy(cluster.id)
      setShowDestroyConfirm(false)
      fetchData(true)
    } finally {
      setDestroying(false)
    }
  }

  if (loading) return (
    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
      <span className="cursor-blink">Loading cluster</span>
    </div>
  )

  if (!cluster) return (
    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--accent-red)' }}>
      Cluster not found
    </div>
  )

  const infra = cluster.infrastructure_output
  const isActive = ['running', 'provisioning', 'configuring'].includes(cluster.status)
  const canDestroy = !['destroying', 'destroyed'].includes(cluster.status)

  return (
    <div style={{ padding: '28px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <button onClick={() => navigate('/dashboard')} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'transparent', border: 'none',
          color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer',
          marginBottom: '14px', padding: 0,
        }}>
          <ArrowLeft size={13} /> Back to dashboard
        </button>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {cluster.name}
              </h1>
              <StatusBadge status={cluster.status} />
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              ID: #{cluster.id} · Created {formatDistanceToNow(new Date(cluster.created_at), { addSuffix: true })}
              {cluster.updated_at && ` · Updated ${formatDistanceToNow(new Date(cluster.updated_at), { addSuffix: true })}`}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => fetchData(true)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', background: 'var(--bg-surface)',
              border: '1px solid var(--border)', borderRadius: '6px',
              color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer',
            }}>
              <RefreshCw size={13} /> Refresh
            </button>
            {canDestroy && (
              <button onClick={() => setShowDestroyConfirm(true)} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', background: 'rgba(248,81,73,0.08)',
                border: '1px solid rgba(248,81,73,0.3)', borderRadius: '6px',
                color: 'var(--accent-red)', fontSize: '12px', cursor: 'pointer',
              }}>
                <Trash2 size={13} /> Destroy
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Destroy confirm modal */}
      {showDestroyConfirm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100,
        }}>
          <div style={{
            background: 'var(--bg-surface)', border: '1px solid rgba(248,81,73,0.4)',
            borderRadius: '10px', padding: '28px', maxWidth: '420px', width: '90%',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <AlertTriangle size={20} color="var(--accent-red)" />
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>Destroy Cluster</h3>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px', lineHeight: 1.6 }}>
              This will permanently destroy <strong style={{ color: 'var(--accent-red)' }}>{cluster.name}</strong> and all associated infrastructure. This action cannot be undone.
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Terraform will run <code style={{ color: 'var(--accent-orange)' }}>destroy -auto-approve</code> and remove all nodes, volumes, and network resources.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowDestroyConfirm(false)} style={{
                flex: 1, padding: '10px', background: 'var(--bg-elevated)',
                border: '1px solid var(--border)', borderRadius: '6px',
                color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer',
              }}>
                Cancel
              </button>
              <button onClick={handleDestroy} disabled={destroying} style={{
                flex: 1, padding: '10px', background: 'var(--accent-red)',
                border: 'none', borderRadius: '6px',
                color: '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
              }}>
                {destroying ? 'Destroying...' : 'Confirm Destroy'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        {/* Node metadata */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>
            <Server size={12} style={{ display: 'inline', marginRight: '6px' }} />NODE METADATA
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { label: 'Master Nodes', value: cluster.master_nodes, color: 'var(--accent-blue)' },
              { label: 'Worker Nodes', value: cluster.worker_nodes, color: 'var(--accent-green)' },
              { label: 'CPU/Node', value: `${cluster.cpu_per_node} cores`, color: 'var(--text-primary)' },
              { label: 'Memory/Node', value: cluster.memory_per_node.toUpperCase(), color: 'var(--text-primary)' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ padding: '12px', background: 'var(--bg-elevated)', borderRadius: '6px' }}>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color }}>{value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stack info */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>
            <Database size={12} style={{ display: 'inline', marginRight: '6px' }} />SOFTWARE STACK
          </div>
          {[
            { label: 'Hadoop Version', value: cluster.hadoop_version, icon: '🐘' },
            { label: 'Spark Version', value: cluster.spark_version, icon: '⚡' },
            { label: 'Task ID', value: cluster.celery_task_id?.slice(0, 16) + '...' || 'N/A', icon: '🔧' },
          ].map(({ label, value, icon }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-muted)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{icon} {label}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>{value}</span>
            </div>
          ))}

          {isActive && infra && (
            <div style={{ marginTop: '14px', padding: '10px', background: 'rgba(63,185,80,0.06)', border: '1px solid rgba(63,185,80,0.15)', borderRadius: '6px' }}>
              <div style={{ fontSize: '10px', color: 'var(--accent-green)', marginBottom: '6px' }}>ENDPOINTS</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>HDFS UI: <a href="http://localhost:9870" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-blue)' }}>:9870</a></div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Spark UI: <a href="http://localhost:8080" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-blue)' }}>:8080</a></div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>YARN UI: <a href="http://localhost:8088" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-blue)' }}>:8088</a></div>
            </div>
          )}
        </div>
      </div>

      {/* Infrastructure output */}
      {infra && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px', marginBottom: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '14px', letterSpacing: '0.06em' }}>
            <Network size={12} style={{ display: 'inline', marginRight: '6px' }} />INFRASTRUCTURE OUTPUT
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
            {infra.master_nodes?.map((n: any) => (
              <div key={n.id} style={{ padding: '10px', background: 'rgba(56,139,253,0.06)', border: '1px solid rgba(56,139,253,0.15)', borderRadius: '6px' }}>
                <div style={{ fontSize: '10px', color: 'var(--accent-blue)', marginBottom: '4px' }}>MASTER</div>
                <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>{n.id}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{n.ip}</div>
              </div>
            ))}
            {infra.worker_nodes?.map((n: any) => (
              <div key={n.id} style={{ padding: '10px', background: 'rgba(63,185,80,0.06)', border: '1px solid rgba(63,185,80,0.15)', borderRadius: '6px' }}>
                <div style={{ fontSize: '10px', color: 'var(--accent-green)', marginBottom: '4px' }}>WORKER</div>
                <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>{n.id}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{n.ip}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Logs viewer */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
        <div style={{
          padding: '12px 20px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--bg-elevated)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '5px' }}>
              {['#f85149', '#d29922', '#3fb950'].map(c => (
                <div key={c} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c }} />
              ))}
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              cluster/{cluster.name}/logs
            </span>
          </div>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{logs.length} entries</span>
        </div>

        <div style={{
          height: '380px', overflowY: 'auto',
          padding: '12px 16px',
          fontFamily: 'var(--font-mono)', fontSize: '11.5px',
          background: '#070a0e',
        }}>
          {logs.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', padding: '20px 0' }}>Waiting for logs...</div>
          ) : (
            logs.map((log) => (
              <div key={log.id} style={{ display: 'flex', gap: '12px', padding: '3px 0', lineHeight: 1.7 }}>
                <span style={{ color: 'var(--text-muted)', minWidth: '75px', fontSize: '10px' }}>
                  {format(new Date(log.created_at), 'HH:mm:ss')}
                </span>
                <span style={{
                  minWidth: '64px', fontSize: '10px', fontWeight: 600,
                  color: SOURCE_COLOR[log.source] || 'var(--text-muted)',
                }}>
                  [{log.source}]
                </span>
                <span style={{
                  minWidth: '44px', fontSize: '10px',
                  color: log.level === 'ERROR' ? 'var(--accent-red)' : 'var(--text-muted)',
                }}>
                  {log.level}
                </span>
                <span style={{ color: LOG_COLOR[log.level] || 'var(--text-secondary)', flex: 1 }}>
                  {log.message}
                </span>
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>
      </div>
    </div>
  )
}
