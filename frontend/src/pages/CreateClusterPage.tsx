import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clustersApi } from '../api/client'
import { ArrowLeft, Zap, AlertCircle } from 'lucide-react'

const FIELD_STYLE = {
  width: '100%', padding: '9px 12px',
  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
  borderRadius: '6px', color: 'var(--text-primary)', fontSize: '13px',
  outline: 'none', fontFamily: 'var(--font-mono)',
}

const LABEL_STYLE = {
  display: 'block' as const, fontSize: '10px', color: 'var(--text-muted)',
  letterSpacing: '0.1em', marginBottom: '6px', textTransform: 'uppercase' as const,
}

export default function CreateClusterPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    master_nodes: 1,
    worker_nodes: 2,
    hadoop_version: '3.3.6',
    spark_version: '3.5.0',
    cpu_per_node: 2,
    memory_per_node: '4g',
  })

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await clustersApi.create(form)
      navigate(`/clusters/${res.data.id}`)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create cluster')
    } finally {
      setLoading(false)
    }
  }

  const totalNodes = form.master_nodes + form.worker_nodes

  return (
    <div style={{ padding: '28px', maxWidth: '760px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <button onClick={() => navigate('/dashboard')} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'transparent', border: 'none',
          color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer',
          marginBottom: '16px', padding: 0,
        }}>
          <ArrowLeft size={13} /> Back to dashboard
        </button>
        <div style={{ fontSize: '10px', color: 'var(--accent-green)', letterSpacing: '0.12em', marginBottom: '4px' }}>
          ▸ PROVISION NEW CLUSTER
        </div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>
          Create Cluster
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px', alignItems: 'start' }}>
        {/* Form */}
        <form onSubmit={handleSubmit}>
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

          {/* Section: Identity */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>IDENTITY</div>
            <label style={LABEL_STYLE}>Cluster Name</label>
            <input
              style={FIELD_STYLE}
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="my-hadoop-cluster"
              required
              pattern="[a-z0-9-]+"
              title="Lowercase letters, numbers, and hyphens only"
              onFocus={e => (e.target.style.borderColor = 'var(--accent-green)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Lowercase letters, numbers, hyphens only
            </div>
          </div>

          {/* Section: Topology */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>TOPOLOGY</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              {[
                { label: 'Master Nodes', key: 'master_nodes', min: 1, max: 3 },
                { label: 'Worker Nodes', key: 'worker_nodes', min: 1, max: 10 },
              ].map(({ label, key, min, max }) => (
                <div key={key}>
                  <label style={LABEL_STYLE}>{label}</label>
                  <input
                    type="number" min={min} max={max}
                    style={FIELD_STYLE}
                    value={form[key as keyof typeof form]}
                    onChange={e => set(key, parseInt(e.target.value))}
                    onFocus={e => (e.target.style.borderColor = 'var(--accent-green)')}
                    onBlur={e => (e.target.style.borderColor = 'var(--border)')}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Section: Stack versions */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>STACK VERSIONS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={LABEL_STYLE}>Hadoop Version</label>
                <select
                  style={{ ...FIELD_STYLE, cursor: 'pointer' }}
                  value={form.hadoop_version}
                  onChange={e => set('hadoop_version', e.target.value)}
                >
                  <option value="3.3.6">3.3.6 (Stable)</option>
                  <option value="3.3.5">3.3.5</option>
                  <option value="3.2.4">3.2.4 (LTS)</option>
                </select>
              </div>
              <div>
                <label style={LABEL_STYLE}>Spark Version</label>
                <select
                  style={{ ...FIELD_STYLE, cursor: 'pointer' }}
                  value={form.spark_version}
                  onChange={e => set('spark_version', e.target.value)}
                >
                  <option value="3.5.0">3.5.0 (Latest)</option>
                  <option value="3.4.3">3.4.3</option>
                  <option value="3.3.4">3.3.4</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section: Resources */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>RESOURCES PER NODE</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={LABEL_STYLE}>CPU Cores</label>
                <select style={{ ...FIELD_STYLE, cursor: 'pointer' }} value={form.cpu_per_node} onChange={e => set('cpu_per_node', parseInt(e.target.value))}>
                  {[1, 2, 4, 8, 16].map(v => <option key={v} value={v}>{v} cores</option>)}
                </select>
              </div>
              <div>
                <label style={LABEL_STYLE}>Memory</label>
                <select style={{ ...FIELD_STYLE, cursor: 'pointer' }} value={form.memory_per_node} onChange={e => set('memory_per_node', e.target.value)}>
                  {['2g', '4g', '8g', '16g', '32g'].map(v => <option key={v} value={v}>{v.toUpperCase()} RAM</option>)}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !form.name}
            style={{
              width: '100%', padding: '12px',
              background: loading || !form.name ? 'rgba(63,185,80,0.3)' : 'var(--accent-green)',
              border: 'none', borderRadius: '6px',
              color: '#080c10', fontSize: '13px', fontWeight: 700,
              letterSpacing: '0.05em', cursor: loading || !form.name ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            <Zap size={15} />
            {loading ? 'PROVISIONING...' : 'DEPLOY CLUSTER'}
          </button>
        </form>

        {/* Summary panel */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '20px', position: 'sticky', top: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px', letterSpacing: '0.06em' }}>CLUSTER SUMMARY</div>
          
          {[
            { label: 'Name', value: form.name || '—' },
            { label: 'Total Nodes', value: `${totalNodes} nodes` },
            { label: 'Masters', value: `${form.master_nodes} × NameNode` },
            { label: 'Workers', value: `${form.worker_nodes} × DataNode` },
            { label: 'Hadoop', value: form.hadoop_version },
            { label: 'Spark', value: form.spark_version },
            { label: 'CPU Total', value: `${totalNodes * form.cpu_per_node} cores` },
            { label: 'Mem Total', value: `${totalNodes * parseInt(form.memory_per_node)} GB` },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-muted)' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-primary)', fontWeight: 500 }}>{value}</span>
            </div>
          ))}

          <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(63,185,80,0.06)', border: '1px solid rgba(63,185,80,0.15)', borderRadius: '6px' }}>
            <div style={{ fontSize: '10px', color: 'var(--accent-green)', letterSpacing: '0.08em', marginBottom: '6px' }}>PIPELINE</div>
            {['Terraform → Infra', 'Ansible → Config', 'Services → Start'].map((step, i) => (
              <div key={step} style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '2px 0' }}>
                {i + 1}. {step}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
