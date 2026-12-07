import { apiRequest } from './apiClient.js'

export const searchModel = {
  reindexWorkspace(workspaceId) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/search/reindex`, {
      method: 'POST',
    })
  },

  semanticSearch(workspaceId, { query, projectId = null, sourceTypes = null, limit = 10 }) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/search/semantic`, {
      method: 'POST',
      body: {
        query,
        ...(projectId ? { projectId } : {}),
        ...(Array.isArray(sourceTypes) && sourceTypes.length > 0 ? { sourceTypes } : {}),
        ...(limit ? { limit } : {}),
      },
    })
  },

  ragAsk(workspaceId, { question, projectId = null, topK = 8 }) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/search/rag`, {
      method: 'POST',
      body: {
        question,
        ...(projectId ? { projectId } : {}),
        ...(topK ? { topK } : {}),
      },
    })
  },
}
