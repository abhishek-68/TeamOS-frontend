import { apiRequest } from './apiClient.js'

export const collaborationModel = {
  getWorkspaceActivity(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/activity`)
  },

  getProjectActivity(projectId) {
    return apiRequest(`/api/v1/projects/${projectId}/activity`)
  },

  getNotifications(unreadOnly = false) {
    return apiRequest('/api/v1/notifications', {
      params: unreadOnly ? { unreadOnly: true } : undefined,
    })
  },

  getUnreadCount() {
    return apiRequest('/api/v1/notifications/unread-count')
  },

  markAsRead(notificationId) {
    return apiRequest(`/api/v1/notifications/${notificationId}/read`, {
      method: 'PATCH',
    })
  },

  markAllAsRead() {
    return apiRequest('/api/v1/notifications/read-all', {
      method: 'PATCH',
    })
  },

  getWorkspaceChat(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/chat/messages`)
  },

  sendWorkspaceChat(workspaceId, content) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/chat/messages`, {
      method: 'POST',
      body: { content },
    })
  },

  getDirectMessages(workspaceId, userId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/chat/direct/${userId}`)
  },

  sendDirectMessage(workspaceId, userId, content) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/chat/direct/${userId}`, {
      method: 'POST',
      body: { content },
    })
  },
}
