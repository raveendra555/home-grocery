import api from './api'

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get('/products', { params })
    return response.data
  },

  async getProduct(id) {
    const response = await api.get(`/products/${id}`)
    return response.data
  },

  async getFeaturedProducts() {
    const response = await api.get('/products/featured')
    return response.data
  },

  async getCategories() {
    const response = await api.get('/categories')
    return response.data
  },

  async getCategory(id) {
    const response = await api.get(`/categories/${id}`)
    return response.data
  },

  async searchProducts(query) {
    const response = await api.get('/products/search', { params: { q: query } })
    return response.data
  },

  async getProductReviews(productId) {
    const response = await api.get(`/products/${productId}/reviews`)
    return response.data
  },

  async addReview(productId, data) {
    const response = await api.post(`/products/${productId}/reviews`, data)
    return response.data
  },

  // Admin
  async createProduct(data) {
    const response = await api.post('/products', data)
    return response.data
  },

  async updateProduct(id, data) {
    const response = await api.put(`/products/${id}`, data)
    return response.data
  },

  async deleteProduct(id) {
    const response = await api.delete(`/products/${id}`)
    return response.data
  },

  async uploadProductImage(id, file) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post(`/products/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  async createCategory(data) {
    const response = await api.post('/categories', data)
    return response.data
  },

  async updateCategory(id, data) {
    const response = await api.put(`/categories/${id}`, data)
    return response.data
  },

  async deleteCategory(id) {
    const response = await api.delete(`/categories/${id}`)
    return response.data
  },
}
