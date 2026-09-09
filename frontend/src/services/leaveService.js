import api from './api'

export const leaveService = {
  getLeaveTypes() {
    return api.get('/leave-types')
  },

  getRequests() {
    return api.get('/leave-requests')
  },

  getRequest(id) {
    return api.get(`/leave-requests/${id}`)
  },

  calculate(data) {
    return api.post('/leave-requests/calculate', data)
  },

  create(formData) {
    return api.post('/leave-requests', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  getBalances() {
    return api.get('/leave-balances')
  },

  getEmployeeDashboard() {
    return api.get('/dashboard/employee')
  },

  getManagerRequests() {
    return api.get('/manager/leave-requests')
  },

  approveByManager(id) {
    return api.post(`/manager/leave-requests/${id}/approve`)
  },

  rejectByManager(id, comment) {
    return api.post(`/manager/leave-requests/${id}/reject`, {
      comment,
    })
  },

  getHrRequests() {
    return api.get('/hr/leave-requests')
  },

  approveByHr(id) {
    return api.post(`/hr/leave-requests/${id}/approve`)
  },

  rejectByHr(id, comment) {
    return api.post(`/hr/leave-requests/${id}/reject`, {
      comment,
    })
  },

  getTeamCalendar() {
    return api.get('/calendar/team')
  },

  getGlobalCalendar() {
    return api.get('/calendar/all')
  },

  getAdminUsers() {
    return api.get('/admin/users')
  },

  getAdminRoles() {
    return api.get('/admin/roles')
  },

  updateAdminUser(id, data) {
    return api.put(`/admin/users/${id}`, data)
  },

  getHrBalances() {
    return api.get('/hr/leave-balances')
  },

  updateHrBalance(id, data) {
    return api.put(`/hr/leave-balances/${id}`, data)
  },

  getNotifications() {
    return api.get('/notifications')
  },

  getUnreadNotifications() {
    return api.get('/notifications/unread')
  },

  markNotificationAsRead(id) {
    return api.post(`/notifications/${id}/read`)
  },

  markAllNotificationsAsRead() {
    return api.post('/notifications/read-all')
  },
  DisplayUseProvideStatus(){
    return api.get("/displayUserAp")
  }
}
