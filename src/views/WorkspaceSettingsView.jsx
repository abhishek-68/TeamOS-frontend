import { useState } from 'react'
import { formatDateTime, getInitials } from '../utils/formatters.js'

export default function WorkspaceSettingsView({
  workspace,
  members,
  currentMember,
  currentRole,
  isOwner,
  isAdminOrOwner,
  isBusy,
  onUpdateWorkspace,
  onAddMember,
  onUpdateMemberRole,
  onRemoveMember,
  onOpenTransferOwner,
  onDeleteWorkspace,
}) {
  const [name, setName] = useState(workspace?.name || '')
  const [description, setDescription] = useState(workspace?.description || '')
  const [inviteEmail, setInviteEmail] = useState('')

  if (!workspace) return null

  async function handleWorkspaceSave(e) {
    e.preventDefault()
    if (!name.trim()) return
    await onUpdateWorkspace({
      name: name.trim(),
      description: description.trim(),
    })
  }

  async function handleInvite(e) {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    const ok = await onAddMember(inviteEmail.trim())
    if (ok) setInviteEmail('')
  }

  return (
    <div className="tos-settings-grid">
      <section className="tos-card tos-panel">
        <h3>Workspace Details</h3>
        <p className="tos-panel-sub">
          Manage how this workspace appears to your team.
        </p>

        <form onSubmit={handleWorkspaceSave} style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 540 }}>
          <div className="tos-field">
            <label htmlFor="ws-name">Workspace name</label>
            <input
              id="ws-name"
              className="tos-input"
              disabled={!isAdminOrOwner}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="tos-field">
            <label htmlFor="ws-desc">Description</label>
            <textarea
              id="ws-desc"
              className="tos-textarea"
              rows={2}
              disabled={!isAdminOrOwner}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {isAdminOrOwner && (
            <div>
              <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
                Save workspace
              </button>
            </div>
          )}
        </form>
      </section>

      <section className="tos-card tos-panel">
        <h3>Team Members ({members.length})</h3>
        <p className="tos-panel-sub">
          Add registered TeamOS users by email and manage workspace permissions.
        </p>

        {isAdminOrOwner && (
          <form className="tos-inline-form" onSubmit={handleInvite} style={{ maxWidth: 460, marginBottom: 18 }}>
            <input
              type="email"
              className="tos-input"
              placeholder="teammate@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
            />
            <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
              Add member
            </button>
          </form>
        )}

        <div className="tos-table-wrap">
          <table className="tos-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const isSelf = currentMember?.userId === member.userId
                const canChangeRole =
                  member.role !== 'OWNER' &&
                  (isOwner || (currentRole === 'ADMIN' && member.role !== 'ADMIN'))
                const canRemove =
                  member.role !== 'OWNER' &&
                  (isSelf || isOwner || (currentRole === 'ADMIN' && member.role !== 'ADMIN'))

                return (
                  <tr key={member.userId}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <span className="tos-avatar sm">{getInitials(member.name)}</span>
                        <strong>{member.name}</strong>
                        {isSelf && <span style={{ fontSize: 11, color: '#8e734c' }}>(You)</span>}
                      </div>
                    </td>
                    <td>{member.email}</td>
                    <td>
                      {canChangeRole ? (
                        <select
                          className="tos-select"
                          style={{ height: 30 }}
                          value={member.role}
                          disabled={isBusy}
                          onChange={(e) => onUpdateMemberRole(member.userId, e.target.value)}
                        >
                          {isOwner && <option value="ADMIN">ADMIN</option>}
                          <option value="MEMBER">MEMBER</option>
                          <option value="VIEWER">VIEWER</option>
                        </select>
                      ) : (
                        <span className="tos-role-pill">{member.role}</span>
                      )}
                    </td>
                    <td style={{ color: '#7d7e75', fontSize: 12 }}>{formatDateTime(member.joinedAt)}</td>
                    <td>
                      {canRemove ? (
                        <button
                          type="button"
                          className="tos-btn tos-btn-danger tos-btn-sm"
                          disabled={isBusy}
                          onClick={() => {
                            const promptText = isSelf
                              ? `Leave workspace "${workspace.name}"?`
                              : `Remove ${member.name} from "${workspace.name}"?`
                            if (window.confirm(promptText)) {
                              onRemoveMember(member.userId)
                            }
                          }}
                        >
                          {isSelf ? 'Leave' : 'Remove'}
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: '#a5a69e' }}>—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {isOwner && (
        <section className="tos-card tos-panel tos-danger-zone">
          <h3>Ownership & Danger Zone</h3>
          <p className="tos-panel-sub">
            Transfer ownership to another member before leaving, or permanently delete this workspace and all its projects/tasks.
          </p>
          <div className="tos-actions-row">
            {members.length > 1 && (
              <button type="button" className="tos-btn" onClick={onOpenTransferOwner}>
                Transfer ownership
              </button>
            )}
            <button
              type="button"
              className="tos-btn tos-btn-danger"
              disabled={isBusy}
              onClick={() => {
                if (
                  window.confirm(
                    `Permanently delete "${workspace.name}", including all projects, tasks, and comments?`,
                  )
                ) {
                  onDeleteWorkspace()
                }
              }}
            >
              Delete workspace
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
