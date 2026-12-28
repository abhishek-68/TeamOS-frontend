import { useMemo, useState } from 'react'
import { formatEnumLabel } from '../utils/formatters.js'
import UiIcon from './UiIcon.jsx'

const STATUS_SERIES = [
  { key: 'TODO', label: 'To Do', color: '#d2d2d7' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#6e6e73' },
  { key: 'IN_REVIEW', label: 'In Review', color: '#3a3a3c' },
  { key: 'DONE', label: 'Done', color: '#1d1d1f' },
]

const PRIORITY_SERIES = [
  { key: 'LOW', label: 'Low', color: '#d2d2d7' },
  { key: 'MEDIUM', label: 'Medium', color: '#8e8e93' },
  { key: 'HIGH', label: 'High', color: '#48484a' },
  { key: 'URGENT', label: 'Urgent', color: '#1d1d1f' },
]

function buildDonutSegments(tasks) {
  const total = tasks.length
  const radius = 56
  const circumference = 2 * Math.PI * radius

  return STATUS_SERIES.reduce(
    (acc, item) => {
      const count = tasks.filter((t) => t.status === item.key).length
      const fraction = total > 0 ? count / total : 0
      const length = fraction * circumference
      const dashOffset = -acc.offset
      acc.offset += length
      acc.items.push({
        ...item,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        length,
        dashOffset,
        circumference,
      })
      return acc
    },
    { offset: 0, items: [] },
  ).items
}

function buildRecentDays(activities, days = 7) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const buckets = []
  const countByDateKey = new Map()

  for (const act of activities) {
    if (!act.createdAt) continue
    const key = String(act.createdAt).slice(0, 10)
    countByDateKey.set(key, (countByDateKey.get(key) ?? 0) + 1)
  }

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const key = `${yyyy}-${mm}-${dd}`
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    buckets.push({ key, label, count: countByDateKey.get(key) ?? 0 })
  }

  return buckets
}

