import { apiRequest } from './apiClient.js'

export const WORKSPACE_ROLES = ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']

export const workspaceModel = {
  listWorkspaces() {
    return apiRequest('/api/v1/workspaces')
  },

  getWorkspace(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}`)
  },

  createWorkspace(payload) {
    return apiRequest('/api/v1/workspaces', {
      method: 'POST',
      body: payload,
    })
  },

  updateWorkspace(workspaceId, payload) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deleteWorkspace(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}`, {
      method: 'DELETE',
    })
  },

  transferOwnership(workspaceId, newOwnerUserId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/owner`, {
      method: 'PATCH',
      body: { newOwnerUserId },
    })
  },

  listMembers(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/members`)
  },

  addMember(workspaceId, email) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/members`, {
      method: 'POST',
      body: { email },
    })
  },

  updateMemberRole(workspaceId, userId, role) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/members/${userId}`, {
      method: 'PATCH',
      body: { role },
    })
  },

  removeMember(workspaceId, userId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/members/${userId}`, {
      method: 'DELETE',
    })
  },
}
