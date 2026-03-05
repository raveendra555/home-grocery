import { useState, useEffect } from 'react'
import { productService } from '../../services/productService'
import { toast } from 'react-toastify'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editCat, setEditCat] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', description: '', emoji: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    productService.getCategories()
      .then(data => setCategories(data.items || data || MOCK_CATEGORIES))
      .catch(() => setCategories(MOCK_CATEGORIES))
      .finally(() => setLoading(false))
  }, [])

  const openAdd = () => { setForm({ name: '', slug: '', description: '', emoji: '' }); setEditCat(null); setShowForm(true) }
  const openEdit = (cat) => { setForm({ ...cat }); setEditCat(cat); setShowForm(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editCat) {
        const updated = await productService.updateCategory(editCat.id, form)
        setCategories(c => c.map(cat => cat.id === editCat.id ? updated : cat))
        toast.success('Category updated!')
      } else {
        const created = await productService.createCategory(form)
        setCategories(c => [...c, created])
        toast.success('Category created!')
      }
      setShowForm(false)
    } catch {
      toast.error('Failed to save category')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return
    try {
      await productService.deleteCategory(id)
      setCategories(c => c.filter(cat => cat.id !== id))
      toast.success('Category deleted')
    } catch {
      toast.error('Failed to delete category')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-500 text-sm">{categories.length} categories</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Add Category</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(6)].map((_, i) => <div key={i} className="card p-5 h-28 animate-pulse" />)
        ) : categories.map(cat => (
          <div key={cat.id} className="card p-5 flex items-start gap-4">
            <div className="text-3xl">{cat.emoji || '📂'}</div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{cat.name}</h3>
              <p className="text-sm text-gray-500">{cat.description || 'No description'}</p>
              <p className="text-xs text-gray-400 mt-1">/{cat.slug}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openEdit(cat)} className="text-xs text-primary-600 hover:underline">Edit</button>
              <button onClick={() => handleDelete(cat.id)} className="text-xs text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-semibold">{editCat ? 'Edit Category' : 'Add Category'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))} className="input-field" placeholder="e.g., Vegetables" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input type="text" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="input-field" placeholder="vegetables" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emoji</label>
                <input type="text" value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} className="input-field" placeholder="🥦" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field" placeholder="Short description" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : editCat ? 'Update' : 'Add'}</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const MOCK_CATEGORIES = [
  { id: 1, name: 'Vegetables', slug: 'vegetables', emoji: '🥦', description: 'Fresh from our farm' },
  { id: 2, name: 'Fruits', slug: 'fruits', emoji: '🍎', description: 'Naturally ripened' },
  { id: 3, name: 'Grains', slug: 'grains', emoji: '🌾', description: 'Ancient desi varieties' },
  { id: 4, name: 'Pulses', slug: 'pulses', emoji: '🫘', description: 'Protein rich legumes' },
  { id: 5, name: 'Homemade', slug: 'homemade', emoji: '🏺', description: 'Artisanal products' },
  { id: 6, name: 'Oils', slug: 'oils', emoji: '🫙', description: 'Cold pressed natural oils' },
]
