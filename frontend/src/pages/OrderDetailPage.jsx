import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { orderService } from '../services/orderService'

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'out_for_delivery', 'delivered']

const STATUS_INFO = {
  pending: { label: 'Order Placed', icon: '📋', color: 'text-yellow-600' },
  confirmed: { label: 'Confirmed', icon: '✅', color: 'text-blue-600' },
  processing: { label: 'Being Prepared', icon: '🌱', color: 'text-indigo-600' },
  out_for_delivery: { label: 'Out for Delivery', icon: '🚚', color: 'text-orange-600' },
  delivered: { label: 'Delivered', icon: '🎉', color: 'text-green-600' },
  cancelled: { label: 'Cancelled', icon: '❌', color: 'text-red-600' },
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getOrder(id)
      .then(data => setOrder(data))
      .catch(() => setOrder(MOCK_ORDER))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6" />
        <div className="card p-6 space-y-4">
          <div className="h-4 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
        </div>
      </div>
    )
  }

  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>

  const currentStepIndex = STATUS_STEPS.indexOf(order.status)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/orders" className="text-primary-600 hover:underline text-sm">&larr; My Orders</Link>
        <span className="text-gray-300">/</span>
        <span className="text-gray-700 text-sm">Order #{order.id}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-5">
          {/* Tracking */}
          {order.status !== 'cancelled' && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Order Tracking</h2>
              <div className="relative">
                {STATUS_STEPS.map((status, i) => {
                  const info = STATUS_INFO[status]
                  const done = i <= currentStepIndex
                  const active = i === currentStepIndex
                  return (
                    <div key={status} className="flex items-start gap-4 mb-6 last:mb-0">
                      <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${done ? 'bg-primary-100' : 'bg-gray-100'} ${active ? 'ring-2 ring-primary-500' : ''}`}>
                          {info.icon}
                        </div>
                        {i < STATUS_STEPS.length - 1 && (
                          <div className={`w-0.5 h-8 mt-1 ${done && i < currentStepIndex ? 'bg-primary-400' : 'bg-gray-200'}`} />
                        )}
                      </div>
                      <div className="pt-1.5">
                        <p className={`font-medium text-sm ${done ? 'text-gray-900' : 'text-gray-400'}`}>{info.label}</p>
                        {active && <p className="text-xs text-primary-600 mt-0.5">Current status</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-4">
              {(order.items || []).map((item, i) => (
                <div key={i} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0">
                  <img
                    src={item.product?.image_url || 'https://placehold.co/64x64/f0fdf4/16a34a?text=🌿'}
                    alt={item.product?.name}
                    className="w-16 h-16 rounded-xl object-cover"
                    onError={(e) => { e.target.src = 'https://placehold.co/64x64/f0fdf4/16a34a?text=🌿' }}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.product?.name}</p>
                    {item.selected_weight && <p className="text-sm text-gray-500">{item.selected_weight}</p>}
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.subtotal || order.total_amount}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span>{order.delivery_charge === 0 ? 'FREE' : `₹${order.delivery_charge || 0}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t">
                <span>Total</span>
                <span>₹{order.total_amount}</span>
              </div>
            </div>
          </div>

          {order.delivery_address && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Delivery Address</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p className="font-medium text-gray-800">{order.delivery_address.name}</p>
                <p>{order.delivery_address.phone}</p>
                <p>{order.delivery_address.address_line1}</p>
                {order.delivery_address.address_line2 && <p>{order.delivery_address.address_line2}</p>}
                <p>{order.delivery_address.city}, {order.delivery_address.state} - {order.delivery_address.pincode}</p>
              </div>
            </div>
          )}

          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Payment</h3>
            <p className="text-sm text-gray-600">
              {order.payment_method === 'cod' ? '💵 Cash on Delivery' : order.payment_method}
            </p>
            <p className="text-sm mt-1">
              <span className={`badge ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {order.payment_status === 'paid' ? 'Paid' : 'Pending'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const MOCK_ORDER = {
  id: 'ORD001',
  status: 'out_for_delivery',
  created_at: '2024-01-20T10:30:00',
  payment_method: 'cod',
  payment_status: 'pending',
  subtotal: 510,
  delivery_charge: 0,
  total_amount: 510,
  delivery_address: {
    name: 'Priya Sharma',
    phone: '+91 98765 43210',
    address_line1: 'House No. 42, Green Park',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110016',
  },
  items: [
    { product: { name: 'Cold Pressed Mustard Oil' }, quantity: 1, price: 250, selected_weight: '1 L' },
    { product: { name: 'Organic Toor Dal' }, quantity: 1, price: 140, selected_weight: '1 kg' },
    { product: { name: 'Fresh Organic Tomatoes' }, quantity: 2, price: 60, selected_weight: '1 kg' },
  ],
}
