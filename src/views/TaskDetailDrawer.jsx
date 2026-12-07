import { useState } from 'react'
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/taskModel.js'
import { formatDateTime, formatEnumLabel, getInitials } from '../utils/formatters.js'
import UiIcon from './UiIcon.jsx'

export default function TaskDetailDrawer({
  task,
  subtasks,
  comments,
  members,
  currentMember,
  isAdminOrOwner,
  canWriteTasks,
  isBusy,
  isLoading,
  onClose,
  onOpenTask,
  onUpdateTask,
  onAssignTask,
  onDeleteTask,
  onCreateSubtask,
  onBreakdownWithAi,
  onAddComment,
  onDeleteComment,
}) {
  const [title, setTitle] = useState(task?.title || '')
  const [description, setDescription] = useState(task?.description || '')
  const [dueDate, setDueDate] = useState(task?.dueDate || '')
  const [subtaskTitle, setSubtaskTitle] = useState('')
  const [commentText, setCommentText] = useState('')

  if (!task) return null

  const canDeleteTask =
    isAdminOrOwner || (currentMember && task.createdBy === currentMember.userId)

  async function handleSaveDetails(e) {
    e.preventDefault()
    if (!title.trim()) return
    await onUpdateTask(task.id, {
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null,
    })
  }

  async function handleAddSubtask(e) {
    e.preventDefault()
    if (!subtaskTitle.trim()) return
    const ok = await onCreateSubtask(task.id, {
      title: subtaskTitle.trim(),
      priority: 'MEDIUM',
    })
    if (ok) setSubtaskTitle('')
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!commentText.trim()) return
    const ok = await onAddComment(task.id, commentText.trim())
    if (ok) setCommentText('')
  }

  return (
    <div className="tos-drawer-backdrop" onClick={onClose}>
      <aside
        className="tos-drawer"
        aria-label="Task details"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tos-drawer-head">
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9c8058', letterSpacing: 1 }}>
              TASK #{task.id}
            </span>
            {task.parentTaskId && (
              <button
                type="button"
                className="tos-subtask-link"
                style={{ display: 'block', fontSize: 12, color: '#7c623d', marginTop: 2 }}
                onClick={() => onOpenTask(task.parentTaskId)}
              >
                ↑ Back to parent task #{task.parentTaskId}
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {canDeleteTask && (
              <button
                type="button"
                className="tos-btn tos-btn-danger tos-btn-sm"
                disabled={isBusy}
                onClick={() => {
                  if (window.confirm(`Delete task "${task.title}" and any subtasks/comments?`)) {
                    onDeleteTask(task.id)
                  }
                }}
              >
                Delete
              </button>
            )}
            <button type="button" className="tos-btn tos-btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="tos-drawer-body">
          {isLoading ? (
            <p style={{ color: '#7b7c74', fontSize: 13 }}>Loading details…</p>
          ) : (
            <>
              <div className="tos-field-grid">
                <div className="tos-field">
                  <label htmlFor="drawer-status">Status</label>
                  <select
                    id="drawer-status"
                    className="tos-select"
                    disabled={!canWriteTasks || isBusy}
                    value={task.status}
                    onChange={(e) => onUpdateTask(task.id, { status: e.target.value })}
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s} value={s}>{formatEnumLabel(s)}</option>
                    ))}
                  </select>
                </div>

                <div className="tos-field">
                  <label htmlFor="drawer-priority">Priority</label>
                  <select
                    id="drawer-priority"
                    className="tos-select"
                    disabled={!canWriteTasks || isBusy}
                    value={task.priority}
                    onChange={(e) => onUpdateTask(task.id, { priority: e.target.value })}
                  >
                    {TASK_PRIORITIES.map((p) => (
                      <option key={p} value={p}>{formatEnumLabel(p)}</option>
                    ))}
                  </select>
                </div>

                <div className="tos-field">
                  <label htmlFor="drawer-assignee">Assignee</label>
                  <select
                    id="drawer-assignee"
                    className="tos-select"
                    disabled={!canWriteTasks || isBusy}
                    value={task.assigneeId ?? ''}
                    onChange={(e) => onAssignTask(task.id, e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.userId} value={m.userId}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div className="tos-field">
                  <label>Created by</label>
                  <div className="tos-input" style={{ display: 'flex', alignItems: 'center', background: '#fbfaf7' }}>
                    {task.createdByName}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveDetails} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="tos-field">
                  <label htmlFor="drawer-title">Title</label>
                  <input
                    id="drawer-title"
                    className="tos-input"
                    disabled={!canWriteTasks}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="tos-field">
                  <label htmlFor="drawer-desc">Description</label>
                  <textarea
                    id="drawer-desc"
                    className="tos-textarea"
                    rows={3}
                    disabled={!canWriteTasks}
                    placeholder="Add context, acceptance criteria, or notes…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="tos-field">
                  <label htmlFor="drawer-due">Due date</label>
                  <input
                    id="drawer-due"
                    type="date"
                    className="tos-input"
                    disabled={!canWriteTasks}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                {canWriteTasks && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="tos-btn tos-btn-primary tos-btn-sm" disabled={isBusy}>
                      Save changes
                    </button>
                  </div>
                )}
              </form>

              <section>
                <h4 className="tos-section-title">
                  <span>Subtasks ({subtasks.length})</span>
                  {canWriteTasks && onBreakdownWithAi && (
                    <button
                      type="button"
                      className="tos-btn tos-btn-sm"
                      disabled={isBusy}
                      onClick={() => onBreakdownWithAi(task.id)}
                    >
                      <UiIcon name="teampilot" size={14} />
                      <span>AI Breakdown</span>
                    </button>
                  )}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {subtasks.length === 0 ? (
                    <span style={{ fontSize: 12.5, color: '#8a8b82' }}>No subtasks yet.</span>
                  ) : (
                    subtasks.map((sub) => (
                      <div key={sub.id} className="tos-subtask-item">
                        <button
                          type="button"
                          className="tos-subtask-link"
                          onClick={() => onOpenTask(sub.id)}
                        >
                          {sub.title}
                        </button>
                        <span className={`tos-badge tos-badge-status-${sub.status}`}>
                          {formatEnumLabel(sub.status)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {canWriteTasks && (
                  <form className="tos-inline-form" onSubmit={handleAddSubtask}>
                    <input
                      className="tos-input"
                      placeholder="Break this down with a subtask…"
                      value={subtaskTitle}
                      onChange={(e) => setSubtaskTitle(e.target.value)}
                    />
                    <button type="submit" className="tos-btn tos-btn-sm" disabled={isBusy}>
                      Add
                    </button>
                  </form>
                )}
              </section>

              <section>
                <h4 className="tos-section-title">
                  <span>Comments ({comments.length})</span>
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {comments.length === 0 ? (
                    <span style={{ fontSize: 12.5, color: '#8a8b82' }}>No comments yet. Start the discussion.</span>
                  ) : (
                    comments.map((comment) => {
                      const canDeleteComment =
                        isAdminOrOwner || (currentMember && comment.authorId === currentMember.userId)
                      return (
                        <div key={comment.id} className="tos-comment-card">
                          <div className="tos-comment-head">
                            <div className="tos-comment-author">
                              <span className="tos-avatar sm">{getInitials(comment.authorName)}</span>
                              <strong>{comment.authorName}</strong>
                              <span className="tos-comment-time">{formatDateTime(comment.createdAt)}</span>
                            </div>
                            {canDeleteComment && (
                              <button
                                type="button"
                                className="tos-btn tos-btn-sm"
                                style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                                onClick={() => onDeleteComment(task.id, comment.id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                          <p className="tos-comment-body">{comment.content}</p>
                        </div>
                      )
                    })
                  )}
                </div>

                {canWriteTasks && (
                  <form onSubmit={handleAddComment} style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <textarea
                      className="tos-textarea"
                      rows={2}
                      placeholder="Write a comment…"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="tos-btn tos-btn-primary tos-btn-sm" disabled={isBusy}>
                        Post comment
                      </button>
                    </div>
                  </form>
                )}
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
