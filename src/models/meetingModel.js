import { apiRequest } from './apiClient.js'

export const MEETING_STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
export const ATTENDEE_STATUSES = ['INVITED', 'ACCEPTED', 'DECLINED']

export const meetingModel = {
  listMeetings(workspaceId, projectId = null) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/meetings`, {
      params: projectId ? { projectId } : undefined,
    })
  },

  getMeeting(meetingId) {
    return apiRequest(`/api/v1/meetings/${meetingId}`)
  },

  createMeeting(workspaceId, payload) {
    return apiRequest(`/api/v1/workspaces/${workspaceId}/meetings`, {
      method: 'POST',
      body: payload,
    })
  },

  updateMeeting(meetingId, payload) {
    return apiRequest(`/api/v1/meetings/${meetingId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deleteMeeting(meetingId) {
    return apiRequest(`/api/v1/meetings/${meetingId}`, {
      method: 'DELETE',
    })
  },

  inviteAttendees(meetingId, userIds) {
    return apiRequest(`/api/v1/meetings/${meetingId}/attendees`, {
      method: 'POST',
      body: { userIds },
    })
  },

  updateRsvp(meetingId, status) {
    return apiRequest(`/api/v1/meetings/${meetingId}/rsvp`, {
      method: 'PATCH',
      body: { status },
    })
  },

  addActionItem(meetingId, payload) {
    return apiRequest(`/api/v1/meetings/${meetingId}/action-items`, {
      method: 'POST',
      body: payload,
    })
  },

  updateActionItem(meetingId, itemId, payload) {
    return apiRequest(`/api/v1/meetings/${meetingId}/action-items/${itemId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deleteActionItem(meetingId, itemId) {
    return apiRequest(`/api/v1/meetings/${meetingId}/action-items/${itemId}`, {
      method: 'DELETE',
    })
  },
}
