import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'
import { toast } from 'react-toastify'

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'out_for_delivery', 'delivered', 'cancelled']

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    orderService.getAllOrders({ status: statusFilter || undefined })
      .then(data => setOrders(data.items || data || MOCK_ORDERS))
      .catch(() => setOrders(MOCK_ORDERS))
      .finally(() => setLoading(false))
  }, [statusFilter])

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId)
    try {
      await orderService.updateOrderStatus(orderId, newStatus)
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
      toast.success('Order status updated!')
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = orders.filter(o =>
    o.id?.toString().includes(search) ||
    o.user?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500 text-sm">{orders.length} total orders</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by order ID or customer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field flex-1 text-sm"
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="input-field w-auto text-sm"
        >
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Order ID', 'Customer', 'Date', 'Amount', 'Payment', 'Status', 'Update'].map(h => (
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
              ) : filtered.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">#{order.id}</td>
                  <td className="px-5 py-3 text-sm text-gray-700">{order.user?.name || 'Customer'}</td>
                  <td className="px-5 py-3 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">₹{order.total_amount}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{order.payment_method === 'cod' ? 'COD' : order.payment_method}</td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs px-2 py-1 ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
                      {order.status?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <select
                      value={order.status}
                      onChange={e => handleStatusUpdate(order.id, e.target.value)}
                      disabled={updatingId === order.id || order.status === 'delivered' || order.status === 'cancelled'}
                      className="text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-10 text-gray-500">No orders found</div>
          )}
        </div>
      </div>
    </div>
  )
}

const MOCK_ORDERS = [
  { id: 'ORD001', user: { name: 'Priya Sharma' }, created_at: '2024-01-20', total_amount: 380, payment_method: 'cod', status: 'delivered' },
  { id: 'ORD002', user: { name: 'Rajesh Kumar' }, created_at: '2024-01-21', total_amount: 250, payment_method: 'cod', status: 'out_for_delivery' },
  { id: 'ORD003', user: { name: 'Anita Patel' }, created_at: '2024-01-22', total_amount: 560, payment_method: 'cod', status: 'processing' },
  { id: 'ORD004', user: { name: 'Suresh Verma' }, created_at: '2024-01-22', total_amount: 140, payment_method: 'cod', status: 'pending' },
  { id: 'ORD005', user: { name: 'Meera Joshi' }, created_at: '2024-01-23', total_amount: 320, payment_method: 'cod', status: 'confirmed' },
]
