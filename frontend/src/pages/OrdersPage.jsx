import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../services/orderService'

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getOrders()
      .then(data => setOrders(data.items || data || []))
      .catch(() => setOrders(MOCK_ORDERS))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-4">📦</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-semibold text-gray-900">Order #{order.id}</p>
                  <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge px-3 py-1 text-sm font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                  <Link to={`/orders/${order.id}`} className="text-primary-600 text-sm font-medium hover:underline">
                    View Details
                  </Link>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                {(order.items || []).slice(0, 2).map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <img
                      src={item.product?.image_url || 'https://placehold.co/40x40/f0fdf4/16a34a?text=🌿'}
                      alt={item.product?.name}
                      className="w-10 h-10 rounded-lg object-cover"
                      onError={(e) => { e.target.src = 'https://placehold.co/40x40/f0fdf4/16a34a?text=🌿' }}
                    />
                    <span className="text-gray-700">{item.product?.name} × {item.quantity}</span>
                  </div>
                ))}
                {order.items?.length > 2 && (
                  <p className="text-sm text-gray-400">+{order.items.length - 2} more items</p>
                )}
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>💳</span>
                  <span>{order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method}</span>
                </div>
                <span className="font-bold text-gray-900">₹{order.total_amount}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const MOCK_ORDERS = [
  {
    id: 'ORD001',
    status: 'delivered',
    created_at: '2024-01-15T10:30:00',
    payment_method: 'cod',
    total_amount: 380,
    items: [
      { product: { name: 'Fresh Organic Tomatoes' }, quantity: 2 },
      { product: { name: 'Ancient Wheat' }, quantity: 1 },
    ]
  },
  {
    id: 'ORD002',
    status: 'out_for_delivery',
    created_at: '2024-01-20T14:00:00',
    payment_method: 'cod',
    total_amount: 560,
    items: [
      { product: { name: 'Cold Pressed Mustard Oil' }, quantity: 1 },
      { product: { name: 'Organic Toor Dal' }, quantity: 2 },
    ]
  },
]
