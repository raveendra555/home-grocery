import { useState, useEffect } from 'react'
import { productService } from '../../services/productService'
import { toast } from 'react-toastify'

const EMPTY_FORM = {
  name: '', description: '', short_description: '', price: '', original_price: '',
  category_id: '', weight: '', stock_quantity: '', is_organic: true, in_stock: true,
  farm_name: 'MittiFresh Farm', farm_location: '', farming_method: ''
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [prods, cats] = await Promise.all([
        productService.getProducts({ limit: 100 }),
        productService.getCategories()
      ])
      setProducts(prods.items || prods || MOCK_PRODUCTS)
      setCategories(cats.items || cats || [])
    } catch {
      setProducts(MOCK_PRODUCTS)
    } finally {
      setLoading(false)
    }
  }

  const openAddForm = () => {
    setForm(EMPTY_FORM)
    setEditProduct(null)
    setShowForm(true)
  }

  const openEditForm = (product) => {
    setForm({ ...EMPTY_FORM, ...product, category_id: product.category?.id || '' })
    setEditProduct(product)
    setShowForm(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = { ...form, price: parseFloat(form.price), original_price: form.original_price ? parseFloat(form.original_price) : null, stock_quantity: parseInt(form.stock_quantity) || 0 }
      if (editProduct) {
        const updated = await productService.updateProduct(editProduct.id, data)
        setProducts(p => p.map(pr => pr.id === editProduct.id ? updated : pr))
        toast.success('Product updated!')
      } else {
        const created = await productService.createProduct(data)
        setProducts(p => [created, ...p])
        toast.success('Product created!')
      }
      setShowForm(false)
    } catch {
      toast.error('Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await productService.deleteProduct(id)
      setProducts(p => p.filter(pr => pr.id !== id))
      toast.success('Product deleted')
    } catch {
      toast.error('Failed to delete product')
    } finally {
      setDeleteConfirm(null)
    }
  }

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm">{products.length} products total</p>
        </div>
        <button onClick={openAddForm} className="btn-primary flex items-center gap-2">
          <span>+</span> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="card p-4 mb-4">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-200 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map(product => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image_url || 'https://placehold.co/40x40/f0fdf4/16a34a?text=🌿'}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover"
                        onError={(e) => { e.target.src = 'https://placehold.co/40x40/f0fdf4/16a34a?text=🌿' }}
                      />
                      <div>
                        <p className="font-medium text-sm text-gray-900">{product.name}</p>
                        {product.is_organic && <span className="text-xs text-green-600">Organic</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">{product.category?.name || '-'}</td>
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">₹{product.price}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{product.stock_quantity ?? '-'}</td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs px-2 py-1 ${product.in_stock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {product.in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEditForm(product)} className="text-primary-600 hover:text-primary-800 text-sm font-medium">Edit</button>
                      <button onClick={() => setDeleteConfirm(product.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirm modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Product?</h3>
            <p className="text-gray-500 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger flex-1">Delete</button>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full my-4">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-semibold">{editProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                  <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" placeholder="e.g., Fresh Organic Tomatoes" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                  <input type="number" required min="0" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="input-field" placeholder="60" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (₹)</label>
                  <input type="number" min="0" step="0.01" value={form.original_price} onChange={e => setForm(f => ({ ...f, original_price: e.target.value }))} className="input-field" placeholder="80" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))} className="input-field">
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
                  <input type="text" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} className="input-field" placeholder="1 kg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                  <input type="number" min="0" value={form.stock_quantity} onChange={e => setForm(f => ({ ...f, stock_quantity: e.target.value }))} className="input-field" placeholder="100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Farm Location</label>
                  <input type="text" value={form.farm_location} onChange={e => setForm(f => ({ ...f, farm_location: e.target.value }))} className="input-field" placeholder="Rajasthan, India" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                  <input type="text" value={form.short_description} onChange={e => setForm(f => ({ ...f, short_description: e.target.value }))} className="input-field" placeholder="Brief product description" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field h-24 resize-none" placeholder="Detailed product description..." />
                </div>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_organic} onChange={e => setForm(f => ({ ...f, is_organic: e.target.checked }))} className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm font-medium text-gray-700">Organic</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.in_stock} onChange={e => setForm(f => ({ ...f, in_stock: e.target.checked }))} className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm font-medium text-gray-700">In Stock</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Add Product'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const MOCK_PRODUCTS = [
  { id: 1, name: 'Fresh Organic Tomatoes', price: 60, category: { name: 'Vegetables' }, in_stock: true, is_organic: true, stock_quantity: 50 },
  { id: 2, name: 'Ancient Wheat (Gehun)', price: 80, category: { name: 'Grains' }, in_stock: true, is_organic: true, stock_quantity: 200 },
  { id: 3, name: 'Cold Pressed Mustard Oil', price: 250, category: { name: 'Oils' }, in_stock: true, is_organic: true, stock_quantity: 30 },
  { id: 4, name: 'Organic Toor Dal', price: 140, category: { name: 'Pulses' }, in_stock: true, is_organic: true, stock_quantity: 75 },
  { id: 5, name: 'Fresh Carrots', price: 45, category: { name: 'Vegetables' }, in_stock: false, is_organic: true, stock_quantity: 0 },
]
