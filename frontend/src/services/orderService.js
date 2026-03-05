import api from './api'

export const orderService = {
  async createOrder(data) {
    const response = await api.post('/orders', data)
    return response.data
  },

  async getOrders() {
    const response = await api.get('/orders')
    return response.data
  },

  async getOrder(id) {
    const response = await api.get(`/orders/${id}`)
    return response.data
  },

  async getAddresses() {
    const response = await api.get('/addresses')
    return response.data
  },

  async addAddress(data) {
    const response = await api.post('/addresses', data)
    return response.data
  },

  async deleteAddress(id) {
    const response = await api.delete(`/addresses/${id}`)
    return response.data
  },

  // Admin
  async getAllOrders(params = {}) {
    const response = await api.get('/admin/orders', { params })
    return response.data
  },

  async updateOrderStatus(id, status) {
    const response = await api.put(`/admin/orders/${id}/status`, { status })
    return response.data
  },

  async getAllUsers(params = {}) {
    const response = await api.get('/admin/users', { params })
    return response.data
  },

  async getAdminStats() {
    const response = await api.get('/admin/stats')
    return response.data
  },
}
