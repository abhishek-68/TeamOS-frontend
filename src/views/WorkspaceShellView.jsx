import { useCallback, useState } from 'react'
import { Link, Navigate } from '../router.jsx'
import { useNavigate, useParams } from '../routerContext.js'
import { useTeamOsController } from '../controllers/useTeamOsController.js'
import { getInitials } from '../utils/formatters.js'
import AiAssistantView from './AiAssistantView.jsx'
import { ActivityFeedView, ChatView, NotificationsDrawer } from './CollaborationViews.jsx'
import BrandMark from './BrandMark.jsx'
import { ProjectModal, TaskModal, TransferOwnerModal, WorkspaceModal } from './Modals.jsx'
import MyTasksView from './MyTasksView.jsx'
import { DocumentsView, MeetingsView } from './Phase4Views.jsx'
import ProjectBoardView from './ProjectBoardView.jsx'
import TaskDetailDrawer from './TaskDetailDrawer.jsx'
import UiIcon from './UiIcon.jsx'
import WorkspaceSettingsView from './WorkspaceSettingsView.jsx'
import './WorkspaceApp.css'

const VALID_SECTIONS = new Set([
  'projects',
  'my-tasks',
  'chat',
  'activity',
  'meetings',
  'documents',
  'ai',
  'settings',
])

