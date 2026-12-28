import { useMemo, useState } from 'react'
import { formatDateTime, formatEnumLabel, getInitials } from '../utils/formatters.js'
import AnalyticsView from './AnalyticsView.jsx'
import UiIcon from './UiIcon.jsx'

const ACTIVITY_CATEGORIES = [
  { id: 'ALL', label: 'All' },
  { id: 'TASKS', label: 'Tasks' },
  { id: 'PROJECTS', label: 'Projects' },
  { id: 'MEETINGS', label: 'Meetings' },
  { id: 'DOCUMENTS', label: 'Documents' },
  { id: 'TEAM', label: 'Team' },
]

function matchesCategory(type, category) {
  if (category === 'ALL') return true
  if (category === 'TASKS') {
    return type?.startsWith('TASK_') || type === 'SUBTASK_CREATED' || type === 'COMMENT_ADDED'
  }
  if (category === 'PROJECTS') return type?.startsWith('PROJECT_')
  if (category === 'MEETINGS') return type?.startsWith('MEETING_')
  if (category === 'DOCUMENTS') return type?.startsWith('DOCUMENT_')
  if (category === 'TEAM') {
    return type?.startsWith('MEMBER_') || type?.startsWith('WORKSPACE_') || type === 'OWNERSHIP_TRANSFERRED'
  }
  return true
}

function getActivityIcon(type) {
  if (type === 'COMMENT_ADDED') return 'message-square'
  if (type?.startsWith('TASK_') || type === 'SUBTASK_CREATED') return 'check-square'
  if (type?.startsWith('PROJECT_')) return 'kanban'
  if (type?.startsWith('MEETING_')) return 'calendar'
  if (type?.startsWith('DOCUMENT_')) return 'file-text'
  return 'users'
}

