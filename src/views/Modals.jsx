import { useState } from 'react'
import { PROJECT_STATUSES } from '../models/projectModel.js'
import { TASK_PRIORITIES } from '../models/taskModel.js'
import { formatEnumLabel } from '../utils/formatters.js'

function ModalFrame({ title, onClose, children }) {
  return (
    <div className="tos-modal-backdrop" onClick={onClose}>
      <div className="tos-modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="tos-modal-head">
          <h3>{title}</h3>
          <button type="button" className="tos-btn tos-btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function WorkspaceModal({ initial, isBusy, onClose, onSubmit }) {
  const isEdit = Boolean(initial)
  const [name, setName] = useState(initial?.name || '')
  const [description, setDescription] = useState(initial?.description || '')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    await onSubmit({ name: name.trim(), description: description.trim() })
  }

  return (
    <ModalFrame title={isEdit ? 'Edit workspace' : 'Create workspace'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="tos-modal-body">
          <div className="tos-field">
            <label htmlFor="modal-ws-name">Workspace name</label>
            <input
              id="modal-ws-name"
              className="tos-input"
              placeholder="e.g. Core Engineering"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="tos-field">
            <label htmlFor="modal-ws-desc">Description</label>
            <textarea
              id="modal-ws-desc"
              className="tos-textarea"
              rows={3}
              maxLength={500}
              placeholder="What does this team focus on?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <div className="tos-modal-foot">
          <button type="button" className="tos-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
            {isBusy ? 'Saving…' : isEdit ? 'Save changes' : 'Create workspace'}
          </button>
        </div>
      </form>
    </ModalFrame>
  )
}

export function ProjectModal({ initial, isBusy, onClose, onSubmit }) {
  const isEdit = Boolean(initial)
  const [name, setName] = useState(initial?.name || '')
  const [description, setDescription] = useState(initial?.description || '')
  const [status, setStatus] = useState(initial?.status || 'PLANNING')
  const [startDate, setStartDate] = useState(initial?.startDate || '')
  const [dueDate, setDueDate] = useState(initial?.dueDate || '')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    const payload = {
      name: name.trim(),
      description: description.trim(),
      startDate: startDate || null,
      dueDate: dueDate || null,
    }
    if (isEdit) {
      payload.status = status
    }
    await onSubmit(payload)
  }

  return (
    <ModalFrame title={isEdit ? 'Edit project' : 'Create project'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="tos-modal-body">
          <div className="tos-field">
            <label htmlFor="modal-proj-name">Project name</label>
            <input
              id="modal-proj-name"
              className="tos-input"
              placeholder="e.g. TeamOS Release v1"
              maxLength={150}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="tos-field">
            <label htmlFor="modal-proj-desc">Description</label>
            <textarea
              id="modal-proj-desc"
              className="tos-textarea"
              rows={3}
              maxLength={1000}
              placeholder="Goals, milestones, or scope…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {isEdit && (
            <div className="tos-field">
              <label htmlFor="modal-proj-status">Status</label>
              <select
                id="modal-proj-status"
                className="tos-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>{formatEnumLabel(s)}</option>
                ))}
              </select>
            </div>
          )}

          <div className="tos-field-grid">
            <div className="tos-field">
              <label htmlFor="modal-proj-start">Start date</label>
              <input
                id="modal-proj-start"
                type="date"
                className="tos-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="tos-field">
              <label htmlFor="modal-proj-due">Due date</label>
              <input
                id="modal-proj-due"
                type="date"
                className="tos-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="tos-modal-foot">
          <button type="button" className="tos-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
            {isBusy ? 'Saving…' : isEdit ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </ModalFrame>
  )
}

export function TaskModal({ members, isBusy, onClose, onSubmit }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [dueDate, setDueDate] = useState('')
  const [assigneeId, setAssigneeId] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
      assigneeId: assigneeId ? Number(assigneeId) : null,
    })
  }

  return (
    <ModalFrame title="Create task" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="tos-modal-body">
          <div className="tos-field">
            <label htmlFor="modal-task-title">Task title</label>
            <input
              id="modal-task-title"
              className="tos-input"
              placeholder="e.g. Design task filtering endpoint"
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="tos-field">
            <label htmlFor="modal-task-desc">Description</label>
            <textarea
              id="modal-task-desc"
              className="tos-textarea"
              rows={3}
              maxLength={2000}
              placeholder="Implementation details or acceptance criteria…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="tos-field-grid">
            <div className="tos-field">
              <label htmlFor="modal-task-priority">Priority</label>
              <select
                id="modal-task-priority"
                className="tos-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{formatEnumLabel(p)}</option>
                ))}
              </select>
            </div>

            <div className="tos-field">
              <label htmlFor="modal-task-due">Due date</label>
              <input
                id="modal-task-due"
                type="date"
                className="tos-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="tos-field">
            <label htmlFor="modal-task-assignee">Assignee</label>
            <select
              id="modal-task-assignee"
              className="tos-select"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>{m.name} ({m.role})</option>
              ))}
            </select>
          </div>
        </div>
        <div className="tos-modal-foot">
          <button type="button" className="tos-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy}>
            {isBusy ? 'Creating…' : 'Create task'}
          </button>
        </div>
      </form>
    </ModalFrame>
  )
}

export function TransferOwnerModal({ members, currentUserId, isBusy, onClose, onSubmit }) {
  const candidates = members.filter((m) => m.userId !== currentUserId)
  const [selectedUserId, setSelectedUserId] = useState(candidates[0]?.userId ?? '')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selectedUserId) return
    await onSubmit(selectedUserId)
  }

  return (
    <ModalFrame title="Transfer ownership" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="tos-modal-body">
          <p style={{ margin: 0, fontSize: 13, color: '#6b6d65', lineHeight: 1.55 }}>
            Choose a workspace member to become the new <strong>OWNER</strong>. Your role will change to <strong>ADMIN</strong>.
          </p>
          <div className="tos-field">
            <label htmlFor="modal-transfer-user">New owner</label>
            <select
              id="modal-transfer-user"
              className="tos-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
            >
              {candidates.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.name} ({m.email}) — {m.role}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="tos-modal-foot">
          <button type="button" className="tos-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy || !selectedUserId}>
            {isBusy ? 'Transferring…' : 'Confirm transfer'}
          </button>
        </div>
      </form>
    </ModalFrame>
  )
}
