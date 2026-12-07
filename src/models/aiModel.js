import { apiRequest } from './apiClient.js'

export const aiModel = {
  analyzeProject(projectId) {
    return apiRequest(`/api/v1/ai/projects/${projectId}/insights`, {
      method: 'POST',
    })
  },

  askProjectQuestion(projectId, question) {
    return apiRequest(`/api/v1/ai/projects/${projectId}/ask`, {
      method: 'POST',
      body: { question },
    })
  },

  summarizeMeeting(meetingId, createActionItems = false) {
    return apiRequest(`/api/v1/ai/meetings/${meetingId}/summarize`, {
      method: 'POST',
      body: { createActionItems },
    })
  },

  suggestTask(projectId, prompt) {
    return apiRequest(`/api/v1/ai/projects/${projectId}/tasks/suggest`, {
      method: 'POST',
      body: { prompt },
    })
  },

  breakdownTask(taskId, createSubtasks = false) {
    return apiRequest(`/api/v1/ai/tasks/${taskId}/breakdown`, {
      method: 'POST',
      body: { createSubtasks },
    })
  },
}
