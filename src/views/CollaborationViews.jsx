import { useState } from 'react'
import { formatDateTime, formatEnumLabel, getInitials } from '../utils/formatters.js'

export function ActivityFeedView({ activities, projects, onOpenProjectActivity, projectFilterId }) {
  return (
    <div>
      <div className="tos-card tos-project-hero" style={{ marginBottom: 18 }}>
        <div className="tos-project-hero-top">
          <div>
            <h1 className="tos-header-title">Team Activity Feed</h1>
            <p className="tos-project-desc">
              Real-time audit trail of workspace updates, projects, tasks, assignments, and comments.
            </p>
          </div>
          <select
            className="tos-select"
            value={projectFilterId ?? ''}
            onChange={(e) => onOpenProjectActivity(e.target.value ? Number(e.target.value) : null)}
            aria-label="Filter activity by project"
          >
            <option value="">All workspace activity</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="tos-card tos-panel">
        {activities.length === 0 ? (
          <p style={{ margin: 0, color: '#85867e', fontSize: 13 }}>
            No activity recorded yet. Create a project or task to see live events here.
          </p>
        ) : (
          <div className="tos-activity-list">
            {activities.map((item) => (
              <div key={item.id} className="tos-activity-row">
                <span className="tos-avatar sm">{getInitials(item.actorName)}</span>
                <div className="tos-activity-body">
                  <div className="tos-activity-summary">{item.summary}</div>
                  <div className="tos-activity-meta">
                    <span className="tos-badge tos-badge-status-TODO">{formatEnumLabel(item.type)}</span>
                    <span>{formatDateTime(item.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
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
            {wsStatus === 'connected' ? '● Live' : wsStatus === 'connecting' ? '○ Connecting' : '○ REST Mode'}
          </span>
        </div>

        <div className="tos-chat-messages">
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', color: '#8a8b82', fontSize: 13 }}>
              No messages yet. Say hello to start the conversation.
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
              You’re all caught up. Task assignments, comments, and direct messages will appear here.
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
