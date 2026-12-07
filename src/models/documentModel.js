import { apiRequest } from './apiClient.js'

export const documentModel = {
  searchDocuments(workspaceId, { projectId, search } = {}) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/documents`, {
      params: {
        projectId: projectId || undefined,
        search: search || undefined,
      },
    })
  },

  getDocument(documentId) {
    return apiRequest(`/api/v1/documents/${documentId}`)
  },

  createDocument(workspaceId, payload) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/documents`, {
      method: 'POST',
      body: payload,
    })
  },

  updateDocument(documentId, payload) {
    return apiRequest(`/api/v1/documents/${documentId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deleteDocument(documentId) {
    return apiRequest(`/api/v1/documents/${documentId}`, {
      method: 'DELETE',
    })
  },

  getVersions(documentId) {
    return apiRequest(`/api/v1/documents/${documentId}/versions`)
  },

  restoreVersion(documentId, versionNumber) {
    return apiRequest(`/api/v1/documents/${documentId}/versions/${versionNumber}/restore`, {
      method: 'POST',
    })
  },
}
