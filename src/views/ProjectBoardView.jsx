import { TASK_PRIORITIES, TASK_STATUSES } from '../models/taskModel.js'
import { formatDate, formatEnumLabel, getInitials } from '../utils/formatters.js'
import UiIcon from './UiIcon.jsx'

export default function ProjectBoardView({
  project,
  tasks,
  members,
  filters,
  taskViewMode,
  isTasksLoading,
  isAdminOrOwner,
  canWriteTasks,
  onChangeViewMode,
  onUpdateFilters,
  onClearFilters,
  onOpenNewProject,
  onOpenEditProject,
  onDeleteProject,
  onOpenNewTask,
  onOpenTask,
  onQuickStatusChange,
}) {
  if (!project) {
    return (
      <div className="tos-card tos-empty-state">
        <h2>Create your first project</h2>
        <p>
          Projects organize your team’s tasks, deadlines, and discussions inside this workspace.
        </p>
        {isAdminOrOwner ? (
          <button type="button" className="tos-btn tos-btn-primary" onClick={onOpenNewProject}>
            + Create project
          </button>
        ) : (
          <p>Ask a workspace owner or admin to create a project.</p>
        )}
      </div>
    )
  }

  const todoCount = tasks.filter((t) => t.status === 'TODO').length
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW').length
  const doneCount = tasks.filter((t) => t.status === 'DONE').length
  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.assigneeId || filters.search)

  return (
    <div>
      <section className="tos-card tos-project-hero">
        <div className="tos-project-hero-top">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="tos-header-title">{project.name}</h1>
              <span className={`tos-badge tos-badge-status-${project.status}`}>
                {formatEnumLabel(project.status)}
              </span>
            </div>
            {project.description && <p className="tos-project-desc">{project.description}</p>}
          </div>

          <div className="tos-actions-row">
            {isAdminOrOwner && (
              <>
                <button type="button" className="tos-btn tos-btn-sm" onClick={onOpenEditProject}>
                  <UiIcon name="edit" size={13} />
                  <span>Edit project</span>
                </button>
                <button type="button" className="tos-btn tos-btn-danger tos-btn-sm" onClick={onDeleteProject}>
                  <UiIcon name="trash" size={13} />
                  <span>Delete</span>
                </button>
              </>
            )}
            {canWriteTasks && (
              <button type="button" className="tos-btn tos-btn-primary" onClick={onOpenNewTask}>
                <UiIcon name="plus" size={14} />
                <span>New task</span>
              </button>
            )}
          </div>
        </div>

        <div className="tos-project-meta-bar">
          <div className="tos-meta-chips">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <UiIcon name="user" size={13} />
              <span>Lead: <strong>{project.createdByName}</strong></span>
            </span>
            {project.startDate && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <UiIcon name="clock" size={13} />
                <span>Start: <strong>{formatDate(project.startDate)}</strong></span>
              </span>
            )}
            {project.dueDate && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <UiIcon name="calendar" size={13} />
                <span>Due: <strong>{formatDate(project.dueDate)}</strong></span>
              </span>
            )}
          </div>
          <div className="tos-stat-pills">
            <span className="tos-stat-pill">Total <strong>{tasks.length}</strong></span>
            <span className="tos-stat-pill">To Do <strong>{todoCount}</strong></span>
            <span className="tos-stat-pill">Active <strong>{inProgressCount}</strong></span>
            <span className="tos-stat-pill">Done <strong>{doneCount}</strong></span>
          </div>
        </div>
      </section>

      <section className="tos-card tos-toolbar" aria-label="Task filters">
        <div className="tos-filter-group">
          <input
            type="search"
            className="tos-input tos-search-input"
            placeholder="Search tasks by title or description…"
            value={filters.search}
            onChange={(e) => onUpdateFilters({ search: e.target.value })}
            aria-label="Search tasks"
          />

          <select
            className="tos-select"
            value={filters.status}
            onChange={(e) => onUpdateFilters({ status: e.target.value })}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>{formatEnumLabel(status)}</option>
            ))}
          </select>

          <select
            className="tos-select"
            value={filters.priority}
            onChange={(e) => onUpdateFilters({ priority: e.target.value })}
            aria-label="Filter by priority"
          >
            <option value="">All priorities</option>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{formatEnumLabel(priority)}</option>
            ))}
          </select>

          <select
            className="tos-select"
            value={filters.assigneeId}
            onChange={(e) => onUpdateFilters({ assigneeId: e.target.value })}
            aria-label="Filter by assignee"
          >
            <option value="">All assignees</option>
            {members.map((member) => (
              <option key={member.userId} value={member.userId}>{member.name}</option>
            ))}
          </select>

          {hasActiveFilters && (
            <button type="button" className="tos-btn tos-btn-sm" onClick={onClearFilters}>
              Clear
            </button>
          )}
        </div>

        <div className="tos-view-toggle" role="group" aria-label="Task layout">
          <button
            type="button"
            className={taskViewMode === 'board' ? 'active' : ''}
            onClick={() => onChangeViewMode('board')}
          >
            Board
          </button>
          <button
            type="button"
            className={taskViewMode === 'list' ? 'active' : ''}
            onClick={() => onChangeViewMode('list')}
          >
            List
          </button>
        </div>
      </section>

      {isTasksLoading ? (
        <div className="tos-card tos-empty-state">
          <p style={{ margin: 0 }}>Loading tasks…</p>
        </div>
      ) : taskViewMode === 'board' ? (
        <div className="tos-board">
          {TASK_STATUSES.map((status) => {
            const columnTasks = tasks.filter((t) => t.status === status)
            return (
              <div key={status} className="tos-column">
                <div className="tos-column-head">
                  <span className="tos-column-title">{formatEnumLabel(status)}</span>
                  <span className="tos-column-count">{columnTasks.length}</span>
                </div>

                <div className="tos-task-stack">
                  {columnTasks.length === 0 ? (
                    <div style={{ fontSize: 12, color: '#94958c', padding: '12px 4px', textAlign: 'center' }}>
                      No tasks
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className="tos-task-card"
                        onClick={() => onOpenTask(task.id)}
                      >
                        <div className="tos-task-card-top">
                          <span className={`tos-badge tos-badge-priority-${task.priority}`}>
                            {formatEnumLabel(task.priority)}
                          </span>
                          {canWriteTasks && (
                            <select
                              className="tos-mini-select"
                              value={task.status}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => onQuickStatusChange(task.id, e.target.value)}
                              aria-label={`Change status for ${task.title}`}
                            >
                              {TASK_STATUSES.map((s) => (
                                <option key={s} value={s}>{formatEnumLabel(s)}</option>
                              ))}
                            </select>
                          )}
                        </div>

                        <h3 className="tos-task-title">{task.title}</h3>

                        {task.parentTaskId && (
                          <div style={{ fontSize: 11, color: '#8f744c', marginBottom: 4 }}>
                            Subtask of #{task.parentTaskId}
                          </div>
                        )}

                        <div className="tos-task-card-foot">
                          <div className="tos-task-counts">
                            {task.dueDate && <span>Due {formatDate(task.dueDate)}</span>}
                            {task.subtaskCount > 0 && <span>{task.subtaskCount} sub</span>}
                            {task.commentCount > 0 && <span>{task.commentCount} msg</span>}
                          </div>
                          {task.assigneeName ? (
                            <span className="tos-avatar sm" title={task.assigneeName}>
                              {getInitials(task.assigneeName)}
                            </span>
                          ) : (
                            <span style={{ color: '#a5a69e' }}>Unassigned</span>
                          )}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="tos-card tos-table-wrap">
          <table className="tos-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due Date</th>
                <th>Activity</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#85867e', padding: 28 }}>
                    No tasks match your current filters.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.id} className="clickable" onClick={() => onOpenTask(task.id)}>
                    <td>
                      <strong style={{ color: '#292b27' }}>{task.title}</strong>
                      {task.parentTaskId && (
                        <div style={{ fontSize: 11, color: '#8f744c' }}>Subtask of #{task.parentTaskId}</div>
                      )}
                    </td>
                    <td>
                      <span className={`tos-badge tos-badge-status-${task.status}`}>
                        {formatEnumLabel(task.status)}
                      </span>
                    </td>
                    <td>
                      <span className={`tos-badge tos-badge-priority-${task.priority}`}>
                        {formatEnumLabel(task.priority)}
                      </span>
                    </td>
                    <td>{task.assigneeName || <span style={{ color: '#9d9e95' }}>Unassigned</span>}</td>
                    <td>{task.dueDate ? formatDate(task.dueDate) : '—'}</td>
                    <td style={{ color: '#787970', fontSize: 12 }}>
                      {task.subtaskCount} sub · {task.commentCount} comments
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
