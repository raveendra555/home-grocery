import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { productService } from '../services/productService'
import ProductCard from '../components/ProductCard'

const SORT_OPTIONS = [
  { value: 'popular', label: 'Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
  { value: 'rating', label: 'Top Rated' },
]

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || 'popular'
  const organic = searchParams.get('organic') || ''

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20, sort }
      if (category) params.category = category
      if (search) params.search = search
      if (organic) params.organic = true
      const data = await productService.getProducts(params)
      setProducts(data.items || data || MOCK_PRODUCTS)
      setTotal(data.total || (data.items || data || MOCK_PRODUCTS).length)
    } catch {
      setProducts(MOCK_PRODUCTS)
      setTotal(MOCK_PRODUCTS.length)
    } finally {
      setLoading(false)
    }
  }, [page, category, search, sort, organic])

  useEffect(() => {
    setPage(1)
  }, [category, search, sort, organic])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    productService.getCategories()
      .then(data => setCategories(data.items || data || []))
      .catch(() => setCategories(MOCK_CATEGORIES))
  }, [])

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    setSearchParams(params)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {search ? `Search: "${search}"` : category ? `${category.charAt(0).toUpperCase() + category.slice(1)}` : 'All Products'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{total} products found</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="md:hidden flex items-center gap-2 btn-secondary text-sm py-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </button>
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input-field w-auto text-sm py-2"
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
          <div className="card p-5 space-y-6 sticky top-28">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Categories</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="radio"
                    name="category"
                    value=""
                    checked={!category}
                    onChange={() => updateParam('category', '')}
                    className="text-primary-600"
                  />
                  <span>All Categories</span>
                </label>
                {(categories.length > 0 ? categories : MOCK_CATEGORIES).map(cat => (
                  <label key={cat.id} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="category"
                      value={cat.slug}
                      checked={category === cat.slug}
                      onChange={() => updateParam('category', cat.slug)}
                      className="text-primary-600"
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Product Type</h3>
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  checked={!!organic}
                  onChange={(e) => updateParam('organic', e.target.checked ? '1' : '')}
                  className="text-primary-600"
                />
                <span>Organic Only</span>
              </label>
            </div>

            <button
              onClick={() => {
                setSearchParams({})
                setFiltersOpen(false)
              }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-5 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🌾</div>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">No products found</h2>
              <p className="text-gray-500">Try adjusting your filters or search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const MOCK_PRODUCTS = [
  { id: 1, name: 'Fresh Organic Tomatoes', price: 60, original_price: 80, weight: '1 kg', category: { name: 'Vegetables', slug: 'vegetables' }, in_stock: true, is_organic: true, rating_avg: 4.5, review_count: 23 },
  { id: 2, name: 'Desi Spinach (Palak)', price: 30, weight: '500g', category: { name: 'Vegetables', slug: 'vegetables' }, in_stock: true, is_organic: true, rating_avg: 4.8, review_count: 15 },
  { id: 3, name: 'Natural Red Apples', price: 120, original_price: 150, weight: '1 kg', category: { name: 'Fruits', slug: 'fruits' }, in_stock: true, is_organic: false, rating_avg: 4.3, review_count: 8 },
  { id: 4, name: 'Ancient Wheat (Gehun)', price: 80, weight: '2 kg', category: { name: 'Grains', slug: 'grains' }, in_stock: true, is_organic: true, rating_avg: 5, review_count: 31 },
  { id: 5, name: 'Organic Toor Dal', price: 140, weight: '1 kg', category: { name: 'Pulses', slug: 'pulses' }, in_stock: true, is_organic: true, rating_avg: 4.7, review_count: 19 },
  { id: 6, name: 'Fresh Carrots (Gajar)', price: 45, weight: '1 kg', category: { name: 'Vegetables', slug: 'vegetables' }, in_stock: false, is_organic: true, rating_avg: 4.1, review_count: 7 },
  { id: 7, name: 'Cold Pressed Mustard Oil', price: 250, weight: '1 L', category: { name: 'Oils', slug: 'oils' }, in_stock: true, is_organic: true, rating_avg: 4.9, review_count: 42 },
  { id: 8, name: 'Homemade Mango Pickle', price: 180, weight: '400g', category: { name: 'Homemade', slug: 'homemade' }, in_stock: true, is_organic: true, rating_avg: 4.6, review_count: 28 },
]

const MOCK_CATEGORIES = [
  { id: 1, name: 'Vegetables', slug: 'vegetables' },
  { id: 2, name: 'Fruits', slug: 'fruits' },
  { id: 3, name: 'Grains', slug: 'grains' },
  { id: 4, name: 'Pulses', slug: 'pulses' },
  { id: 5, name: 'Homemade', slug: 'homemade' },
  { id: 6, name: 'Oils', slug: 'oils' },
]
