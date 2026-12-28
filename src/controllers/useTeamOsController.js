import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { aiModel } from '../models/aiModel.js'
import { authModel } from '../models/authModel.js'
import { collaborationModel } from '../models/collaborationModel.js'
import { documentModel } from '../models/documentModel.js'
import { meetingModel } from '../models/meetingModel.js'
import { projectModel } from '../models/projectModel.js'
import { searchModel } from '../models/searchModel.js'
import { createStompConnection } from '../models/stompClient.js'
import { taskModel } from '../models/taskModel.js'
import { workspaceModel } from '../models/workspaceModel.js'

const LAST_WORKSPACE_KEY = 'teamos.selectedWorkspaceId'
const DEFAULT_FILTERS = { status: '', priority: '', assigneeId: '', search: '' }

export function useTeamOsController(
  currentUser,
  controlledTab = null,
  onTabChange = null,
) {
  const [internalTab, setInternalTab] = useState('projects')
  const activeTab = controlledTab ?? internalTab
  const setActiveTab = useCallback(
    (nextTab) => {
      setInternalTab(nextTab)
      onTabChange?.(nextTab)
    },
    [onTabChange],
  )
  const [taskViewMode, setTaskViewMode] = useState('board')

  const [workspaces, setWorkspaces] = useState([])
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(() => {
    const saved = localStorage.getItem(LAST_WORKSPACE_KEY)
    return saved ? Number(saved) : null
  })
  const [members, setMembers] = useState([])

  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  const [tasks, setTasks] = useState([])
  const [myTasks, setMyTasks] = useState([])
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  const [activeTask, setActiveTask] = useState(null)
  const [subtasks, setSubtasks] = useState([])
  const [comments, setComments] = useState([])
  const [isTaskDrawerLoading, setIsTaskDrawerLoading] = useState(false)

  const [isBootstrapping, setIsBootstrapping] = useState(true)
  const [isTasksLoading, setIsTasksLoading] = useState(false)
  const [isBusy, setIsBusy] = useState(false)

  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const [activities, setActivities] = useState([])
  const [analyticsActivities, setAnalyticsActivities] = useState([])
  const [activityProjectFilterId, setActivityProjectFilterId] = useState(null)
  const [workspaceTasks, setWorkspaceTasks] = useState([])
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [chatTargetUserId, setChatTargetUserId] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [unreadWorkspaceChatCount, setUnreadWorkspaceChatCount] = useState(0)
  const [unreadDmCounts, setUnreadDmCounts] = useState({})
  const [wsStatus, setWsStatus] = useState('disconnected')
  const activeTabRef = useRef(activeTab)
  const chatTargetUserIdRef = useRef(chatTargetUserId)
  const currentUserIdRef = useRef(null)
  const seenChatMsgIdsRef = useRef(new Set())

  const [meetings, setMeetings] = useState([])
  const [selectedMeetingId, setSelectedMeetingId] = useState(null)
  const [documents, setDocuments] = useState([])
  const [selectedDocumentId, setSelectedDocumentId] = useState(null)
  const [documentVersions, setDocumentVersions] = useState([])
  const [documentSearch, setDocumentSearch] = useState('')

  const [aiInsights, setAiInsights] = useState(null)
  const [aiAnswer, setAiAnswer] = useState(null)
  const [aiTaskSuggestion, setAiTaskSuggestion] = useState(null)
  const [aiMeetingSummary, setAiMeetingSummary] = useState(null)
  const [semanticResults, setSemanticResults] = useState([])
  const [ragAnswer, setRagAnswer] = useState(null)
  const [isSearchBusy, setIsSearchBusy] = useState(false)

  const notify = useCallback((type, text) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
    }
    setToast({ type, text })
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, 4200)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const selectedWorkspace = useMemo(
    () => workspaces.find((w) => w.id === selectedWorkspaceId) ?? null,
    [workspaces, selectedWorkspaceId],
  )

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  )

  const currentMember = useMemo(() => {
    if (!currentUser?.email) return null
    const targetEmail = currentUser.email.toLowerCase()
    return members.find((m) => m.email?.toLowerCase() === targetEmail) ?? null
  }, [members, currentUser])

  useEffect(() => {
    activeTabRef.current = activeTab
    chatTargetUserIdRef.current = chatTargetUserId
    currentUserIdRef.current = currentMember?.userId ?? null
  }, [activeTab, chatTargetUserId, currentMember])

  const totalUnreadChatCount = useMemo(
    () =>
      unreadWorkspaceChatCount +
      Object.values(unreadDmCounts).reduce((sum, count) => sum + count, 0),
    [unreadWorkspaceChatCount, unreadDmCounts],
  )

  const currentRole = currentMember?.role ?? null
  const isOwner = currentRole === 'OWNER'
  const isAdminOrOwner = currentRole === 'OWNER' || currentRole === 'ADMIN'
  const canWriteTasks = Boolean(currentRole && currentRole !== 'VIEWER')

  // Load all workspaces on initial mount
  const loadWorkspaces = useCallback(async (preferredWorkspaceId = null) => {
    try {
      const list = await workspaceModel.listWorkspaces()
      setWorkspaces(list)
      setSelectedWorkspaceId((prev) => {
        const candidate = preferredWorkspaceId ?? prev
        if (candidate && list.some((w) => w.id === candidate)) {
          localStorage.setItem(LAST_WORKSPACE_KEY, String(candidate))
          return candidate
        }
        const firstId = list[0]?.id ?? null
        if (firstId) {
          localStorage.setItem(LAST_WORKSPACE_KEY, String(firstId))
        } else {
          localStorage.removeItem(LAST_WORKSPACE_KEY)
        }
        return firstId
      })
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBootstrapping(false)
    }
  }, [notify])

  useEffect(() => {
    let cancelled = false
    async function initWorkspaces() {
      try {
        const list = await workspaceModel.listWorkspaces()
        if (cancelled) return
        setWorkspaces(list)
        setSelectedWorkspaceId((prev) => {
          if (prev && list.some((w) => w.id === prev)) {
            localStorage.setItem(LAST_WORKSPACE_KEY, String(prev))
            return prev
          }
          const firstId = list[0]?.id ?? null
          if (firstId) {
            localStorage.setItem(LAST_WORKSPACE_KEY, String(firstId))
          } else {
            localStorage.removeItem(LAST_WORKSPACE_KEY)
          }
          return firstId
        })
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      } finally {
        if (!cancelled) setIsBootstrapping(false)
      }
    }
    initWorkspaces()
    return () => {
      cancelled = true
    }
  }, [notify])

  // Load members & projects whenever selectedWorkspaceId changes
  const refreshWorkspaceContext = useCallback(async (workspaceId, preferredProjectId = null) => {
    if (!workspaceId) {
      setMembers([])
      setProjects([])
      setSelectedProjectId(null)
      setTasks([])
      setMyTasks([])
      return
    }
    try {
      const [memberList, projectList] = await Promise.all([
        workspaceModel.listMembers(workspaceId),
        projectModel.listProjects(workspaceId),
      ])
      setMembers(memberList)
      setProjects(projectList)
      setSelectedProjectId((prev) => {
        const candidate = preferredProjectId ?? prev
        if (candidate && projectList.some((p) => p.id === candidate)) {
          return candidate
        }
        return projectList[0]?.id ?? null
      })
    } catch (error) {
      notify('error', error.message)
    }
  }, [notify])

  useEffect(() => {
    let cancelled = false
    async function syncWorkspace() {
      if (!selectedWorkspaceId) {
        setMembers([])
        setProjects([])
        setSelectedProjectId(null)
        setTasks([])
        setMyTasks([])
        return
      }
      localStorage.setItem(LAST_WORKSPACE_KEY, String(selectedWorkspaceId))
      try {
        const [memberList, projectList] = await Promise.all([
          workspaceModel.listMembers(selectedWorkspaceId),
          projectModel.listProjects(selectedWorkspaceId),
        ])
        if (cancelled) return
        setMembers(memberList)
        setProjects(projectList)
        setSelectedProjectId((prev) =>
          prev && projectList.some((p) => p.id === prev) ? prev : projectList[0]?.id ?? null,
        )
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    syncWorkspace()
    return () => {
      cancelled = true
    }
  }, [selectedWorkspaceId, notify])

  // Load tasks when selectedProjectId or filters change
  const refreshTasks = useCallback(async () => {
    if (!selectedProjectId) {
      setTasks([])
      return
    }
    setIsTasksLoading(true)
    try {
      const list = await taskModel.listProjectTasks(selectedProjectId, filters)
      setTasks(list)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsTasksLoading(false)
    }
  }, [selectedProjectId, filters, notify])

  useEffect(() => {
    let cancelled = false
    async function loadProjectTasks() {
      if (!selectedProjectId) {
        setTasks([])
        return
      }
      setIsTasksLoading(true)
      try {
        const list = await taskModel.listProjectTasks(selectedProjectId, filters)
        if (!cancelled) setTasks(list)
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      } finally {
        if (!cancelled) setIsTasksLoading(false)
      }
    }
    loadProjectTasks()
    return () => {
      cancelled = true
    }
  }, [selectedProjectId, filters, notify])

  // Load "My Tasks" when viewing the my-tasks tab
  const refreshMyTasks = useCallback(async () => {
    if (!selectedWorkspaceId) {
      setMyTasks([])
      return
    }
    try {
      const list = await taskModel.listMyTasks(selectedWorkspaceId)
      setMyTasks(list)
    } catch (error) {
      notify('error', error.message)
    }
  }, [selectedWorkspaceId, notify])

  useEffect(() => {
    let cancelled = false
    async function loadMyTasks() {
      if (activeTab !== 'my-tasks' || !selectedWorkspaceId) return
      try {
        const list = await taskModel.listMyTasks(selectedWorkspaceId)
        if (!cancelled) setMyTasks(list)
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    loadMyTasks()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedWorkspaceId, notify])

  function selectWorkspace(workspaceId) {
    setActiveTask(null)
    setFilters(DEFAULT_FILTERS)
    setSelectedProjectId(null)
    setAiInsights(null)
    setAiAnswer(null)
    setAiTaskSuggestion(null)
    setAiMeetingSummary(null)
    setSemanticResults([])
    setRagAnswer(null)
    setWorkspaceTasks([])
    setAnalyticsActivities([])
    setUnreadWorkspaceChatCount(0)
    setUnreadDmCounts({})
    seenChatMsgIdsRef.current.clear()
    setSelectedWorkspaceId(workspaceId)
  }

  function selectProject(projectId) {
    setActiveTask(null)
    setSelectedProjectId(projectId)
    setActiveTab('projects')
  }

  // Workspace actions
  async function createWorkspace(payload) {
    setIsBusy(true)
    try {
      const created = await workspaceModel.createWorkspace(payload)
      await loadWorkspaces(created.id)
      setModal(null)
      notify('success', `Workspace "${created.name}" created.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function updateWorkspace(payload) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const updated = await workspaceModel.updateWorkspace(selectedWorkspaceId, payload)
      setWorkspaces((prev) => prev.map((w) => (w.id === updated.id ? updated : w)))
      setModal(null)
      notify('success', 'Workspace details updated.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteWorkspace() {
    if (!selectedWorkspaceId) return
    setIsBusy(true)
    try {
      await workspaceModel.deleteWorkspace(selectedWorkspaceId)
      setActiveTask(null)
      setModal(null)
      await loadWorkspaces()
      notify('success', 'Workspace deleted.')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function transferOwnership(newOwnerUserId) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const updated = await workspaceModel.transferOwnership(selectedWorkspaceId, Number(newOwnerUserId))
      setWorkspaces((prev) => prev.map((w) => (w.id === updated.id ? updated : w)))
      await refreshWorkspaceContext(selectedWorkspaceId, selectedProjectId)
      setModal(null)
      notify('success', 'Workspace ownership transferred.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function addMember(email) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const added = await workspaceModel.addMember(selectedWorkspaceId, email)
      setMembers((prev) => [...prev, added])
      notify('success', `${added.name} added to workspace.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function updateMemberRole(userId, role) {
    if (!selectedWorkspaceId) return
    setIsBusy(true)
    try {
      const updated = await workspaceModel.updateMemberRole(selectedWorkspaceId, userId, role)
      setMembers((prev) => prev.map((m) => (m.userId === userId ? updated : m)))
      notify('success', `Updated ${updated.name}'s role to ${updated.role}.`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function removeMember(userId) {
    if (!selectedWorkspaceId) return
    setIsBusy(true)
    try {
      const isSelf = currentMember?.userId === userId
      await workspaceModel.removeMember(selectedWorkspaceId, userId)
      if (isSelf) {
        setActiveTask(null)
        await loadWorkspaces()
        setActiveTab('projects')
        notify('success', 'You left the workspace.')
      } else {
        setMembers((prev) => prev.filter((m) => m.userId !== userId))
        notify('success', 'Member removed from workspace.')
      }
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  // Project actions
  async function createProject(payload) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const created = await projectModel.createProject(selectedWorkspaceId, payload)
      setProjects((prev) => [...prev, created])
      setSelectedProjectId(created.id)
      setActiveTab('projects')
      setModal(null)
      notify('success', `Project "${created.name}" created.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function updateProject(payload) {
    if (!selectedProjectId) return false
    setIsBusy(true)
    try {
      const updated = await projectModel.updateProject(selectedProjectId, payload)
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      setModal(null)
      notify('success', 'Project updated.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteProject() {
    if (!selectedProjectId) return
    setIsBusy(true)
    try {
      const deletingId = selectedProjectId
      await projectModel.deleteProject(deletingId)
      setActiveTask(null)
      setModal(null)
      const remaining = projects.filter((p) => p.id !== deletingId)
      setProjects(remaining)
      setSelectedProjectId(remaining[0]?.id ?? null)
      notify('success', 'Project deleted.')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  // Task actions
  async function createTask(payload) {
    if (!selectedProjectId) return false
    setIsBusy(true)
    try {
      const created = await taskModel.createTask(selectedProjectId, payload)
      await refreshTasks()
      if (activeTab === 'my-tasks') await refreshMyTasks()
      setModal(null)
      notify('success', `Task "${created.title}" created.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  const openTask = useCallback(async (taskId) => {
    setIsTaskDrawerLoading(true)
    try {
      const [taskData, subtaskList, commentList] = await Promise.all([
        taskModel.getTask(taskId),
        taskModel.listSubtasks(taskId),
        taskModel.listComments(taskId),
      ])
      setActiveTask(taskData)
      setSubtasks(subtaskList)
      setComments(commentList)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsTaskDrawerLoading(false)
    }
  }, [notify])

  function closeTask() {
    setActiveTask(null)
    setSubtasks([])
    setComments([])
  }

  async function updateTask(taskId, payload) {
    setIsBusy(true)
    try {
      const updated = await taskModel.updateTask(taskId, payload)
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setMyTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setSubtasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      if (activeTask?.id === updated.id) {
        setActiveTask(updated)
      }
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function assignTask(taskId, assigneeId) {
    setIsBusy(true)
    try {
      const updated = await taskModel.assignTask(taskId, assigneeId)
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      if (activeTask?.id === updated.id) {
        setActiveTask(updated)
      }
      if (activeTab === 'my-tasks') {
        await refreshMyTasks()
      }
      notify('success', updated.assigneeName ? `Assigned to ${updated.assigneeName}.` : 'Task unassigned.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteTask(taskId) {
    setIsBusy(true)
    try {
      await taskModel.deleteTask(taskId)
      if (activeTask?.id === taskId) {
        closeTask()
      }
      await refreshTasks()
      if (activeTab === 'my-tasks') await refreshMyTasks()
      notify('success', 'Task deleted.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function createSubtask(parentTaskId, payload) {
    setIsBusy(true)
    try {
      const created = await taskModel.createSubtask(parentTaskId, payload)
      setSubtasks((prev) => [...prev, created])
      const refreshedParent = await taskModel.getTask(parentTaskId)
      setActiveTask(refreshedParent)
      await refreshTasks()
      notify('success', `Subtask "${created.title}" added.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function addComment(taskId, content) {
    setIsBusy(true)
    try {
      const created = await taskModel.addComment(taskId, content)
      setComments((prev) => [...prev, created])
      const refreshed = await taskModel.getTask(taskId)
      setActiveTask(refreshed)
      setTasks((prev) => prev.map((t) => (t.id === refreshed.id ? refreshed : t)))
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteComment(taskId, commentId) {
    setIsBusy(true)
    try {
      await taskModel.deleteComment(taskId, commentId)
      setComments((prev) => prev.filter((c) => c.id !== commentId))
      const refreshed = await taskModel.getTask(taskId)
      setActiveTask(refreshed)
      setTasks((prev) => prev.map((t) => (t.id === refreshed.id ? refreshed : t)))
      notify('success', 'Comment deleted.')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  function updateFilters(patch) {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  function clearFilters() {
    setFilters(DEFAULT_FILTERS)
  }

  // Load notifications & unread count on mount
  useEffect(() => {
    let cancelled = false
    async function loadNotifications() {
      try {
        const [list, countData] = await Promise.all([
          collaborationModel.getNotifications(false),
          collaborationModel.getUnreadCount(),
        ])
        if (!cancelled) {
          setNotifications(list)
          setUnreadCount(countData?.unreadCount ?? 0)
        }
      } catch {
        // ignore initial notification error
      }
    }
    loadNotifications()
    return () => {
      cancelled = true
    }
  }, [])

  // Load activity feed when viewing the activity tab
  useEffect(() => {
    let cancelled = false
    async function loadActivity() {
      if (activeTab !== 'activity' || !selectedWorkspaceId) return
      try {
        const list = activityProjectFilterId
          ? await collaborationModel.getProjectActivity(activityProjectFilterId)
          : await collaborationModel.getWorkspaceActivity(selectedWorkspaceId)
        if (!cancelled) setActivities(list)
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    loadActivity()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedWorkspaceId, activityProjectFilterId, notify])

  // Load workspace-wide tasks and activity when viewing Activity (used by Analytics sub-tab)
  useEffect(() => {
    let cancelled = false
    async function loadAnalyticsData() {
      if (activeTab !== 'activity' || !selectedWorkspaceId) return
      setIsAnalyticsLoading(true)
      try {
        const [taskLists, activityList] = await Promise.all([
          Promise.all(projects.map((p) => taskModel.listProjectTasks(p.id))),
          collaborationModel.getWorkspaceActivity(selectedWorkspaceId),
        ])
        if (!cancelled) {
          setWorkspaceTasks(taskLists.flat())
          setAnalyticsActivities(activityList)
        }
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      } finally {
        if (!cancelled) setIsAnalyticsLoading(false)
      }
    }
    loadAnalyticsData()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedWorkspaceId, projects, notify])

  // Load chat messages when viewing the chat tab
  useEffect(() => {
    let cancelled = false
    async function loadChat() {
      if (activeTab !== 'chat' || !selectedWorkspaceId) return
      try {
        const list = chatTargetUserId
          ? await collaborationModel.getDirectMessages(selectedWorkspaceId, chatTargetUserId)
          : await collaborationModel.getWorkspaceChat(selectedWorkspaceId)
        if (!cancelled) setChatMessages(list)
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    loadChat()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedWorkspaceId, chatTargetUserId, notify])

  // Real-time STOMP WebSocket connection for active workspace & user queues
  useEffect(() => {
    const token = authModel.getToken()
    if (!token || !selectedWorkspaceId) return undefined

    const subscriptions = [
      {
        destination: `/topic/workspaces/${selectedWorkspaceId}/activity`,
        onMessage: (eventItem) => {
          setActivities((prev) =>
            prev.some((a) => a.id === eventItem.id) ? prev : [eventItem, ...prev],
          )
          setAnalyticsActivities((prev) =>
            prev.some((a) => a.id === eventItem.id) ? prev : [eventItem, ...prev],
          )
        },
      },
      {
        destination: `/topic/workspaces/${selectedWorkspaceId}/chat`,
        onMessage: (msg) => {
          if (chatTargetUserIdRef.current === null) {
            setChatMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
          }
          const isFromSelf =
            currentUserIdRef.current != null && msg.senderId === currentUserIdRef.current
          const isViewingWorkspaceChat =
            activeTabRef.current === 'chat' && chatTargetUserIdRef.current === null
          if (!isFromSelf && !isViewingWorkspaceChat && !seenChatMsgIdsRef.current.has(msg.id)) {
            seenChatMsgIdsRef.current.add(msg.id)
            setUnreadWorkspaceChatCount((c) => c + 1)
          }
        },
      },
      {
        destination: '/user/queue/notifications',
        onMessage: (notif) => {
          setNotifications((prev) => (prev.some((n) => n.id === notif.id) ? prev : [notif, ...prev]))
          setUnreadCount((c) => c + 1)
          notify('success', notif.title)
        },
      },
      {
        destination: '/user/queue/direct-messages',
        onMessage: (msg) => {
          const activeTarget = chatTargetUserIdRef.current
          const matchesActiveDm =
            activeTarget !== null &&
            (msg.senderId === activeTarget || msg.recipientId === activeTarget)
          if (matchesActiveDm) {
            setChatMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
          }
          const isFromSelf =
            currentUserIdRef.current != null && msg.senderId === currentUserIdRef.current
          const isViewingThisDm =
            activeTabRef.current === 'chat' && activeTarget === msg.senderId
          if (!isFromSelf && !isViewingThisDm && !seenChatMsgIdsRef.current.has(msg.id)) {
            seenChatMsgIdsRef.current.add(msg.id)
            setUnreadDmCounts((prev) => ({
              ...prev,
              [msg.senderId]: (prev[msg.senderId] ?? 0) + 1,
            }))
          }
        },
      },
    ]

    const client = createStompConnection({
      token,
      subscriptions,
      onStatusChange: setWsStatus,
    })

    return () => {
      client.close()
    }
  }, [selectedWorkspaceId, notify])

  async function markNotificationAsRead(notificationId) {
    try {
      const updated = await collaborationModel.markAsRead(notificationId)
      setNotifications((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    } catch (error) {
      notify('error', error.message)
    }
  }

  async function markAllNotificationsAsRead() {
    setIsBusy(true)
    try {
      await collaborationModel.markAllAsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function openNotificationsDrawer() {
    setIsNotificationsOpen(true)
    if (unreadCount > 0 || notifications.some((n) => !n.read)) {
      try {
        await collaborationModel.markAllAsRead()
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        setUnreadCount(0)
      } catch (error) {
        notify('error', error.message)
      }
    }
  }

  function selectChatTarget(targetUserId) {
    setChatTargetUserId(targetUserId)
    if (targetUserId === null) {
      setUnreadWorkspaceChatCount(0)
    } else {
      setUnreadDmCounts((prev) => {
        if (!prev[targetUserId]) return prev
        const next = { ...prev }
        delete next[targetUserId]
        return next
      })
    }
  }

  function openTeamChat() {
    setActiveTab('chat')
    if (chatTargetUserId === null) {
      setUnreadWorkspaceChatCount(0)
    } else {
      setUnreadDmCounts((prev) => {
        if (!prev[chatTargetUserId]) return prev
        const next = { ...prev }
        delete next[chatTargetUserId]
        return next
      })
    }
  }

  async function sendChatMessage(content) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const sent = chatTargetUserId
        ? await collaborationModel.sendDirectMessage(selectedWorkspaceId, chatTargetUserId, content)
        : await collaborationModel.sendWorkspaceChat(selectedWorkspaceId, content)
      setChatMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]))
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  const selectedMeeting = useMemo(
    () => meetings.find((m) => m.id === selectedMeetingId) ?? null,
    [meetings, selectedMeetingId],
  )

  const selectedDocument = useMemo(
    () => documents.find((d) => d.id === selectedDocumentId) ?? null,
    [documents, selectedDocumentId],
  )

  // Load meetings when viewing Meetings tab
  useEffect(() => {
    let cancelled = false
    async function loadMeetings() {
      if (activeTab !== 'meetings' || !selectedWorkspaceId) return
      try {
        const list = await meetingModel.listMeetings(selectedWorkspaceId)
        if (!cancelled) {
          setMeetings(list)
          setSelectedMeetingId((prev) => (prev && list.some((m) => m.id === prev) ? prev : list[0]?.id ?? null))
        }
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    loadMeetings()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedWorkspaceId, notify])

  // Load documents when viewing Documents tab or searching
  useEffect(() => {
    let cancelled = false
    async function loadDocuments() {
      if (activeTab !== 'documents' || !selectedWorkspaceId) return
      try {
        const list = await documentModel.searchDocuments(selectedWorkspaceId, { search: documentSearch })
        if (!cancelled) {
          setDocuments(list)
          setSelectedDocumentId((prev) => (prev && list.some((d) => d.id === prev) ? prev : list[0]?.id ?? null))
        }
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    loadDocuments()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedWorkspaceId, documentSearch, notify])

  // Load version history when selected document changes
  useEffect(() => {
    let cancelled = false
    async function loadVersions() {
      if (activeTab !== 'documents' || !selectedDocumentId) {
        setDocumentVersions([])
        return
      }
      try {
        const list = await documentModel.getVersions(selectedDocumentId)
        if (!cancelled) setDocumentVersions(list)
      } catch (error) {
        if (!cancelled) notify('error', error.message)
      }
    }
    loadVersions()
    return () => {
      cancelled = true
    }
  }, [activeTab, selectedDocumentId, selectedDocument?.currentVersion, notify])

  async function createMeeting(payload) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const created = await meetingModel.createMeeting(selectedWorkspaceId, payload)
      setMeetings((prev) => [created, ...prev])
      setSelectedMeetingId(created.id)
      notify('success', `Meeting "${created.title}" scheduled.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function updateMeeting(meetingId, payload) {
    setIsBusy(true)
    try {
      const updated = await meetingModel.updateMeeting(meetingId, payload)
      setMeetings((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
      notify('success', 'Meeting saved.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteMeeting(meetingId) {
    setIsBusy(true)
    try {
      await meetingModel.deleteMeeting(meetingId)
      const remaining = meetings.filter((m) => m.id !== meetingId)
      setMeetings(remaining)
      setSelectedMeetingId(remaining[0]?.id ?? null)
      notify('success', 'Meeting deleted.')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function updateMeetingRsvp(meetingId, status) {
    setIsBusy(true)
    try {
      await meetingModel.updateRsvp(meetingId, status)
      const refreshed = await meetingModel.getMeeting(meetingId)
      setMeetings((prev) => prev.map((m) => (m.id === refreshed.id ? refreshed : m)))
      notify('success', `RSVP updated to ${status}.`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function addMeetingActionItem(meetingId, payload) {
    setIsBusy(true)
    try {
      await meetingModel.addActionItem(meetingId, payload)
      const refreshed = await meetingModel.getMeeting(meetingId)
      setMeetings((prev) => prev.map((m) => (m.id === refreshed.id ? refreshed : m)))
      notify('success', 'Action item added.')
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function toggleMeetingActionItem(meetingId, itemId, completed) {
    setIsBusy(true)
    try {
      await meetingModel.updateActionItem(meetingId, itemId, { completed })
      const refreshed = await meetingModel.getMeeting(meetingId)
      setMeetings((prev) => prev.map((m) => (m.id === refreshed.id ? refreshed : m)))
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteMeetingActionItem(meetingId, itemId) {
    setIsBusy(true)
    try {
      await meetingModel.deleteActionItem(meetingId, itemId)
      const refreshed = await meetingModel.getMeeting(meetingId)
      setMeetings((prev) => prev.map((m) => (m.id === refreshed.id ? refreshed : m)))
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function createDocument(payload) {
    if (!selectedWorkspaceId) return false
    setIsBusy(true)
    try {
      const created = await documentModel.createDocument(selectedWorkspaceId, payload)
      setDocuments((prev) => [created, ...prev])
      setSelectedDocumentId(created.id)
      notify('success', `Document "${created.title}" created.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function updateDocument(documentId, payload) {
    setIsBusy(true)
    try {
      const updated = await documentModel.updateDocument(documentId, payload)
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
      const versions = await documentModel.getVersions(documentId)
      setDocumentVersions(versions)
      notify('success', `Saved version v${updated.currentVersion}.`)
      return true
    } catch (error) {
      notify('error', error.message)
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function deleteDocument(documentId) {
    setIsBusy(true)
    try {
      await documentModel.deleteDocument(documentId)
      const remaining = documents.filter((d) => d.id !== documentId)
      setDocuments(remaining)
      setSelectedDocumentId(remaining[0]?.id ?? null)
      notify('success', 'Document deleted.')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function restoreDocumentVersion(documentId, versionNumber) {
    setIsBusy(true)
    try {
      const restored = await documentModel.restoreVersion(documentId, versionNumber)
      setDocuments((prev) => prev.map((d) => (d.id === restored.id ? restored : d)))
      const versions = await documentModel.getVersions(documentId)
      setDocumentVersions(versions)
      notify('success', `Restored v${versionNumber} as v${restored.currentVersion}.`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function analyzeProjectWithAi(projectId) {
    setIsBusy(true)
    try {
      const result = await aiModel.analyzeProject(projectId)
      setAiInsights(result)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function askProjectAi(projectId, questionText) {
    setIsBusy(true)
    try {
      const result = await aiModel.askProjectQuestion(projectId, questionText)
      setAiAnswer(result)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function suggestTaskWithAi(projectId, promptText) {
    setIsBusy(true)
    try {
      const result = await aiModel.suggestTask(projectId, promptText)
      setAiTaskSuggestion(result)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function createSuggestedTask(projectId, suggestion) {
    setIsBusy(true)
    try {
      const created = await taskModel.createTask(projectId, {
        title: suggestion.suggestedTitle,
        description: suggestion.suggestedDescription,
        priority: suggestion.recommendedPriority,
        dueDate: suggestion.recommendedDueDate || null,
      })
      setAiTaskSuggestion(null)
      if (selectedProjectId === projectId) {
        await refreshTasks()
      }
      notify('success', `Created AI-planned task "${created.title}".`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function breakdownTaskWithAi(taskId) {
    setIsBusy(true)
    try {
      const result = await aiModel.breakdownTask(taskId, true)
      const [refreshedTask, refreshedSubs] = await Promise.all([
        taskModel.getTask(taskId),
        taskModel.listSubtasks(taskId),
      ])
      setActiveTask(refreshedTask)
      setSubtasks(refreshedSubs)
      await refreshTasks()
      notify('success', `Added ${result.createdSubtaskIds.length} AI subtasks.`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function summarizeMeetingWithAi(meetingId, createActionItems) {
    setIsBusy(true)
    try {
      const result = await aiModel.summarizeMeeting(meetingId, createActionItems)
      setAiMeetingSummary(result)
      if (createActionItems) {
        const refreshed = await meetingModel.getMeeting(meetingId)
        setMeetings((prev) => prev.map((m) => (m.id === refreshed.id ? refreshed : m)))
        notify('success', `Extracted and saved ${result.createdActionItemsCount} action item(s).`)
      }
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function reindexWorkspaceWithSearch() {
    if (!selectedWorkspaceId) return
    setIsSearchBusy(true)
    try {
      const res = await searchModel.reindexWorkspace(selectedWorkspaceId)
      notify('success', `Indexed ${res.indexedCount} workspace items (${res.embeddingModel}).`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsSearchBusy(false)
    }
  }

  async function runSemanticSearch(query, projectId = null, sourceTypes = null) {
    if (!selectedWorkspaceId || !query?.trim()) return
    setIsSearchBusy(true)
    try {
      const hits = await searchModel.semanticSearch(selectedWorkspaceId, {
        query: query.trim(),
        projectId,
        sourceTypes,
        limit: 10,
      })
      setSemanticResults(hits)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsSearchBusy(false)
    }
  }

  async function runRagAsk(questionText, projectId = null) {
    if (!selectedWorkspaceId || !questionText?.trim()) return
    setIsSearchBusy(true)
    try {
      const result = await searchModel.ragAsk(selectedWorkspaceId, {
        question: questionText.trim(),
        projectId,
        topK: 8,
      })
      setRagAnswer(result)
      if (Array.isArray(result.sources)) {
        setSemanticResults(result.sources)
      }
    } catch (error) {
      notify('error', error.message)
    } finally {
      setIsSearchBusy(false)
    }
  }

  function openKnowledgeSource(source) {
    if (!source) return
    if (source.sourceType === 'TASK') {
      openTask(source.sourceId)
      return
    }
    if (source.sourceType === 'TASK_COMMENT' && source.projectId) {
      setSelectedProjectId(source.projectId)
      setActiveTab('projects')
      return
    }
    if (source.sourceType === 'PROJECT') {
      setSelectedProjectId(source.sourceId)
      setActiveTab('projects')
      return
    }
    if (source.sourceType === 'MEETING') {
      setSelectedMeetingId(source.sourceId)
      setActiveTab('meetings')
      return
    }
    if (source.sourceType === 'DOCUMENT') {
      setSelectedDocumentId(source.sourceId)
      setActiveTab('documents')
      return
    }
    if (source.sourceType === 'CHAT_MESSAGE') {
      openTeamChat()
    }
  }

  return {
    activeTab,
    setActiveTab,
    taskViewMode,
    setTaskViewMode,
    workspaces,
    selectedWorkspace,
    selectedWorkspaceId,
    selectWorkspace,
    members,
    currentMember,
    currentRole,
    isOwner,
    isAdminOrOwner,
    canWriteTasks,
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    selectProject,
    tasks,
    myTasks,
    filters,
    updateFilters,
    clearFilters,
    activeTask,
    subtasks,
    comments,
    isTaskDrawerLoading,
    openTask,
    closeTask,
    isBootstrapping,
    isTasksLoading,
    isBusy,
    modal,
    setModal,
    toast,
    dismissToast: () => setToast(null),
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    transferOwnership,
    addMember,
    updateMemberRole,
    removeMember,
    createProject,
    updateProject,
    deleteProject,
    createTask,
    updateTask,
    assignTask,
    deleteTask,
    createSubtask,
    addComment,
    deleteComment,
    activities,
    analyticsActivities,
    activityProjectFilterId,
    setActivityProjectFilterId,
    workspaceTasks,
    isAnalyticsLoading,
    notifications,
    unreadCount,
    isNotificationsOpen,
    setIsNotificationsOpen,
    openNotificationsDrawer,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    chatTargetUserId,
    setChatTargetUserId: selectChatTarget,
    openTeamChat,
    unreadWorkspaceChatCount,
    unreadDmCounts,
    totalUnreadChatCount,
    chatMessages,
    wsStatus,
    sendChatMessage,
    meetings,
    selectedMeeting,
    setSelectedMeetingId,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    updateMeetingRsvp,
    addMeetingActionItem,
    toggleMeetingActionItem,
    deleteMeetingActionItem,
    documents,
    selectedDocument,
    setSelectedDocumentId,
    documentVersions,
    documentSearch,
    setDocumentSearch,
    createDocument,
    updateDocument,
    deleteDocument,
    restoreDocumentVersion,
    aiInsights,
    aiAnswer,
    aiTaskSuggestion,
    aiMeetingSummary,
    analyzeProjectWithAi,
    askProjectAi,
    suggestTaskWithAi,
    createSuggestedTask,
    breakdownTaskWithAi,
    summarizeMeetingWithAi,
    semanticResults,
    ragAnswer,
    isSearchBusy,
    reindexWorkspaceWithSearch,
    runSemanticSearch,
    runRagAsk,
    openKnowledgeSource,
  }
}
