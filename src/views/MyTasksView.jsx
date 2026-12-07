import { formatDate, formatEnumLabel } from '../utils/formatters.js'

export default function MyTasksView({ tasks, projects, onOpenTask }) {
  const projectMap = new Map(projects.map((p) => [p.id, p.name]))

  return (
    <div>
      <div className="tos-card tos-project-hero" style={{ marginBottom: 18 }}>
        <div>
          <h1 className="tos-header-title">My Assigned Tasks</h1>
          <p className="tos-project-desc">
            Every task assigned to you across all projects in this workspace.
          </p>
        </div>
      </div>

      <div className="tos-card tos-table-wrap">
        <table className="tos-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#85867e', padding: 32 }}>
                  You don’t have any tasks assigned in this workspace yet.
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr key={task.id} className="clickable" onClick={() => onOpenTask(task.id)}>
                  <td>
                    <strong style={{ color: '#292b27' }}>{task.title}</strong>
                  </td>
                  <td>{projectMap.get(task.projectId) || `Project #${task.projectId}`}</td>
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
                  <td>{task.dueDate ? formatDate(task.dueDate) : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
