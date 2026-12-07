import { useState } from 'react'
import { formatDate, formatEnumLabel } from '../utils/formatters.js'
import UiIcon from './UiIcon.jsx'

const SOURCE_ICONS = {
  PROJECT: 'layers',
  TASK: 'kanban',
  TASK_COMMENT: 'message-square',
  MEETING: 'calendar',
  DOCUMENT: 'file-text',
  CHAT_MESSAGE: 'message-square',
}

export default function AiAssistantView({
  projects,
  selectedProjectId,
  insights,
  answer,
  taskSuggestion,
  semanticResults = [],
  ragAnswer = null,
  isSearchBusy = false,
  canWriteTasks,
  isBusy,
  onSelectProject,
  onAnalyzeProject,
  onAskQuestion,
  onSuggestTask,
  onCreateSuggestedTask,
  onOpenTask,
  onReindexWorkspace,
  onSemanticSearch,
  onRagAsk,
  onOpenKnowledgeSource,
}) {
  const [question, setQuestion] = useState('')
  const [taskPrompt, setTaskPrompt] = useState('')
  const [semanticQuery, setSemanticQuery] = useState('')
  const [scopeToProject, setScopeToProject] = useState(false)
  const [selectedSourceType, setSelectedSourceType] = useState('')

  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0] ?? null
  const scopedProjectId = scopeToProject && activeProject ? activeProject.id : null
  const sourceTypeFilter = selectedSourceType ? [selectedSourceType] : null

  async function handleSemanticSearch(e) {
    e.preventDefault()
    if (!semanticQuery.trim() || !onSemanticSearch) return
    await onSemanticSearch(semanticQuery.trim(), scopedProjectId, sourceTypeFilter)
  }

  async function handleRagAsk() {
    if (!semanticQuery.trim() || !onRagAsk) return
    await onRagAsk(semanticQuery.trim(), scopedProjectId)
  }

  async function handleAsk(e) {
    e.preventDefault()
    if (!activeProject || !question.trim()) return
    await onAskQuestion(activeProject.id, question.trim())
  }

  async function handleSuggest(e) {
    e.preventDefault()
    if (!activeProject || !taskPrompt.trim()) return
    await onSuggestTask(activeProject.id, taskPrompt.trim())
  }

  return (
    <div className="tos-settings-grid">
      <div className="tos-card tos-project-hero">
        <div className="tos-project-hero-top">
          <div>
            <h1 className="tos-header-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <UiIcon name="teampilot" size={28} />
              <span>TeamPilot AI</span>
            </h1>
            <p className="tos-project-desc">
              Project health insights, risk detection, natural-language Q&amp;A, and smart task planning.
            </p>
          </div>
          <div className="tos-actions-row">
            {projects.length > 0 && (
              <select
                className="tos-select"
                value={activeProject?.id ?? ''}
                onChange={(e) => onSelectProject(Number(e.target.value))}
                aria-label="Select project for AI"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            )}
            <button
              type="button"
              className="tos-btn tos-btn-primary"
              disabled={!activeProject || isBusy}
              onClick={() => activeProject && onAnalyzeProject(activeProject.id)}
            >
              <UiIcon name="teampilot" size={15} />
              <span>{isBusy ? 'Analyzing…' : 'Analyze project'}</span>
            </button>
          </div>
        </div>
      </div>

      {!activeProject ? (
        <div className="tos-card tos-empty-state">
          <p style={{ margin: 0 }}>Create a project first to run TeamPilot AI insights.</p>
        </div>
      ) : (
        <>
          {insights && insights.projectId === activeProject.id && (
            <section className="tos-card tos-panel">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                <h3 style={{ margin: 0 }}>Project Insights — {insights.projectName}</h3>
                <span className="tos-role-pill">{insights.provider}</span>
              </div>
              <p className="tos-panel-sub" style={{ color: '#33352f', fontSize: 14, marginBottom: 14 }}>
                {insights.executiveSummary}
              </p>

              <div className="tos-stat-pills" style={{ marginBottom: 16 }}>
                <span className="tos-stat-pill">Completion <strong>{insights.completionPercentage}%</strong></span>
                <span className="tos-stat-pill">Total <strong>{insights.totalTasks}</strong></span>
                <span className="tos-stat-pill">Done <strong>{insights.doneTasks}</strong></span>
                <span className="tos-stat-pill">Overdue <strong>{insights.overdueTasks}</strong></span>
                <span className="tos-stat-pill">Unassigned High/Urgent <strong>{insights.unassignedHighPriorityTasks}</strong></span>
              </div>

              <div className="tos-field-grid" style={{ gap: 16 }}>
                <div>
                  <h4 className="tos-section-title">Detected Risks</h4>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: '#4c4e46' }}>
                    {insights.risks.map((r, idx) => <li key={idx}>{r}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="tos-section-title">Recommended Actions</h4>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: '#4c4e46' }}>
                    {insights.recommendedActions.map((a, idx) => <li key={idx}>{a}</li>)}
                  </ul>
                </div>
              </div>

              {insights.delayedOrAtRiskTasks?.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <h4 className="tos-section-title">At-Risk / Overdue Tasks</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {insights.delayedOrAtRiskTasks.map((t) => (
                      <div key={t.id} className="tos-subtask-item">
                        <button type="button" className="tos-subtask-link" onClick={() => onOpenTask(t.id)}>
                          #{t.id} {t.title}
                        </button>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className={`tos-badge tos-badge-priority-${t.priority}`}>
                            {formatEnumLabel(t.priority)}
                          </span>
                          <span style={{ fontSize: 12, color: '#8f3f3a' }}>{t.reason}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          <section className="tos-card tos-panel">
            <h3>Ask TeamPilot About {activeProject.name}</h3>
            <p className="tos-panel-sub">
              Ask about overdue work, unassigned priorities, meetings, or task progress.
            </p>
            <form className="tos-inline-form" onSubmit={handleAsk} style={{ marginBottom: answer ? 14 : 0 }}>
              <input
                className="tos-input"
                placeholder="e.g. Which tasks are overdue or unassigned?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy || !question.trim()}>
                Ask AI
              </button>
            </form>

            {answer && (
              <div className="tos-comment-card">
                <div className="tos-comment-head">
                  <strong>TeamPilot Answer</strong>
                  <span className="tos-role-pill">{answer.provider}</span>
                </div>
                <p className="tos-comment-body" style={{ marginBottom: 8 }}>{answer.answer}</p>
                {answer.referencedTaskIds?.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {answer.referencedTaskIds.map((id) => (
                      <button
                        key={id}
                        type="button"
                        className="tos-btn tos-btn-sm"
                        onClick={() => onOpenTask(id)}
                      >
                        Open Task #{id}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="tos-card tos-panel">
            <h3>AI Task Planner</h3>
            <p className="tos-panel-sub">
              Describe what needs to be built and let TeamPilot suggest a title, priority, deadline, and subtasks.
            </p>
            <form className="tos-inline-form" onSubmit={handleSuggest} style={{ marginBottom: taskSuggestion ? 14 : 0 }}>
              <input
                className="tos-input"
                placeholder="e.g. urgent fix for token refresh race condition"
                value={taskPrompt}
                onChange={(e) => setTaskPrompt(e.target.value)}
              />
              <button type="submit" className="tos-btn tos-btn-primary" disabled={isBusy || !taskPrompt.trim()}>
                Suggest task
              </button>
            </form>

            {taskSuggestion && (
              <div className="tos-comment-card">
                <div className="tos-comment-head">
                  <strong>{taskSuggestion.suggestedTitle}</strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className={`tos-badge tos-badge-priority-${taskSuggestion.recommendedPriority}`}>
                      {formatEnumLabel(taskSuggestion.recommendedPriority)}
                    </span>
                    {taskSuggestion.recommendedDueDate && (
                      <span className="tos-stat-pill">Due {formatDate(taskSuggestion.recommendedDueDate)}</span>
                    )}
                  </div>
                </div>
                <p className="tos-comment-body" style={{ marginBottom: 10 }}>{taskSuggestion.suggestedDescription}</p>
                <div style={{ fontSize: 12, color: '#6b6d65', marginBottom: 10 }}>
                  <strong>Suggested subtasks:</strong>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {taskSuggestion.suggestedSubtasks.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                {canWriteTasks && (
                  <button
                    type="button"
                    className="tos-btn tos-btn-primary tos-btn-sm"
                    disabled={isBusy}
                    onClick={() => onCreateSuggestedTask(activeProject.id, taskSuggestion)}
                  >
                    + Create this task in {activeProject.name}
                  </button>
                )}
              </div>
            )}
          </section>

          <section className="tos-card tos-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
              <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <UiIcon name="search" size={17} />
                <span>Semantic Search &amp; RAG Knowledge Base</span>
              </h3>
              <button
                type="button"
                className="tos-btn tos-btn-sm"
                disabled={isSearchBusy}
                onClick={() => onReindexWorkspace?.()}
              >
                <UiIcon name="refresh" size={13} />
                <span>{isSearchBusy ? 'Indexing…' : 'Reindex Workspace'}</span>
              </button>
            </div>
            <p className="tos-panel-sub">
              Search tasks, meetings, documents, projects, comments, and workspace chat by meaning — or synthesize a cited answer with RAG.
            </p>

            <form className="tos-inline-form" onSubmit={handleSemanticSearch} style={{ marginBottom: 10 }}>
              <input
                className="tos-input"
                placeholder="e.g. Where did we discuss payment retries or token security?"
                value={semanticQuery}
                onChange={(e) => setSemanticQuery(e.target.value)}
              />
              <button
                type="submit"
                className="tos-btn"
                disabled={isSearchBusy || !semanticQuery.trim()}
              >
                <UiIcon name="search" size={14} />
                <span>Semantic Search</span>
              </button>
              <button
                type="button"
                className="tos-btn tos-btn-primary"
                disabled={isSearchBusy || !semanticQuery.trim()}
                onClick={handleRagAsk}
              >
                <UiIcon name="teampilot" size={15} />
                <span>Ask with RAG</span>
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: (ragAnswer || semanticResults.length > 0) ? 14 : 0 }}>
              <select
                className="tos-select"
                value={selectedSourceType}
                onChange={(e) => setSelectedSourceType(e.target.value)}
                aria-label="Filter knowledge source type"
                style={{ width: 'auto' }}
              >
                <option value="">All Knowledge Types</option>
                <option value="PROJECT">Projects</option>
                <option value="TASK">Tasks</option>
                <option value="TASK_COMMENT">Task Comments</option>
                <option value="MEETING">Meetings</option>
                <option value="DOCUMENT">Documents</option>
                <option value="CHAT_MESSAGE">Workspace Chat</option>
              </select>

              {activeProject && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#4c4e46', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={scopeToProject}
                    onChange={(e) => setScopeToProject(e.target.checked)}
                  />
                  Scope to {activeProject.name}
                </label>
              )}
            </div>

            {ragAnswer && (
              <div className="tos-comment-card" style={{ marginBottom: semanticResults.length > 0 ? 12 : 0 }}>
                <div className="tos-comment-head">
                  <strong>RAG Grounded Answer</strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className="tos-role-pill">{ragAnswer.provider}</span>
                    {ragAnswer.embeddingModel && (
                      <span className="tos-stat-pill">{ragAnswer.embeddingModel}</span>
                    )}
                  </div>
                </div>
                <p className="tos-comment-body" style={{ marginBottom: 8 }}>{ragAnswer.answer}</p>
                {ragAnswer.suggestedNextSteps?.length > 0 && (
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#6b6d65' }}>
                    {ragAnswer.suggestedNextSteps.map((step, idx) => <li key={idx}>{step}</li>)}
                  </ul>
                )}
              </div>
            )}

            {semanticResults.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {semanticResults.map((hit) => (
                  <div key={`${hit.sourceType}-${hit.sourceId}`} className="tos-comment-card">
                    <div className="tos-comment-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="tos-role-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <UiIcon name={SOURCE_ICONS[hit.sourceType] ?? 'file-text'} size={12} />
                          <span>{formatEnumLabel(hit.sourceType)}</span>
                        </span>
                        <button
                          type="button"
                          className="tos-subtask-link"
                          onClick={() => onOpenKnowledgeSource?.(hit)}
                        >
                          #{hit.sourceId} {hit.title}
                        </button>
                      </div>
                      <span className="tos-stat-pill">
                        {Math.round((hit.similarityScore ?? 0) * 100)}% match
                      </span>
                    </div>
                    <p className="tos-comment-body" style={{ marginBottom: 0 }}>{hit.snippet}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
