import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'
import { toast } from 'react-toastify'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    orderService.getAllUsers()
      .then(data => setUsers(data.items || data || MOCK_USERS))
      .catch(() => setUsers(MOCK_USERS))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <p className="text-gray-500 text-sm">{users.length} registered users</p>
      </div>

      <div className="card p-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['User', 'Email', 'Phone', 'Role', 'Orders', 'Joined', 'Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-200 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm">
                        {user.name?.charAt(0)}
                      </div>
                      <span className="font-medium text-sm text-gray-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">{user.email}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{user.phone || '-'}</td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs px-2 py-1 ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">{user.order_count || 0}</td>
                  <td className="px-5 py-3 text-sm text-gray-500">{user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}</td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs px-2 py-1 ${user.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.is_active !== false ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-10 text-gray-500">No users found</div>
          )}
        </div>
      </div>
    </div>
  )
}

const MOCK_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@mittifresh.com', phone: '+91 98765 43210', role: 'admin', order_count: 0, created_at: '2024-01-01', is_active: true },
  { id: 2, name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98765 11111', role: 'customer', order_count: 8, created_at: '2024-01-10', is_active: true },
  { id: 3, name: 'Rajesh Kumar', email: 'rajesh@example.com', phone: '+91 98765 22222', role: 'customer', order_count: 3, created_at: '2024-01-15', is_active: true },
  { id: 4, name: 'Anita Patel', email: 'anita@example.com', phone: '+91 98765 33333', role: 'customer', order_count: 12, created_at: '2024-01-05', is_active: true },
  { id: 5, name: 'Test User', email: 'test@example.com', phone: null, role: 'customer', order_count: 0, created_at: '2024-01-20', is_active: false },
]
