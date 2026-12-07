import { apiRequest } from './apiClient.js'

export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']
export const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

export const taskModel = {
  listProjectTasks(projectId, filters = {}) {
    return apiRequest(`/api/v1/projects/${projectId}/tasks`, {
      params: {
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        assigneeId: filters.assigneeId || undefined,
        search: filters.search || undefined,
      },
    })
  },

  listMyTasks(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/tasks/my`)
  },

  getTask(taskId) {
    return apiRequest(`/api/v1/tasks/${taskId}`)
  },

  createTask(projectId, payload) {
    return apiRequest(`/api/v1/projects/${projectId}/tasks`, {
      method: 'POST',
      body: payload,
    })
  },

  updateTask(taskId, payload) {
    return apiRequest(`/api/v1/tasks/${taskId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  assignTask(taskId, assigneeId) {
    return apiRequest(`/api/v1/tasks/${taskId}/assign`, {
      method: 'PATCH',
      body: { assigneeId: assigneeId ?? null },
    })
  },

  deleteTask(taskId) {
    return apiRequest(`/api/v1/tasks/${taskId}`, {
      method: 'DELETE',
    })
  },

  listSubtasks(taskId) {
    return apiRequest(`/api/v1/tasks/${taskId}/subtasks`)
  },

  createSubtask(parentTaskId, payload) {
    return apiRequest(`/api/v1/tasks/${parentTaskId}/subtasks`, {
      method: 'POST',
      body: payload,
    })
  },

  listComments(taskId) {
    return apiRequest(`/api/v1/tasks/${taskId}/comments`)
  },

  addComment(taskId, content) {
    return apiRequest(`/api/v1/tasks/${taskId}/comments`, {
      method: 'POST',
      body: { content },
    })
  },

  deleteComment(taskId, commentId) {
    return apiRequest(`/api/v1/tasks/${taskId}/comments/${commentId}`, {
      method: 'DELETE',
    })
  },
}