export default function WorkspaceShellView({ currentUser, onLogout }) {
  const { section } = useParams()
  const navigate = useNavigate()
  const activeSection = section && VALID_SECTIONS.has(section) ? section : null
  const controlledTab = activeSection === 'settings' ? 'members' : activeSection

  const handleTabChange = useCallback(
    (nextTab) => {
      const targetSection = nextTab === 'members' ? 'settings' : nextTab
      navigate(`/app/${targetSection}`)
    },
    [navigate],
  )

  const tos = useTeamOsController(currentUser, controlledTab, handleTabChange)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('teamos.sidebarCollapsed') === 'true'
    } catch {
      return false
    }
  })

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem('teamos.sidebarCollapsed', String(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  if (section === 'analytics') {
    return <Navigate to="/app/activity" replace />
  }

  if (!activeSection) {
    return <Navigate to="/app/projects" replace />
  }

  return (
    <div className={`tos-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <aside
        className={`tos-sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="tos-sidebar-top">
          <Link className="tos-brand" to="/" title="TeamOS Home" aria-label="TeamOS website home">
            <BrandMark className="tos-brand-mark" />
            <span className="tos-brand-text">team<span className="tos-brand-accent">OS</span></span>
          </Link>
          <button
            type="button"
            className="tos-collapse-btn"
            onClick={toggleSidebarCollapsed}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
          >
            <UiIcon name={sidebarCollapsed ? 'chevron-right' : 'chevron-left'} size={14} />
          </button>
          <button
            type="button"
            className="tos-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <div className="tos-ws-box">
          <div className="tos-ws-label-row">
            <span className="tos-ws-label">Workspace</span>
            <button
              type="button"
              className="tos-icon-link"
              title="New workspace"
              aria-label="New workspace"
              onClick={() => tos.setModal({ type: 'create-workspace' })}
            >
              <UiIcon name="plus" size={12} />
              <span>New</span>
            </button>
          </div>
          {tos.workspaces.length > 0 ? (
            <select
              className="tos-ws-select"
              value={tos.selectedWorkspaceId ?? ''}
              onChange={(e) => {
                tos.selectWorkspace(Number(e.target.value))
                setSidebarOpen(false)
              }}
              aria-label="Select workspace"
            >
              {tos.workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>{ws.name}</option>
              ))}
            </select>
          ) : (
            <div className="tos-ws-empty">
              No workspaces yet
            </div>
          )}
        </div>

        <nav className="tos-nav">
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'projects' ? 'active' : ''}`}
            title="Projects & Tasks"
            aria-label="Projects & Tasks"
            onClick={() => {
              tos.setActiveTab('projects')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="kanban" size={15} />
              <span className="tos-nav-label">Projects &amp; Tasks</span>
            </span>
            <span className="tos-nav-count">{tos.projects.length}</span>
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'my-tasks' ? 'active' : ''}`}
            title="My Tasks"
            aria-label="My Tasks"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.setActiveTab('my-tasks')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="check-square" size={15} />
              <span className="tos-nav-label">My Tasks</span>
            </span>
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'chat' ? 'active' : ''}`}
            title="Team Chat"
            aria-label="Team Chat"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.openTeamChat()
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="message-square" size={15} />
              <span className="tos-nav-label">Team Chat</span>
            </span>
            {tos.totalUnreadChatCount > 0 && (
              <span className="tos-chat-badge">
                {tos.totalUnreadChatCount > 99 ? '99+' : tos.totalUnreadChatCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'activity' ? 'active' : ''}`}
            title="Activity Feed"
            aria-label="Activity Feed"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.setActiveTab('activity')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="activity" size={15} />
              <span className="tos-nav-label">Activity Feed</span>
            </span>
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'meetings' ? 'active' : ''}`}
            title="Meetings"
            aria-label="Meetings"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.setActiveTab('meetings')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="calendar" size={15} />
              <span className="tos-nav-label">Meetings</span>
            </span>
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'documents' ? 'active' : ''}`}
            title="Documents"
            aria-label="Documents"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.setActiveTab('documents')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="file-text" size={15} />
              <span className="tos-nav-label">Documents</span>
            </span>
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'ai' ? 'active' : ''}`}
            title="TeamPilot AI"
            aria-label="TeamPilot AI"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.setActiveTab('ai')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="teampilot" size={16} />
              <span className="tos-nav-label">TeamPilot AI</span>
            </span>
          </button>
          <button
            type="button"
            className={`tos-nav-btn ${tos.activeTab === 'members' ? 'active' : ''}`}
            title="Team & Settings"
            aria-label="Team & Settings"
            disabled={!tos.selectedWorkspace}
            onClick={() => {
              tos.setActiveTab('members')
              setSidebarOpen(false)
            }}
          >
            <span className="tos-nav-btn-inner">
              <UiIcon name="users" size={15} />
              <span className="tos-nav-label">Team &amp; Settings</span>
            </span>
            <span className="tos-nav-count">{tos.members.length}</span>
          </button>
        </nav>

        <div className="tos-nav-section">
          <div className="tos-nav-header">
            <span className="tos-nav-header-title">Projects</span>
            {tos.selectedWorkspace && tos.isAdminOrOwner && (
              <button
                type="button"
                className="tos-icon-link"
                title="New project"
                aria-label="New project"
                onClick={() => tos.setModal({ type: 'create-project' })}
              >
                <UiIcon name="plus" size={12} />
                <span>New</span>
              </button>
            )}
          </div>
          <div className="tos-project-list">
            {tos.projects.length === 0 ? (
              <div className="tos-empty-sidebar">
                {tos.selectedWorkspace ? 'No projects in workspace.' : 'Create a workspace first.'}
              </div>
            ) : (
              tos.projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  title={project.name}
                  aria-label={project.name}
                  className={`tos-project-item ${
                    tos.activeTab === 'projects' && tos.selectedProjectId === project.id ? 'active' : ''
                  }`}
                  onClick={() => {
                    tos.selectProject(project.id)
                    setSidebarOpen(false)
                  }}
                >
                  <span className={`tos-dot status-${project.status}`} />
                  <span className="tos-project-name">{project.name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="tos-user-card">
          <div className="tos-user-info" title={currentUser?.name || 'Account'}>
            <span className="tos-avatar">{getInitials(currentUser?.name)}</span>
            <div className="tos-user-meta">
              <strong>{currentUser?.name}</strong>
              <span>{currentUser?.email}</span>
            </div>
          </div>
          <button
            type="button"
            className="tos-signout-btn"
            title="Sign out"
            aria-label="Sign out"
            onClick={() => onLogout(null)}
          >
            <UiIcon name="logout" size={13} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="tos-main">
        <header className="tos-topbar">
          <div className="tos-topbar-left">
            <button
              type="button"
              className="tos-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              ☰ Menu
            </button>
            <div className="tos-breadcrumb">
              <span>{tos.selectedWorkspace ? tos.selectedWorkspace.name : 'TeamOS'}</span>
              {tos.selectedWorkspace && (
                <>
                  <span>/</span>
                  <strong>
                    {tos.activeTab === 'projects'
                      ? tos.selectedProject?.name || 'Projects'
                      : tos.activeTab === 'my-tasks'
                        ? 'My Tasks'
                        : tos.activeTab === 'chat'
                          ? 'Team Chat'
                          : tos.activeTab === 'activity'
                            ? 'Activity'
                            : tos.activeTab === 'meetings'
                              ? 'Meetings'
                              : tos.activeTab === 'documents'
                                ? 'Documents'
                                : tos.activeTab === 'ai'
                                  ? 'TeamPilot AI'
                                  : 'Team & Settings'}
                  </strong>
                </>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="tos-btn tos-btn-sm"
              onClick={tos.openNotificationsDrawer}
            >
              <UiIcon name="bell" size={14} />
              <span>Inbox</span>
              {tos.unreadCount > 0 && <span className="tos-unread-pill">{tos.unreadCount}</span>}
            </button>
            {tos.currentRole && <span className="tos-role-pill">{tos.currentRole}</span>}
          </div>
        </header>

        <main className="tos-content">
          {tos.isBootstrapping ? (
            <div className="tos-card tos-empty-state">
              <p style={{ margin: 0 }}>Loading your workspaces…</p>
            </div>
          ) : !tos.selectedWorkspace ? (
            <div className="tos-card tos-empty-state">
              <h2>Welcome to TeamOS, {currentUser?.name?.split(' ')[0] || 'there'}</h2>
              <p>
                Create your first workspace to invite teammates, organize projects, and track tasks together.
              </p>
              <button
                type="button"
                className="tos-btn tos-btn-primary"
                onClick={() => tos.setModal({ type: 'create-workspace' })}
              >
                + Create your first workspace
              </button>
            </div>
          ) : tos.activeTab === 'projects' ? (
            <ProjectBoardView
              project={tos.selectedProject}
              tasks={tos.tasks}
              members={tos.members}
              filters={tos.filters}
              taskViewMode={tos.taskViewMode}
              isTasksLoading={tos.isTasksLoading}
              isAdminOrOwner={tos.isAdminOrOwner}
              canWriteTasks={tos.canWriteTasks}
              onChangeViewMode={tos.setTaskViewMode}
              onUpdateFilters={tos.updateFilters}
              onClearFilters={tos.clearFilters}
              onOpenNewProject={() => tos.setModal({ type: 'create-project' })}
              onOpenEditProject={() => tos.setModal({ type: 'edit-project' })}
              onDeleteProject={() => {
                if (
                  window.confirm(
                    `Delete project "${tos.selectedProject.name}" and all its tasks and comments?`,
                  )
                ) {
                  tos.deleteProject()
                }
              }}
              onOpenNewTask={() => tos.setModal({ type: 'create-task' })}
              onOpenTask={tos.openTask}
              onQuickStatusChange={(taskId, status) => tos.updateTask(taskId, { status })}
            />
          ) : tos.activeTab === 'my-tasks' ? (
            <MyTasksView
              tasks={tos.myTasks}
              projects={tos.projects}
              onOpenTask={tos.openTask}
            />
          ) : tos.activeTab === 'chat' ? (
            <ChatView
              workspace={tos.selectedWorkspace}
              members={tos.members}
              currentMember={tos.currentMember}
              chatTargetUserId={tos.chatTargetUserId}
              unreadWorkspaceChatCount={tos.unreadWorkspaceChatCount}
              unreadDmCounts={tos.unreadDmCounts}
              messages={tos.chatMessages}
              wsStatus={tos.wsStatus}
              isBusy={tos.isBusy}
              onSelectChatTarget={tos.setChatTargetUserId}
              onSendMessage={tos.sendChatMessage}
            />
          ) : tos.activeTab === 'activity' ? (
            <ActivityFeedView
              activities={tos.activities}
              analyticsActivities={tos.analyticsActivities}
              workspaceTasks={tos.workspaceTasks}
              isAnalyticsLoading={tos.isAnalyticsLoading}
              projects={tos.projects}
              members={tos.members}
              projectFilterId={tos.activityProjectFilterId}
              onOpenProjectActivity={tos.setActivityProjectFilterId}
              onOpenTask={tos.openTask}
              onSelectProject={tos.selectProject}
            />
          ) : tos.activeTab === 'meetings' ? (
            <MeetingsView
              meetings={tos.meetings}
              selectedMeeting={tos.selectedMeeting}
              projects={tos.projects}
              members={tos.members}
              currentMember={tos.currentMember}
              isAdminOrOwner={tos.isAdminOrOwner}
              canWrite={tos.canWriteTasks}
              isBusy={tos.isBusy}
              onSelectMeeting={tos.setSelectedMeetingId}
              onCreateMeeting={tos.createMeeting}
              onUpdateMeeting={tos.updateMeeting}
              onDeleteMeeting={tos.deleteMeeting}
              onUpdateRsvp={tos.updateMeetingRsvp}
              onAddActionItem={tos.addMeetingActionItem}
              onToggleActionItem={tos.toggleMeetingActionItem}
              onDeleteActionItem={tos.deleteMeetingActionItem}
              aiSummary={tos.aiMeetingSummary}
              onSummarizeMeeting={tos.summarizeMeetingWithAi}
            />
          ) : tos.activeTab === 'documents' ? (
            <DocumentsView
              documents={tos.documents}
              selectedDocument={tos.selectedDocument}
              documentVersions={tos.documentVersions}
              documentSearch={tos.documentSearch}
              projects={tos.projects}
              currentMember={tos.currentMember}
              isAdminOrOwner={tos.isAdminOrOwner}
              canWrite={tos.canWriteTasks}
              isBusy={tos.isBusy}
              onChangeSearch={tos.setDocumentSearch}
              onSelectDocument={tos.setSelectedDocumentId}
              onCreateDocument={tos.createDocument}
              onUpdateDocument={tos.updateDocument}
              onDeleteDocument={tos.deleteDocument}
              onRestoreVersion={tos.restoreDocumentVersion}
            />
          ) : tos.activeTab === 'ai' ? (
            <AiAssistantView
              projects={tos.projects}
              selectedProjectId={tos.selectedProjectId}
              insights={tos.aiInsights}
              answer={tos.aiAnswer}
              taskSuggestion={tos.aiTaskSuggestion}
              semanticResults={tos.semanticResults}
              ragAnswer={tos.ragAnswer}
              isSearchBusy={tos.isSearchBusy}
              canWriteTasks={tos.canWriteTasks}
              isBusy={tos.isBusy}
              onSelectProject={tos.setSelectedProjectId}
              onAnalyzeProject={tos.analyzeProjectWithAi}
              onAskQuestion={tos.askProjectAi}
              onSuggestTask={tos.suggestTaskWithAi}
              onCreateSuggestedTask={tos.createSuggestedTask}
              onOpenTask={tos.openTask}
              onReindexWorkspace={tos.reindexWorkspaceWithSearch}
              onSemanticSearch={tos.runSemanticSearch}
              onRagAsk={tos.runRagAsk}
              onOpenKnowledgeSource={tos.openKnowledgeSource}
            />
          ) : (
            <WorkspaceSettingsView
              key={tos.selectedWorkspace.id}
              workspace={tos.selectedWorkspace}
              members={tos.members}
              currentMember={tos.currentMember}
              currentRole={tos.currentRole}
              isOwner={tos.isOwner}
              isAdminOrOwner={tos.isAdminOrOwner}
              isBusy={tos.isBusy}
              onUpdateWorkspace={tos.updateWorkspace}
              onAddMember={tos.addMember}
              onUpdateMemberRole={tos.updateMemberRole}
              onRemoveMember={tos.removeMember}
              onOpenTransferOwner={() => tos.setModal({ type: 'transfer-owner' })}
              onDeleteWorkspace={tos.deleteWorkspace}
            />
          )}
        </main>
      </div>

      {tos.isNotificationsOpen && (
        <NotificationsDrawer
          notifications={tos.notifications}
          unreadCount={tos.unreadCount}
          isBusy={tos.isBusy}
          onClose={() => tos.setIsNotificationsOpen(false)}
          onMarkAsRead={tos.markNotificationAsRead}
          onMarkAllAsRead={tos.markAllNotificationsAsRead}
          onOpenTask={tos.openTask}
        />
      )}

      {tos.activeTask && (
        <TaskDetailDrawer
          key={tos.activeTask.id}
          task={tos.activeTask}
          subtasks={tos.subtasks}
          comments={tos.comments}
          members={tos.members}
          currentMember={tos.currentMember}
          isAdminOrOwner={tos.isAdminOrOwner}
          canWriteTasks={tos.canWriteTasks}
          isBusy={tos.isBusy}
          isLoading={tos.isTaskDrawerLoading}
          onClose={tos.closeTask}
          onOpenTask={tos.openTask}
          onUpdateTask={tos.updateTask}
          onAssignTask={tos.assignTask}
          onDeleteTask={tos.deleteTask}
          onCreateSubtask={tos.createSubtask}
          onBreakdownWithAi={tos.breakdownTaskWithAi}
          onAddComment={tos.addComment}
          onDeleteComment={tos.deleteComment}
        />
      )}

      {tos.modal?.type === 'create-workspace' && (
        <WorkspaceModal
          isBusy={tos.isBusy}
          onClose={() => tos.setModal(null)}
          onSubmit={tos.createWorkspace}
        />
      )}

      {tos.modal?.type === 'create-project' && (
        <ProjectModal
          isBusy={tos.isBusy}
          onClose={() => tos.setModal(null)}
          onSubmit={tos.createProject}
        />
      )}

      {tos.modal?.type === 'edit-project' && tos.selectedProject && (
        <ProjectModal
          initial={tos.selectedProject}
          isBusy={tos.isBusy}
          onClose={() => tos.setModal(null)}
          onSubmit={tos.updateProject}
        />
      )}

      {tos.modal?.type === 'create-task' && (
        <TaskModal
          members={tos.members}
          isBusy={tos.isBusy}
          onClose={() => tos.setModal(null)}
          onSubmit={tos.createTask}
        />
      )}

      {tos.modal?.type === 'transfer-owner' && tos.currentMember && (
        <TransferOwnerModal
          members={tos.members}
          currentUserId={tos.currentMember.userId}
          isBusy={tos.isBusy}
          onClose={() => tos.setModal(null)}
          onSubmit={tos.transferOwnership}
        />
      )}

      {tos.toast && (
        <div className={`tos-toast ${tos.toast.type}`} role="status">
          <span>{tos.toast.text}</span>
          <button
            type="button"
            className="tos-toast-close"
            onClick={tos.dismissToast}
            aria-label="Dismiss message"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
