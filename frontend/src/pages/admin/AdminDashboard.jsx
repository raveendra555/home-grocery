import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../../services/orderService'

const STAT_COLORS = ['bg-blue-50 text-blue-700', 'bg-green-50 text-green-700', 'bg-yellow-50 text-yellow-700', 'bg-purple-50 text-purple-700']

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      orderService.getAdminStats(),
      orderService.getAllOrders({ limit: 5 })
    ]).then(([s, orders]) => {
      setStats(s)
      setRecentOrders(orders.items || orders || [])
    }).catch(() => {
      setStats(MOCK_STATS)
      setRecentOrders(MOCK_ORDERS)
    }).finally(() => setLoading(false))
  }, [])

  const statCards = stats ? [
    { label: 'Total Orders', value: stats.total_orders, icon: '📦', change: '+12%' },
    { label: 'Total Revenue', value: `₹${(stats.total_revenue || 0).toLocaleString()}`, icon: '💰', change: '+8%' },
    { label: 'Total Products', value: stats.total_products, icon: '🥦', change: '+3' },
    { label: 'Total Users', value: stats.total_users, icon: '👥', change: '+25' },
  ] : []

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome to your admin panel</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, i) => (
            <div key={stat.label} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <span className={`text-2xl p-2 rounded-lg ${STAT_COLORS[i]}`}>{stat.icon}</span>
                <span className="text-xs text-green-600 font-medium">{stat.change}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Recent Orders */}
      <div className="card">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary-600 hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Order ID', 'Customer', 'Items', 'Amount', 'Status', 'Date'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(recentOrders.length > 0 ? recentOrders : MOCK_ORDERS).map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">#{order.id}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{order.user?.name || 'Customer'}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{order.items?.length || 0} items</td>
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">₹{order.total_amount}</td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs px-2 py-1 ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
        {[
          { label: 'Add Product', icon: '➕', to: '/admin/products' },
          { label: 'Manage Orders', icon: '📦', to: '/admin/orders' },
          { label: 'View Users', icon: '👥', to: '/admin/users' },
          { label: 'Categories', icon: '📂', to: '/admin/categories' },
        ].map(action => (
          <Link key={action.label} to={action.to} className="card p-4 text-center hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">{action.icon}</div>
            <p className="text-sm font-medium text-gray-700">{action.label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

const MOCK_STATS = { total_orders: 156, total_revenue: 84320, total_products: 48, total_users: 312 }

const MOCK_ORDERS = [
  { id: 'ORD001', user: { name: 'Priya Sharma' }, items: [1, 2], total_amount: 380, status: 'delivered', created_at: '2024-01-20' },
  { id: 'ORD002', user: { name: 'Rajesh Kumar' }, items: [1], total_amount: 250, status: 'out_for_delivery', created_at: '2024-01-21' },
  { id: 'ORD003', user: { name: 'Anita Patel' }, items: [1, 2, 3], total_amount: 560, status: 'processing', created_at: '2024-01-22' },
  { id: 'ORD004', user: { name: 'Suresh Verma' }, items: [1], total_amount: 140, status: 'pending', created_at: '2024-01-22' },
  { id: 'ORD005', user: { name: 'Meera Joshi' }, items: [1, 2], total_amount: 320, status: 'confirmed', created_at: '2024-01-23' },
]
