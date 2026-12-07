import { useState } from 'react'
import { MEETING_STATUSES } from '../models/meetingModel.js'
import { formatDateTime, formatEnumLabel, getInitials } from '../utils/formatters.js'
import UiIcon from './UiIcon.jsx'

function MeetingDetailPanel({
  meeting,
  members,
  currentMember,
  isAdminOrOwner,
  canWrite,
  isBusy,
  onUpdateMeeting,
  onDeleteMeeting,
  onUpdateRsvp,
  onAddActionItem,
  onToggleActionItem,
  onDeleteActionItem,
  aiSummary,
  onSummarizeMeeting,
}) {
  const [agenda, setAgenda] = useState(meeting.agenda || '')
  const [notes, setNotes] = useState(meeting.notes || '')
  const [outcomes, setOutcomes] = useState(meeting.outcomes || '')
  const [status, setStatus] = useState(meeting.status)
  const [actionTitle, setActionTitle] = useState('')
  const [actionAssigneeId, setActionAssigneeId] = useState('')

  const canDelete = isAdminOrOwner || (currentMember && meeting.organizerId === currentMember.userId)
  const myAttendee = meeting.attendees?.find((a) => a.userId === currentMember?.userId)

  async function handleSaveNotes(e) {
    e.preventDefault()
    await onUpdateMeeting(meeting.id, {
      agenda,
      notes,
      outcomes,
      status,
    })
  }

  async function handleAddAction(e) {
    e.preventDefault()
    if (!actionTitle.trim()) return
    const ok = await onAddActionItem(meeting.id, {
      title: actionTitle.trim(),
      assigneeId: actionAssigneeId ? Number(actionAssigneeId) : null,
    })
    if (ok) {
      setActionTitle('')
      setActionAssigneeId('')
    }
  }

  return (
    <section className="tos-card tos-panel">
      <div className="tos-project-hero-top" style={{ marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 className="tos-header-title" style={{ fontSize: 24 }}>{meeting.title}</h2>
            <span className={`tos-badge tos-badge-status-${meeting.status}`}>
              {formatEnumLabel(meeting.status)}
            </span>
          </div>
          <p className="tos-project-desc">
            {formatDateTime(meeting.scheduledAt)} · {meeting.durationMinutes} min · Organizer: <strong>{meeting.organizerName}</strong>
            {meeting.locationOrLink && <> · {meeting.locationOrLink}</>}
          </p>
        </div>
        <div className="tos-actions-row">
          {onSummarizeMeeting && (
            <button
              type="button"
              className="tos-btn tos-btn-sm"
              disabled={isBusy}
              onClick={() => onSummarizeMeeting(meeting.id, canWrite)}
            >
              <UiIcon name="teampilot" size={14} />
              <span>{canWrite ? 'AI Extract Actions' : 'AI Summarize'}</span>
            </button>
          )}
          <button
            type="button"
            className={`tos-btn tos-btn-sm ${myAttendee?.status === 'ACCEPTED' ? 'tos-btn-primary' : ''}`}
            disabled={isBusy}
            onClick={() => onUpdateRsvp(meeting.id, 'ACCEPTED')}
          >
            Accept
          </button>
          <button
            type="button"
            className={`tos-btn tos-btn-sm ${myAttendee?.status === 'DECLINED' ? 'tos-btn-danger' : ''}`}
            disabled={isBusy}
            onClick={() => onUpdateRsvp(meeting.id, 'DECLINED')}
          >
            Decline
          </button>
          {canDelete && (
            <button
              type="button"
              className="tos-btn tos-btn-danger tos-btn-sm"
              disabled={isBusy}
              onClick={() => {
                if (window.confirm(`Delete meeting "${meeting.title}"?`)) {
                  onDeleteMeeting(meeting.id)
                }
              }}
            >
              <UiIcon name="trash" size={13} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {aiSummary && aiSummary.meetingId === meeting.id && (
        <div className="tos-comment-card" style={{ marginBottom: 16 }}>
          <div className="tos-comment-head">
            <strong>TeamPilot AI Summary</strong>
            <span className="tos-role-pill">{aiSummary.provider}</span>
          </div>
          <p className="tos-comment-body" style={{ marginBottom: 8 }}>{aiSummary.summary}</p>
          {aiSummary.keyDecisions?.length > 0 && (
            <div style={{ fontSize: 12, color: '#55574f' }}>
              <strong>Key Decisions:</strong>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                {aiSummary.keyDecisions.map((d, idx) => <li key={idx}>{d}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      <div style={{ marginBottom: 18 }}>
        <h4 className="tos-section-title">Attendees ({meeting.attendees?.length || 0})</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(meeting.attendees || []).map((att) => (
            <span key={att.userId} className="tos-stat-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="tos-avatar sm">{getInitials(att.name)}</span>
              <span>{att.name}</span>
              <strong style={{ fontSize: 10 }}>{att.status}</strong>
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleSaveNotes} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        <div className="tos-field-grid">
          <div className="tos-field">
            <label htmlFor="mtg-status">Status</label>
            <select
              id="mtg-status"
              className="tos-select"
              disabled={!canWrite}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {MEETING_STATUSES.map((s) => (
                <option key={s} value={s}>{formatEnumLabel(s)}</option>
              ))}
            </select>
          </div>
          <div className="tos-field">
            <label>Project</label>
            <div className="tos-input" style={{ display: 'flex', alignItems: 'center', background: '#fbfaf7' }}>
              {meeting.projectName || 'Workspace-wide'}
            </div>
          </div>
        </div>

        <div className="tos-field">
          <label htmlFor="mtg-agenda">Agenda</label>
          <textarea
            id="mtg-agenda"
            className="tos-textarea"
            rows={2}
            disabled={!canWrite}
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
          />
        </div>

        <div className="tos-field">
          <label htmlFor="mtg-notes">Meeting Notes</label>
          <textarea
            id="mtg-notes"
            className="tos-textarea"
            rows={3}
            disabled={!canWrite}
            placeholder="Capture key discussion points…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="tos-field">
          <label htmlFor="mtg-outcomes">Outcomes & Decisions</label>
          <textarea
            id="mtg-outcomes"
            className="tos-textarea"
            rows={2}
            disabled={!canWrite}
            placeholder="Record decisions and takeaways…"
            value={outcomes}
            onChange={(e) => setOutcomes(e.target.value)}
          />
        </div>

        {canWrite && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="tos-btn tos-btn-primary tos-btn-sm" disabled={isBusy}>
              Save meeting notes
            </button>
          </div>
        )}
      </form>

      <section>
        <h4 className="tos-section-title">Follow-up Action Items ({meeting.actionItems?.length || 0})</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(meeting.actionItems || []).length === 0 ? (
            <span style={{ fontSize: 12.5, color: '#8a8b82' }}>No action items yet.</span>
          ) : (
            meeting.actionItems.map((item) => (
              <div key={item.id} className="tos-subtask-item">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: canWrite ? 'pointer' : 'default' }}>
                  <input
                    type="checkbox"
                    checked={item.completed}
                    disabled={!canWrite || isBusy}
                    onChange={(e) => onToggleActionItem(meeting.id, item.id, e.target.checked)}
                  />
                  <span style={{ textDecoration: item.completed ? 'line-through' : 'none', fontSize: 13 }}>
                    {item.title}
                  </span>
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {item.assigneeName && <span className="tos-stat-pill">{item.assigneeName}</span>}
                  {canWrite && (
                    <button
                      type="button"
                      className="tos-btn tos-btn-sm"
                      style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                      onClick={() => onDeleteActionItem(meeting.id, item.id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {canWrite && (
          <form className="tos-inline-form" onSubmit={handleAddAction}>
            <input
              className="tos-input"
              placeholder="Add follow-up action item…"
              value={actionTitle}
              onChange={(e) => setActionTitle(e.target.value)}
            />
            <select
              className="tos-select"
              value={actionAssigneeId}
              onChange={(e) => setActionAssigneeId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>{m.name}</option>
              ))}
            </select>
            <button type="submit" className="tos-btn tos-btn-sm" disabled={isBusy}>
              Add
            </button>
          </form>
        )}
      </section>
    </section>
  )
}

export function MeetingsView({
  meetings,
  selectedMeeting,
  projects,
  members,
  currentMember,
  isAdminOrOwner,
  canWrite,
  isBusy,
  onSelectMeeting,
  onCreateMeeting,
  onUpdateMeeting,
  onDeleteMeeting,
  onUpdateRsvp,
  onAddActionItem,
  onToggleActionItem,
  onDeleteActionItem,
  aiSummary,
  onSummarizeMeeting,
}) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [durationMinutes, setDurationMinutes] = useState(30)
  const [locationOrLink, setLocationOrLink] = useState('')
  const [projectId, setProjectId] = useState('')
  const [agenda, setAgenda] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    if (!title.trim() || !scheduledAt) return
    const ok = await onCreateMeeting({
      title: title.trim(),
      scheduledAt: scheduledAt.length === 16 ? `${scheduledAt}:00` : scheduledAt,
      durationMinutes: Number(durationMinutes) || 30,
      locationOrLink: locationOrLink.trim() || null,
      projectId: projectId ? Number(projectId) : null,
      agenda: agenda.trim() || null,
      attendeeIds: members.map((m) => m.userId),
    })
    if (ok) {
      setTitle('')
      setScheduledAt('')
      setLocationOrLink('')
      setAgenda('')
      setShowForm(false)
    }
  }

  return (
    <div>
      <div className="tos-card tos-project-hero" style={{ marginBottom: 18 }}>
        <div className="tos-project-hero-top">
          <div>
            <h1 className="tos-header-title">Meetings</h1>
            <p className="tos-project-desc">
              Schedule team syncs, capture agendas and notes, and track follow-up action items.
            </p>
          </div>
          {canWrite && (
            <button
              type="button"
              className="tos-btn tos-btn-primary"
              onClick={() => setShowForm((prev) => !prev)}
            >
              {!showForm && <UiIcon name="calendar" size={14} />}
              <span>{showForm ? 'Cancel' : 'Schedule meeting'}</span>
            </button>
          )}
        </div>

        {showForm && (
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 12, borderTop: '1px solid #f0ede6' }}>
            <div className="tos-field-grid">
              <div className="tos-field">
                <label htmlFor="new-mtg-title">Meeting title</label>
                <input
                  id="new-mtg-title"
                  className="tos-input"
                  placeholder="e.g. Weekly Sprint Sync"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="tos-field">
                <label htmlFor="new-mtg-time">Date & time</label>
                <input
                  id="new-mtg-time"
                  type="datetime-local"
                  className="tos-input"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  required
                />
              </div>
              <div className="tos-field">
                <label htmlFor="new-mtg-dur">Duration (min)</label>
                <input
                  id="new-mtg-dur"
                  type="number"
                  min={5}
                  max={480}
                  className="tos-input"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </div>
              <div className="tos-field">
                <label htmlFor="new-mtg-proj">Project (optional)</label>
                <select
                  id="new-mtg-proj"
                  className="tos-select"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  <option value="">Workspace-wide</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="tos-field">
              <label htmlFor="new-mtg-link">Location or Meeting Link</label>
              <input
                id="new-mtg-link"
                className="tos-input"
                placeholder="https://meet.google.com/... or Room 4B"
                value={locationOrLink}
                onChange={(e) => setLocationOrLink(e.target.value)}
              />
            </div>
            <div className="tos-field">
              <label htmlFor="new-mtg-agenda">Agenda</label>
              <textarea
                id="new-mtg-agenda"
                className="tos-textarea"
                rows={2}
                placeholder="Topics to cover…"
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
                Create meeting & invite workspace
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="tos-chat-layout">
        <aside className="tos-card tos-chat-channels">
          <div className="tos-chat-section-label">Scheduled ({meetings.length})</div>
          {meetings.length === 0 ? (
            <div style={{ padding: '6px 10px', fontSize: 12, color: '#8c8d84' }}>
              No meetings yet.
            </div>
          ) : (
            meetings.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`tos-chat-channel-btn ${selectedMeeting?.id === m.id ? 'active' : ''}`}
                onClick={() => onSelectMeeting(m.id)}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="tos-project-name">{m.title}</div>
                  <div style={{ fontSize: 10.5, color: '#8a8b82' }}>{formatDateTime(m.scheduledAt)}</div>
                </div>
              </button>
            ))
          )}
        </aside>

        <div>
          {selectedMeeting ? (
            <MeetingDetailPanel
              key={selectedMeeting.id}
              meeting={selectedMeeting}
              members={members}
              currentMember={currentMember}
              isAdminOrOwner={isAdminOrOwner}
              canWrite={canWrite}
              isBusy={isBusy}
              onUpdateMeeting={onUpdateMeeting}
              onDeleteMeeting={onDeleteMeeting}
              onUpdateRsvp={onUpdateRsvp}
              onAddActionItem={onAddActionItem}
              onToggleActionItem={onToggleActionItem}
              onDeleteActionItem={onDeleteActionItem}
              aiSummary={aiSummary}
              onSummarizeMeeting={onSummarizeMeeting}
            />
          ) : (
            <div className="tos-card tos-empty-state" style={{ margin: 0 }}>
              <p style={{ margin: 0 }}>Select a meeting to view agenda, notes, and action items.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function DocumentEditorPanel({
  doc,
  versions,
  projects,
  currentMember,
  isAdminOrOwner,
  canWrite,
  isBusy,
  onUpdateDocument,
  onDeleteDocument,
  onRestoreVersion,
}) {
  const [title, setTitle] = useState(doc.title)
  const [content, setContent] = useState(doc.content)
  const [tags, setTags] = useState(doc.tags || '')
  const [projectId, setProjectId] = useState(doc.projectId ?? '')
  const [changeSummary, setChangeSummary] = useState('')

  const canDelete = isAdminOrOwner || (currentMember && doc.createdBy === currentMember.userId)

  async function handleSave(e) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    const ok = await onUpdateDocument(doc.id, {
      title: title.trim(),
      content,
      tags: tags.trim(),
      projectId: projectId ? Number(projectId) : null,
      changeSummary: changeSummary.trim() || null,
    })
    if (ok) setChangeSummary('')
  }

  return (
    <section className="tos-card tos-panel">
      <div className="tos-project-hero-top" style={{ marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 className="tos-header-title" style={{ fontSize: 24 }}>{doc.title}</h2>
            <span className="tos-role-pill">v{doc.currentVersion}</span>
          </div>
          <p className="tos-project-desc">
            Last edited by <strong>{doc.lastEditedByName}</strong> · {formatDateTime(doc.updatedAt)}
          </p>
        </div>
        {canDelete && (
          <button
            type="button"
            className="tos-btn tos-btn-danger tos-btn-sm"
            disabled={isBusy}
            onClick={() => {
              if (window.confirm(`Delete document "${doc.title}" and all versions?`)) {
                onDeleteDocument(doc.id)
              }
            }}
          >
            <UiIcon name="trash" size={13} />
            <span>Delete</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
        <div className="tos-field-grid">
          <div className="tos-field">
            <label htmlFor="doc-title">Title</label>
            <input
              id="doc-title"
              className="tos-input"
              disabled={!canWrite}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="tos-field">
            <label htmlFor="doc-project">Project</label>
            <select
              id="doc-project"
              className="tos-select"
              disabled={!canWrite}
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              <option value="">Workspace-wide</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="tos-field">
          <label htmlFor="doc-tags">Tags</label>
          <input
            id="doc-tags"
            className="tos-input"
            disabled={!canWrite}
            placeholder="e.g. architecture, api, onboarding"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>

        <div className="tos-field">
          <label htmlFor="doc-content">Content</label>
          <textarea
            id="doc-content"
            className="tos-textarea"
            rows={9}
            disabled={!canWrite}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        {canWrite && (
          <div className="tos-inline-form">
            <input
              className="tos-input"
              placeholder="Change summary for new version (optional)…"
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
            />
            <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
              Save new version
            </button>
          </div>
        )}
      </form>

      <section>
        <h4 className="tos-section-title">Version History ({versions.length})</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {versions.map((ver) => (
            <div key={ver.id} className="tos-subtask-item">
              <div>
                <strong style={{ fontSize: 12.5 }}>v{ver.versionNumber}</strong>
                <span style={{ fontSize: 12, color: '#6b6d65', marginLeft: 8 }}>
                  {ver.changeSummary || 'Snapshot'} · by {ver.editedByName} ({formatDateTime(ver.createdAt)})
                </span>
              </div>
              {canWrite && ver.versionNumber !== doc.currentVersion && (
                <button
                  type="button"
                  className="tos-btn tos-btn-sm"
                  disabled={isBusy}
                  onClick={() => onRestoreVersion(doc.id, ver.versionNumber)}
                >
                  Restore
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}

export function DocumentsView({
  documents,
  selectedDocument,
  documentVersions,
  documentSearch,
  projects,
  currentMember,
  isAdminOrOwner,
  canWrite,
  isBusy,
  onChangeSearch,
  onSelectDocument,
  onCreateDocument,
  onUpdateDocument,
  onDeleteDocument,
  onRestoreVersion,
}) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [projectId, setProjectId] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    const ok = await onCreateDocument({
      title: title.trim(),
      content,
      tags: tags.trim() || null,
      projectId: projectId ? Number(projectId) : null,
    })
    if (ok) {
      setTitle('')
      setContent('')
      setTags('')
      setShowForm(false)
    }
  }

  return (
    <div>
      <div className="tos-card tos-project-hero" style={{ marginBottom: 18 }}>
        <div className="tos-project-hero-top">
          <div>
            <h1 className="tos-header-title">Team Documents</h1>
            <p className="tos-project-desc">
              Create shared specs, notes, and runbooks with automatic version history.
            </p>
          </div>
          <div className="tos-actions-row">
            <input
              type="search"
              className="tos-input"
              placeholder="Search docs…"
              value={documentSearch}
              onChange={(e) => onChangeSearch(e.target.value)}
            />
            {canWrite && (
              <button
                type="button"
                className="tos-btn tos-btn-primary"
                onClick={() => setShowForm((prev) => !prev)}
              >
                {!showForm && <UiIcon name="file-text" size={14} />}
                <span>{showForm ? 'Cancel' : 'New document'}</span>
              </button>
            )}
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 12, borderTop: '1px solid #f0ede6' }}>
            <div className="tos-field-grid">
              <div className="tos-field">
                <label htmlFor="new-doc-title">Title</label>
                <input
                  id="new-doc-title"
                  className="tos-input"
                  placeholder="e.g. Phase 4 Architecture RFC"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="tos-field">
                <label htmlFor="new-doc-proj">Project (optional)</label>
                <select
                  id="new-doc-proj"
                  className="tos-select"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  <option value="">Workspace-wide</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="tos-field">
              <label htmlFor="new-doc-tags">Tags</label>
              <input
                id="new-doc-tags"
                className="tos-input"
                placeholder="spec, backend, guide"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>
            <div className="tos-field">
              <label htmlFor="new-doc-content">Content</label>
              <textarea
                id="new-doc-content"
                className="tos-textarea"
                rows={5}
                placeholder="Write document content…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
                Create document
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="tos-chat-layout">
        <aside className="tos-card tos-chat-channels">
          <div className="tos-chat-section-label">Documents ({documents.length})</div>
          {documents.length === 0 ? (
            <div style={{ padding: '6px 10px', fontSize: 12, color: '#8c8d84' }}>
              No documents found.
            </div>
          ) : (
            documents.map((doc) => (
              <button
                key={doc.id}
                type="button"
                className={`tos-chat-channel-btn ${selectedDocument?.id === doc.id ? 'active' : ''}`}
                onClick={() => onSelectDocument(doc.id)}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="tos-project-name">{doc.title}</div>
                  <div style={{ fontSize: 10.5, color: '#8a8b82' }}>v{doc.currentVersion}</div>
                </div>
              </button>
            ))
          )}
        </aside>

        <div>
          {selectedDocument ? (
            <DocumentEditorPanel
              key={`${selectedDocument.id}-v${selectedDocument.currentVersion}`}
              doc={selectedDocument}
              versions={documentVersions}
              projects={projects}
              currentMember={currentMember}
              isAdminOrOwner={isAdminOrOwner}
              canWrite={canWrite}
              isBusy={isBusy}
              onUpdateDocument={onUpdateDocument}
              onDeleteDocument={onDeleteDocument}
              onRestoreVersion={onRestoreVersion}
            />
          ) : (
            <div className="tos-card tos-empty-state" style={{ margin: 0 }}>
              <p style={{ margin: 0 }}>Select a document to read, edit, or browse version history.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
