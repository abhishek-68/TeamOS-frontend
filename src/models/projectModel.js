import { apiRequest } from './apiClient.js'

export const PROJECT_STATUSES = ['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED']

export const projectModel = {
  listProjects(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/projects`)
  },

  getProject(projectId) {
    return apiRequest(`/api/v1/projects/${projectId}`)
  },

  createProject(workspaceId, payload) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/projects`, {
      method: 'POST',
      body: payload,
    })
  },

  updateProject(projectId, payload) {
    return apiRequest(`/api/v1/projects/${projectId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deleteProject(projectId) {
    return apiRequest(`/api/v1/projects/${projectId}`, {
      method: 'DELETE',
    })
  },
}
