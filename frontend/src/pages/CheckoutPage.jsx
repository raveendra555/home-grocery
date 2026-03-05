import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../store/CartContext'
import { orderService } from '../services/orderService'
import { toast } from 'react-toastify'

const STEPS = ['Delivery', 'Payment', 'Confirmation']

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState(null)
  const [newAddress, setNewAddress] = useState({
    name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', pincode: ''
  })
  const [addingAddress, setAddingAddress] = useState(false)

  const deliveryCharge = cartTotal >= 500 ? 0 : 50
  const total = cartTotal + deliveryCharge

  useEffect(() => {
    orderService.getAddresses()
      .then(data => setAddresses(data.items || data || []))
      .catch(() => setAddresses([]))
  }, [])

  const handleAddAddress = async (e) => {
    e.preventDefault()
    try {
      const addr = await orderService.addAddress(newAddress)
      setAddresses(prev => [...prev, addr])
      setSelectedAddress(addr.id)
      setAddingAddress(false)
      setNewAddress({ name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', pincode: '' })
    } catch {
      toast.error('Failed to add address')
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress && addresses.length > 0) {
      toast.error('Please select a delivery address')
      return
    }
    setLoading(true)
    try {
      const orderData = {
        address_id: selectedAddress,
        payment_method: paymentMethod,
        items: cartItems.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.price,
          selected_weight: item.selectedWeight,
        })),
        delivery_charge: deliveryCharge,
        total_amount: total,
      }
      const newOrder = await orderService.createOrder(orderData)
      setOrder(newOrder)
      clearCart()
      setStep(2)
    } catch {
      toast.error('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0 && step !== 2) {
    navigate('/cart')
    return null
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Progress */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-primary-700' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                i < step ? 'bg-primary-600 text-white' : i === step ? 'border-2 border-primary-600 text-primary-700' : 'border-2 border-gray-200 text-gray-400'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="font-medium text-sm hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-primary-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          {/* Step 0: Address */}
          {step === 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-5">Delivery Address</h2>
              {addresses.length > 0 && (
                <div className="space-y-3 mb-4">
                  {addresses.map(addr => (
                    <label key={addr.id} className={`flex gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                      selectedAddress === addr.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-300'
                    }`}>
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddress === addr.id}
                        onChange={() => setSelectedAddress(addr.id)}
                        className="mt-1 text-primary-600"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-gray-800">{addr.name}</p>
                        <p className="text-gray-600">{addr.phone}</p>
                        <p className="text-gray-600">{addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}</p>
                        <p className="text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <button
                onClick={() => setAddingAddress(!addingAddress)}
                className="text-primary-600 text-sm font-medium hover:underline mb-4"
              >
                + Add New Address
              </button>

              {addingAddress && (
                <form onSubmit={handleAddAddress} className="space-y-3 border rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="Full Name" required className="input-field text-sm" value={newAddress.name} onChange={e => setNewAddress(a => ({ ...a, name: e.target.value }))} />
                    <input type="tel" placeholder="Phone Number" required className="input-field text-sm" value={newAddress.phone} onChange={e => setNewAddress(a => ({ ...a, phone: e.target.value }))} />
                  </div>
                  <input type="text" placeholder="Address Line 1" required className="input-field text-sm" value={newAddress.address_line1} onChange={e => setNewAddress(a => ({ ...a, address_line1: e.target.value }))} />
                  <input type="text" placeholder="Address Line 2 (optional)" className="input-field text-sm" value={newAddress.address_line2} onChange={e => setNewAddress(a => ({ ...a, address_line2: e.target.value }))} />
                  <div className="grid grid-cols-3 gap-3">
                    <input type="text" placeholder="City" required className="input-field text-sm" value={newAddress.city} onChange={e => setNewAddress(a => ({ ...a, city: e.target.value }))} />
                    <input type="text" placeholder="State" required className="input-field text-sm" value={newAddress.state} onChange={e => setNewAddress(a => ({ ...a, state: e.target.value }))} />
                    <input type="text" placeholder="Pincode" required pattern="[0-9]{6}" className="input-field text-sm" value={newAddress.pincode} onChange={e => setNewAddress(a => ({ ...a, pincode: e.target.value }))} />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary text-sm py-2">Save Address</button>
                    <button type="button" onClick={() => setAddingAddress(false)} className="btn-secondary text-sm py-2">Cancel</button>
                  </div>
                </form>
              )}

              <button
                onClick={() => {
                  if (!selectedAddress && addresses.length > 0) {
                    toast.error('Please select an address')
                    return
                  }
                  if (addresses.length === 0 && !addingAddress) {
                    toast.error('Please add a delivery address')
                    return
                  }
                  setStep(1)
                }}
                className="btn-primary mt-4 w-full"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-5">Payment Method</h2>
              <div className="space-y-3">
                <label className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer ${paymentMethod === 'cod' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                  <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                  <div className="text-2xl">💵</div>
                  <div>
                    <p className="font-semibold">Cash on Delivery</p>
                    <p className="text-sm text-gray-500">Pay when your order arrives</p>
                  </div>
                </label>

                <label className="flex items-center gap-4 p-4 border rounded-xl cursor-not-allowed opacity-50">
                  <input type="radio" name="payment" value="upi" disabled />
                  <div className="text-2xl">📱</div>
                  <div>
                    <p className="font-semibold">UPI / Razorpay</p>
                    <p className="text-sm text-gray-500">Coming soon</p>
                  </div>
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(0)} className="btn-secondary flex-1">Back</button>
                <button onClick={handlePlaceOrder} disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Confirmation */}
          {step === 2 && (
            <div className="card p-8 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
              <p className="text-gray-500 mb-2">
                Order #{order?.id || 'ORD001'} has been placed.
              </p>
              <p className="text-gray-500 mb-6">
                You will receive a confirmation shortly. Our farm team will prepare your fresh order.
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => navigate('/orders')} className="btn-primary">Track My Order</button>
                <button onClick={() => navigate('/products')} className="btn-secondary">Continue Shopping</button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        {step !== 2 && (
          <div className="card p-5 h-fit sticky top-24">
            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {cartItems.map(item => (
                <div key={item.key} className="flex justify-between text-sm">
                  <span className="text-gray-600 flex-1 pr-2">{item.product.name} × {item.quantity}</span>
                  <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-green-600' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