export function ActivityFeedView({
  activities,
  analyticsActivities = activities,
  workspaceTasks = [],
  isAnalyticsLoading = false,
  projects,
  members = [],
  onOpenProjectActivity,
  projectFilterId,
  onOpenTask,
  onSelectProject,
}) {
  const [viewMode, setViewMode] = useState('feed')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('ALL')

  const memberEmailMap = useMemo(
    () => new Map(members.map((m) => [m.userId, m.email])),
    [members],
  )
  const projectNameMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p.name])),
    [projects],
  )

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase()
    return activities.filter((item) => {
      if (!matchesCategory(item.type, category)) return false
      if (!query) return true
      const email = (item.actorEmail || memberEmailMap.get(item.actorId) || '').toLowerCase()
      const projectName = (item.projectName || projectNameMap.get(item.projectId) || '').toLowerCase()
      const taskTitle = (item.taskTitle || '').toLowerCase()
      const actorName = (item.actorName || '').toLowerCase()
      const summary = (item.summary || '').toLowerCase()
      return (
        actorName.includes(query) ||
        email.includes(query) ||
        summary.includes(query) ||
        taskTitle.includes(query) ||
        projectName.includes(query)
      )
    })
  }, [activities, category, search, memberEmailMap, projectNameMap])

  return (
    <div>
      <div className="tos-card tos-project-hero" style={{ marginBottom: 18 }}>
        <div className="tos-project-hero-top">
          <div className="tos-activity-title-group">
            <h1 className="tos-header-title">Activity</h1>
            <div className="tos-activity-tabs" role="tablist" aria-label="Activity view mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'feed'}
                className={`tos-activity-tab ${viewMode === 'feed' ? 'active' : ''}`}
                onClick={() => setViewMode('feed')}
              >
                <UiIcon name="activity" size={13} />
                <span>Feed</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'analytics'}
                className={`tos-activity-tab ${viewMode === 'analytics' ? 'active' : ''}`}
                onClick={() => setViewMode('analytics')}
              >
                <UiIcon name="bar-chart" size={13} />
                <span>Analytics</span>
              </button>
            </div>
          </div>

          <div className="tos-actions-row">
            {viewMode === 'feed' && (
              <input
                type="search"
                className="tos-input"
                style={{ minWidth: 220 }}
                placeholder="Search person, email, or task…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search activity"
              />
            )}
            <select
              className="tos-select"
              value={projectFilterId ?? ''}
              onChange={(e) => onOpenProjectActivity(e.target.value ? Number(e.target.value) : null)}
              aria-label="Filter activity by project"
            >
              <option value="">All projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {viewMode === 'feed' && (
          <div className="tos-activity-tabs" role="tablist" aria-label="Activity categories">
            {ACTIVITY_CATEGORIES.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                className={`tos-activity-tab ${category === tab.id ? 'active' : ''}`}
                onClick={() => setCategory(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'analytics' ? (
        <AnalyticsView
          embedded
          controlledProjectId={projectFilterId ?? ''}
          projects={projects}
          tasks={workspaceTasks}
          members={members}
          activities={analyticsActivities}
          isLoading={isAnalyticsLoading}
          onSelectProject={onSelectProject}
        />
      ) : (
        <div className="tos-card tos-panel">
          {filteredActivities.length === 0 ? (
            <p style={{ margin: 0, color: '#6e6e73', fontSize: 13 }}>
              No matching activity yet.
            </p>
          ) : (
            <div className="tos-activity-timeline">
              {filteredActivities.map((item) => {
                const actorEmail = item.actorEmail || memberEmailMap.get(item.actorId) || ''
                const projectName = item.projectName || projectNameMap.get(item.projectId) || ''
                const canOpenTask = Boolean(item.taskId && item.type !== 'TASK_DELETED' && onOpenTask)
                const isDoneEvent = item.type === 'TASK_UPDATED' && item.summary?.includes('(DONE)')

                return (
                  <article key={item.id} className="tos-activity-card">
                    <span className="tos-avatar">{getInitials(item.actorName)}</span>

                    <div className="tos-activity-body">
                      <div className="tos-activity-head">
                        <div className="tos-activity-actor">
                          <strong>{item.actorName || 'Member'}</strong>
                          {actorEmail && <span className="tos-activity-email">{actorEmail}</span>}
                        </div>
                        <time className="tos-activity-time">{formatDateTime(item.createdAt)}</time>
                      </div>

                      <p className="tos-activity-summary">{item.summary}</p>

                      <div className="tos-activity-meta">
                        <span className={`tos-activity-type ${isDoneEvent ? 'done' : ''}`}>
                          <UiIcon name={getActivityIcon(item.type)} size={12} />
                          <span>{isDoneEvent ? 'Task Completed' : formatEnumLabel(item.type)}</span>
                        </span>

                        {projectName && (
                          <span className="tos-stat-pill">
                            <UiIcon name="kanban" size={12} />
                            <span>{projectName}</span>
                          </span>
                        )}

                        {item.taskId && (
                          canOpenTask ? (
                            <button
                              type="button"
                              className="tos-activity-task-link"
                              onClick={() => onOpenTask(item.taskId)}
                            >
                              <UiIcon name="check-square" size={12} />
                              <span>
                                #{item.taskId}
                                {item.taskTitle ? ` · ${item.taskTitle}` : ''}
                              </span>
                            </button>
                          ) : (
                            <span className="tos-stat-pill">
                              #{item.taskId}
                              {item.taskTitle ? ` · ${item.taskTitle}` : ''}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function ChatView({
  workspace,
  members,
  currentMember,
  chatTargetUserId,
  unreadWorkspaceChatCount = 0,
  unreadDmCounts = {},
  messages,
  wsStatus,
  isBusy,
  onSelectChatTarget,
  onSendMessage,
}) {
  const [draft, setDraft] = useState('')
  const otherMembers = members.filter((m) => m.userId !== currentMember?.userId)
  const targetMember = otherMembers.find((m) => m.userId === chatTargetUserId) ?? null

  async function handleSubmit(e) {
    e.preventDefault()
    if (!draft.trim()) return
    const ok = await onSendMessage(draft.trim())
    if (ok) setDraft('')
  }

  return (
    <div className="tos-chat-layout">
      <aside className="tos-card tos-chat-channels">
        <div className="tos-chat-section-label">Channels</div>
        <button
          type="button"
          className={`tos-chat-channel-btn ${chatTargetUserId === null ? 'active' : ''}`}
          onClick={() => onSelectChatTarget(null)}
        >
          <span className="tos-project-name"># {workspace?.name || 'team-chat'}</span>
          {unreadWorkspaceChatCount > 0 && (
            <span className="tos-chat-badge">
              {unreadWorkspaceChatCount > 99 ? '99+' : unreadWorkspaceChatCount}
            </span>
          )}
        </button>

        <div className="tos-chat-section-label" style={{ marginTop: 18 }}>Direct Messages</div>
        {otherMembers.length === 0 ? (
          <div style={{ padding: '6px 10px', fontSize: 12, color: '#8c8d84' }}>
            Invite teammates in Team & Settings to message them.
          </div>
        ) : (
          otherMembers.map((member) => {
            const unreadCount = unreadDmCounts[member.userId] ?? 0
            return (
              <button
                key={member.userId}
                type="button"
                className={`tos-chat-channel-btn ${chatTargetUserId === member.userId ? 'active' : ''}`}
                onClick={() => onSelectChatTarget(member.userId)}
              >
                <span className="tos-avatar sm">{getInitials(member.name)}</span>
                <span className="tos-project-name">{member.name}</span>
                {unreadCount > 0 && (
                  <span className="tos-chat-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
              </button>
            )
          })
        )}
      </aside>

      <section className="tos-card tos-chat-room">
        <div className="tos-chat-room-head">
          <div>
            <h2 className="tos-header-title" style={{ fontSize: 21 }}>
              {targetMember ? targetMember.name : `# ${workspace?.name || 'Team Chat'}`}
            </h2>
            <span style={{ fontSize: 12, color: '#7e7f77' }}>
              {targetMember ? `Direct message with ${targetMember.email}` : 'Workspace-wide team channel'}
            </span>
          </div>
          <span className={`tos-ws-status ${wsStatus}`}>
            {wsStatus === 'connected' ? '● Live' : wsStatus === 'connecting' ? '○ Connecting' : '○ Offline'}
          </span>
        </div>

        <div className="tos-chat-messages">
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', color: '#8a8b82', fontSize: 13 }}>
              No messages yet.
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = currentMember && msg.senderId === currentMember.userId
              return (
                <div key={msg.id} className={`tos-chat-bubble-row ${isMine ? 'mine' : ''}`}>
                  {!isMine && <span className="tos-avatar sm">{getInitials(msg.senderName)}</span>}
                  <div className={`tos-chat-bubble ${isMine ? 'mine' : ''}`}>
                    <div className="tos-chat-bubble-head">
                      <strong>{isMine ? 'You' : msg.senderName}</strong>
                      <span>{formatDateTime(msg.createdAt)}</span>
                    </div>
                    <p>{msg.content}</p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <form className="tos-chat-composer" onSubmit={handleSubmit}>
          <input
            className="tos-input"
            placeholder={targetMember ? `Message ${targetMember.name}…` : 'Message the team…'}
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy || !draft.trim()}>
            Send
          </button>
        </form>
      </section>
    </div>
  )
}

export function NotificationsDrawer({
  notifications,
  unreadCount,
  isBusy,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onOpenTask,
}) {
  return (
    <div className="tos-drawer-backdrop" onClick={onClose}>
      <aside className="tos-drawer" aria-label="Notifications" onClick={(e) => e.stopPropagation()}>
        <div className="tos-drawer-head">
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#6e6e73', letterSpacing: 1 }}>
              NOTIFICATIONS
            </span>
            <h3 style={{ margin: '2px 0 0', fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700, fontSize: 20 }}>
              Inbox ({unreadCount} unread)
            </h3>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {unreadCount > 0 && (
              <button
                type="button"
                className="tos-btn tos-btn-sm"
                disabled={isBusy}
                onClick={onMarkAllAsRead}
              >
                Mark all read
              </button>
            )}
            <button type="button" className="tos-btn tos-btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="tos-drawer-body">
          {notifications.length === 0 ? (
            <p style={{ color: '#84857c', fontSize: 13 }}>
              No notifications yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notifications.map((n) => (
                <div key={n.id} className={`tos-notif-card ${n.read ? '' : 'unread'}`}>
                  <div className="tos-notif-top">
                    <strong>{n.title}</strong>
                    <span className="tos-comment-time">{formatDateTime(n.createdAt)}</span>
                  </div>
                  <p className="tos-notif-msg">{n.message}</p>
                  <div className="tos-notif-actions">
                    {n.taskId && (
                      <button
                        type="button"
                        className="tos-btn tos-btn-sm"
                        onClick={() => {
                          onClose()
                          onOpenTask(n.taskId)
                        }}
                      >
                        Open task
                      </button>
                    )}
                    {!n.read && (
                      <button
                        type="button"
                        className="tos-btn tos-btn-sm"
                        onClick={() => onMarkAsRead(n.id)}
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