export default function AnalyticsView({
  projects,
  tasks,
  members,
  activities,
  isLoading,
  onSelectProject,
  embedded = false,
  controlledProjectId,
}) {
  const [internalProjectId, setInternalProjectId] = useState('')
  const selectedProjectId =
    controlledProjectId !== undefined ? String(controlledProjectId ?? '') : internalProjectId

  const scopedTasks = useMemo(() => {
    if (!selectedProjectId) return tasks
    return tasks.filter((t) => t.projectId === Number(selectedProjectId))
  }, [tasks, selectedProjectId])

  const scopedActivities = useMemo(() => {
    if (!selectedProjectId) return activities
    return activities.filter((a) => a.projectId === Number(selectedProjectId))
  }, [activities, selectedProjectId])

  const summary = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10)
    const total = scopedTasks.length
    const done = scopedTasks.filter((t) => t.status === 'DONE').length
    const active = scopedTasks.filter(
      (t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW',
    ).length
    const overdue = scopedTasks.filter(
      (t) => t.status !== 'DONE' && t.dueDate && String(t.dueDate).slice(0, 10) < todayKey,
    ).length
    const completionPct = total > 0 ? Math.round((done / total) * 100) : 0
    return { total, done, active, overdue, completionPct }
  }, [scopedTasks])

  const donutSegments = useMemo(() => buildDonutSegments(scopedTasks), [scopedTasks])

  const priorityData = useMemo(() => {
    const counts = PRIORITY_SERIES.map((p) => ({
      ...p,
      count: scopedTasks.filter((t) => t.priority === p.key).length,
    }))
    const maxCount = Math.max(1, ...counts.map((c) => c.count))
    return { counts, maxCount }
  }, [scopedTasks])

  const projectProgress = useMemo(() => {
    const targetProjects = selectedProjectId
      ? projects.filter((p) => p.id === Number(selectedProjectId))
      : projects

    return targetProjects.map((project) => {
      const pTasks = tasks.filter((t) => t.projectId === project.id)
      const done = pTasks.filter((t) => t.status === 'DONE').length
      const pct = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : 0
      return {
        id: project.id,
        name: project.name,
        status: project.status,
        total: pTasks.length,
        done,
        pct,
      }
    })
  }, [projects, tasks, selectedProjectId])

  const workloadData = useMemo(() => {
    const map = new Map()
    for (const member of members) {
      map.set(member.userId, {
        key: String(member.userId),
        name: member.name,
        total: 0,
        done: 0,
      })
    }
    let unassignedTotal = 0
    let unassignedDone = 0

    for (const task of scopedTasks) {
      if (!task.assigneeId) {
        unassignedTotal += 1
        if (task.status === 'DONE') unassignedDone += 1
        continue
      }
      const existing = map.get(task.assigneeId) ?? {
        key: String(task.assigneeId),
        name: task.assigneeName || `Member #${task.assigneeId}`,
        total: 0,
        done: 0,
      }
      existing.total += 1
      if (task.status === 'DONE') existing.done += 1
      map.set(task.assigneeId, existing)
    }

    const rows = Array.from(map.values()).sort((a, b) => b.total - a.total)
    if (unassignedTotal > 0) {
      rows.push({ key: 'unassigned', name: 'Unassigned', total: unassignedTotal, done: unassignedDone })
    }
    const maxTotal = Math.max(1, ...rows.map((r) => r.total))
    return { rows, maxTotal }
  }, [scopedTasks, members])

  const trendDays = useMemo(() => buildRecentDays(scopedActivities, 7), [scopedActivities])
  const trendChart = useMemo(() => {
    const width = 560
    const height = 150
    const padX = 24
    const padY = 18
    const maxCount = Math.max(2, ...trendDays.map((d) => d.count))
    const stepX = (width - padX * 2) / Math.max(1, trendDays.length - 1)

    const points = trendDays.map((d, idx) => {
      const x = padX + idx * stepX
      const y = height - padY - ((d.count / maxCount) * (height - padY * 2))
      return { ...d, x, y }
    })

    const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`
        : ''

    return { width, height, padY, maxCount, points, linePath, areaPath }
  }, [trendDays])

  return (
    <div className="tos-settings-grid">
      {!embedded && (
        <div className="tos-card tos-project-hero">
          <div className="tos-project-hero-top">
            <div>
              <h1 className="tos-header-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <UiIcon name="bar-chart" size={24} />
                <span>Analytics</span>
              </h1>
            </div>
            <select
              className="tos-select"
              value={selectedProjectId}
              onChange={(e) => setInternalProjectId(e.target.value)}
              aria-label="Filter analytics by project"
            >
              <option value="">All projects ({projects.length})</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {isLoading && tasks.length === 0 ? (
        <div className="tos-card tos-empty-state">
          <p style={{ margin: 0 }}>Loading workspace charts…</p>
        </div>
      ) : (
        <>
          <div className="tos-kpi-grid">
            <div className="tos-card tos-kpi-card">
              <span className="tos-kpi-label">Total Tasks</span>
              <strong className="tos-kpi-value">{summary.total}</strong>
            </div>
            <div className="tos-card tos-kpi-card">
              <span className="tos-kpi-label">Completion</span>
              <strong className="tos-kpi-value">{summary.completionPct}%</strong>
            </div>
            <div className="tos-card tos-kpi-card">
              <span className="tos-kpi-label">Active</span>
              <strong className="tos-kpi-value">{summary.active}</strong>
            </div>
            <div className="tos-card tos-kpi-card">
              <span className="tos-kpi-label">Overdue</span>
              <strong className="tos-kpi-value">{summary.overdue}</strong>
            </div>
          </div>

          <div className="tos-chart-grid">
            <section className="tos-card tos-panel">
              <h3 style={{ marginBottom: 16 }}>Task Status</h3>
              {summary.total === 0 ? (
                <p style={{ margin: 0, color: '#6e6e73', fontSize: 13 }}>No tasks yet.</p>
              ) : (
                <div className="tos-donut-wrap">
                  <svg className="tos-donut-svg" viewBox="0 0 150 150" aria-label="Task status distribution">
                    <circle cx="75" cy="75" r="56" fill="none" stroke="#f5f5f7" strokeWidth="18" />
                    {donutSegments.map(
                      (seg) =>
                        seg.count > 0 && (
                          <circle
                            key={seg.key}
                            cx="75"
                            cy="75"
                            r="56"
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="18"
                            strokeDasharray={`${seg.length} ${seg.circumference}`}
                            strokeDashoffset={seg.dashOffset}
                            transform="rotate(-90 75 75)"
                          />
                        ),
                    )}
                    <text x="75" y="72" textAnchor="middle" className="tos-donut-total">
                      {summary.completionPct}%
                    </text>
                    <text x="75" y="90" textAnchor="middle" className="tos-donut-sub">
                      done
                    </text>
                  </svg>

                  <div className="tos-legend-list">
                    {donutSegments.map((seg) => (
                      <div key={seg.key} className="tos-legend-row">
                        <span className="tos-legend-label">
                          <span className="tos-legend-swatch" style={{ background: seg.color }} />
                          <span>{seg.label}</span>
                        </span>
                        <span className="tos-legend-val">
                          <strong>{seg.count}</strong> ({seg.percent}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="tos-card tos-panel">
              <h3 style={{ marginBottom: 16 }}>Priority Breakdown</h3>
              <div className="tos-vbar-chart">
                {priorityData.counts.map((item) => {
                  const pct = Math.round((item.count / priorityData.maxCount) * 100)
                  return (
                    <div key={item.key} className="tos-vbar-col">
                      <span className="tos-vbar-count">{item.count}</span>
                      <div className="tos-vbar-track">
                        <div
                          className="tos-vbar-fill"
                          style={{
                            height: `${item.count === 0 ? 4 : Math.max(10, pct)}%`,
                            background: item.color,
                          }}
                        />
                      </div>
                      <span className="tos-vbar-label">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="tos-card tos-panel">
              <h3 style={{ marginBottom: 16 }}>Project Progress</h3>
              {projectProgress.length === 0 ? (
                <p style={{ margin: 0, color: '#6e6e73', fontSize: 13 }}>No projects yet.</p>
              ) : (
                <div className="tos-hbar-list">
                  {projectProgress.map((proj) => (
                    <div key={proj.id} className="tos-hbar-row">
                      <div className="tos-hbar-head">
                        <button
                          type="button"
                          className="tos-subtask-link"
                          onClick={() => onSelectProject(proj.id)}
                        >
                          {proj.name}
                        </button>
                        <span>
                          {proj.done}/{proj.total} ({proj.pct}%)
                        </span>
                      </div>
                      <div className="tos-hbar-track">
                        <div className="tos-hbar-fill" style={{ width: `${proj.pct}%` }} />
                      </div>
                      <span className="tos-hbar-status">{formatEnumLabel(proj.status)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="tos-card tos-panel">
              <h3 style={{ marginBottom: 16 }}>Team Workload</h3>
              {workloadData.rows.length === 0 ? (
                <p style={{ margin: 0, color: '#6e6e73', fontSize: 13 }}>No members or tasks yet.</p>
              ) : (
                <div className="tos-hbar-list">
                  {workloadData.rows.map((member) => {
                    const widthPct = Math.round((member.total / workloadData.maxTotal) * 100)
                    const doneWidthPct =
                      member.total > 0 ? Math.round((member.done / member.total) * 100) : 0
                    return (
                      <div key={member.key} className="tos-hbar-row">
                        <div className="tos-hbar-head">
                          <strong>{member.name}</strong>
                          <span>
                            {member.done} done / {member.total} total
                          </span>
                        </div>
                        <div className="tos-hbar-track">
                          <div
                            className="tos-hbar-fill muted"
                            style={{ width: `${member.total === 0 ? 0 : Math.max(6, widthPct)}%` }}
                          >
                            <div className="tos-hbar-fill" style={{ width: `${doneWidthPct}%` }} />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>

          <section className="tos-card tos-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>Activity Trend (Last 7 Days)</h3>
              <span className="tos-stat-pill">
                Total <strong>{trendDays.reduce((s, d) => s + d.count, 0)}</strong> events
              </span>
            </div>

            <div className="tos-trend-wrap">
              <svg
                viewBox={`0 0 ${trendChart.width} ${trendChart.height}`}
                className="tos-trend-svg"
                aria-label="7-day activity trend"
              >
                <defs>
                  <linearGradient id="tosTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1d1d1f" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#1d1d1f" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line
                  x1="20"
                  y1={trendChart.height - trendChart.padY}
                  x2={trendChart.width - 20}
                  y2={trendChart.height - trendChart.padY}
                  stroke="#e5e5ea"
                  strokeWidth="1"
                />
                {trendChart.areaPath && (
                  <path d={trendChart.areaPath} fill="url(#tosTrendFill)" />
                )}
                {trendChart.linePath && (
                  <path
                    d={trendChart.linePath}
                    fill="none"
                    stroke="#1d1d1f"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {trendChart.points.map((pt) => (
                  <g key={pt.key}>
                    <circle cx={pt.x} cy={pt.y} r="4" fill="#ffffff" stroke="#1d1d1f" strokeWidth="2.2" />
                    <text x={pt.x} y={pt.y - 10} textAnchor="middle" className="tos-trend-count">
                      {pt.count}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="tos-trend-labels">
                {trendDays.map((d) => (
                  <span key={d.key}>{d.label}</span>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
