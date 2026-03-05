import { Link } from 'react-router-dom'
import { useCart } from '../store/CartContext'

export default function CartPage() {
  const { cartItems, cartTotal, removeFromCart, updateQuantity, clearCart } = useCart()

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="text-8xl mb-6">🛒</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-3">Your cart is empty</h1>
        <p className="text-gray-500 mb-8">Looks like you haven't added any products yet.</p>
        <Link to="/products" className="btn-primary">Start Shopping</Link>
      </div>
    )
  }

  const deliveryCharge = cartTotal >= 500 ? 0 : 50
  const total = cartTotal + deliveryCharge

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart ({cartItems.length} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map(item => (
            <div key={item.key} className="card p-4 flex gap-4">
              <Link to={`/products/${item.product.id}`}>
                <img
                  src={item.product.image_url || 'https://placehold.co/100x100/f0fdf4/16a34a?text=🌿'}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-xl"
                  onError={(e) => { e.target.src = 'https://placehold.co/100x100/f0fdf4/16a34a?text=🌿' }}
                />
              </Link>
              <div className="flex-1">
                <Link to={`/products/${item.product.id}`}>
                  <h3 className="font-semibold text-gray-800 hover:text-primary-600">{item.product.name}</h3>
                </Link>
                {item.selectedWeight && <p className="text-sm text-gray-500">{item.selectedWeight}</p>}
                <p className="text-primary-700 font-medium mt-1">₹{item.price} each</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="px-3 py-1.5 hover:bg-gray-50 font-medium"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 font-medium text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="px-3 py-1.5 hover:bg-gray-50 font-medium"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                    <button
                      onClick={() => removeFromCart(item.key)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center pt-2">
            <Link to="/products" className="text-primary-600 hover:underline text-sm">
              &larr; Continue Shopping
            </Link>
            <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-700">
              Clear Cart
            </button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-28">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-green-600 font-medium' : ''}>
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                </span>
              </div>
              {deliveryCharge > 0 && (
                <p className="text-xs text-primary-600">
                  Add ₹{(500 - cartTotal).toFixed(0)} more for free delivery!
                </p>
              )}
              <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full text-center block mt-4">
              Proceed to Checkout
            </Link>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
              <span>🔒</span> Secure checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
