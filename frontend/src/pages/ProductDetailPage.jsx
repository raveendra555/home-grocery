import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { productService } from '../services/productService'
import { useCart } from '../store/CartContext'
import { useAuth } from '../store/AuthContext'
import StarRating from '../components/StarRating'
import { toast } from 'react-toastify'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { addToCart, setIsCartOpen } = useCart()
  const { isAuthenticated } = useAuth()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedWeight, setSelectedWeight] = useState(null)
  const [activeTab, setActiveTab] = useState('description')
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      productService.getProduct(id),
      productService.getProductReviews(id)
    ]).then(([prod, revs]) => {
      setProduct(prod)
      setReviews(revs.items || revs || [])
      if (prod.weight_options?.length) setSelectedWeight(prod.weight_options[0].weight)
    }).catch(() => {
      setProduct(MOCK_PRODUCT)
      setReviews(MOCK_REVIEWS)
    }).finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    if (!product) return
    addToCart(product, quantity, selectedWeight)
    toast.success(`${product.name} added to cart!`)
    setIsCartOpen(true)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    setSubmittingReview(true)
    try {
      const newReview = await productService.addReview(id, reviewForm)
      setReviews(prev => [newReview, ...prev])
      setReviewForm({ rating: 5, title: '', body: '' })
      toast.success('Review submitted!')
    } catch {
      toast.error('Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-gray-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3" />
            <div className="h-8 bg-gray-200 rounded" />
            <div className="h-6 bg-gray-200 rounded w-1/2" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) return <div className="text-center py-20 text-gray-500">Product not found</div>

  const currentPrice = selectedWeight
    ? (product.weight_options?.find(w => w.weight === selectedWeight)?.price || product.price)
    : product.price

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-primary-600">Products</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-800">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden mb-4">
            <img
              src={product.image_url || 'https://placehold.co/600x600/f0fdf4/16a34a?text=🌿'}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://placehold.co/600x600/f0fdf4/16a34a?text=🌿' }}
            />
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            {product.category && (
              <Link to={`/products?category=${product.category.slug}`} className="badge bg-primary-50 text-primary-700">
                {product.category.name}
              </Link>
            )}
            {product.is_organic && <span className="badge bg-green-50 text-green-700">Organic</span>}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

          {product.rating_avg > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <StarRating rating={product.rating_avg} size="md" />
              <span className="text-gray-600 text-sm">
                {product.rating_avg?.toFixed(1)} ({product.review_count} reviews)
              </span>
            </div>
          )}

          <div className="mb-5">
            <span className="text-4xl font-bold text-gray-900">₹{currentPrice}</span>
            {product.original_price && (
              <>
                <span className="text-xl text-gray-400 line-through ml-3">₹{product.original_price}</span>
                <span className="ml-3 badge bg-red-50 text-red-600 text-sm">
                  {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.short_description || product.description}</p>

          {/* Weight options */}
          {product.weight_options?.length > 0 && (
            <div className="mb-5">
              <p className="font-medium text-gray-700 mb-2">Select Weight:</p>
              <div className="flex flex-wrap gap-2">
                {product.weight_options.map(opt => (
                  <button
                    key={opt.weight}
                    onClick={() => setSelectedWeight(opt.weight)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                      selectedWeight === opt.weight
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {opt.weight} - ₹{opt.price}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <span className="font-medium text-gray-700">Quantity:</span>
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-2 hover:bg-gray-50 font-medium">-</button>
              <span className="px-4 py-2 font-medium">{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-2 hover:bg-gray-50 font-medium">+</button>
            </div>
          </div>

          <div className="flex gap-3 mb-6">
            <button
              onClick={handleAddToCart}
              disabled={!product.in_stock}
              className="flex-1 btn-primary text-base py-3 disabled:opacity-50"
            >
              {product.in_stock ? '+ Add to Cart' : 'Out of Stock'}
            </button>
            <Link to="/checkout" className="flex-1 btn-secondary text-base py-3 text-center">
              Buy Now
            </Link>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 py-4 border-t border-gray-100">
            {[
              { icon: '🚚', label: 'Free delivery', sub: 'Above ₹500' },
              { icon: '🌿', label: 'Farm fresh', sub: 'Delivered daily' },
              { icon: '🔄', label: 'Easy return', sub: 'If not fresh' },
            ].map(item => (
              <div key={item.label} className="text-center">
                <div className="text-xl mb-1">{item.icon}</div>
                <div className="text-xs font-medium text-gray-700">{item.label}</div>
                <div className="text-xs text-gray-400">{item.sub}</div>
              </div>
            ))}
          </div>

          {/* Farm info */}
          {product.farm_name && (
            <div className="mt-4 p-4 bg-primary-50 rounded-xl">
              <p className="text-sm font-medium text-primary-800">Grown at: {product.farm_name}</p>
              {product.farm_location && <p className="text-xs text-primary-600">{product.farm_location}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b flex">
          {['description', 'nutrition', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'reviews' ? `Reviews (${reviews.length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'description' && (
            <div className="prose max-w-none text-gray-600">
              <p>{product.description || 'No description available.'}</p>
              {product.farming_method && (
                <div className="mt-4 p-4 bg-green-50 rounded-xl">
                  <h3 className="font-semibold text-green-800 mb-1">Farming Method</h3>
                  <p className="text-green-700 text-sm">{product.farming_method}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'nutrition' && (
            <div>
              {product.nutrition_info ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {Object.entries(product.nutrition_info).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 rounded-xl p-4 text-center">
                      <div className="text-lg font-bold text-gray-900">{value}</div>
                      <div className="text-xs text-gray-500 capitalize">{key}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Nutrition information not available.</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              {/* Add review form */}
              {isAuthenticated && (
                <div className="mb-8 p-5 bg-gray-50 rounded-xl">
                  <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Rating</label>
                      <StarRating
                        rating={reviewForm.rating}
                        size="lg"
                        interactive
                        onRate={(r) => setReviewForm(f => ({ ...f, rating: r }))}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Review title"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm(f => ({ ...f, title: e.target.value }))}
                      className="input-field text-sm"
                      required
                    />
                    <textarea
                      placeholder="Share your experience..."
                      value={reviewForm.body}
                      onChange={(e) => setReviewForm(f => ({ ...f, body: e.target.value }))}
                      className="input-field text-sm h-24 resize-none"
                      required
                    />
                    <button type="submit" disabled={submittingReview} className="btn-primary text-sm">
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}

              {reviews.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review, i) => (
                    <div key={review.id || i} className="border-b pb-4 last:border-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-sm font-bold">
                            {review.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="font-medium text-sm text-gray-800">{review.user?.name || 'Customer'}</div>
                            <div className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <h4 className="font-medium text-gray-800 text-sm mb-1">{review.title}</h4>
                      <p className="text-gray-600 text-sm">{review.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const MOCK_PRODUCT = {
  id: 1,
  name: 'Fresh Organic Tomatoes',
  price: 60,
  original_price: 80,
  weight: '1 kg',
  category: { name: 'Vegetables', slug: 'vegetables' },
  in_stock: true,
  is_organic: true,
  rating_avg: 4.5,
  review_count: 23,
  description: 'Our tomatoes are grown using traditional desi farming methods without any chemical pesticides or fertilizers. They are rich in lycopene, vitamins, and minerals. Freshly harvested and delivered within 24 hours.',
  short_description: 'Farm-fresh, naturally grown tomatoes packed with nutrition.',
  farm_name: 'MittiFresh Farm',
  farm_location: 'Rajasthan, India',
  farming_method: 'Natural farming with organic compost and traditional water management. No pesticides or chemical fertilizers used.',
  weight_options: [
    { weight: '500g', price: 35 },
    { weight: '1 kg', price: 60 },
    { weight: '2 kg', price: 110 },
  ],
  nutrition_info: {
    calories: '18 kcal',
    protein: '0.9g',
    carbs: '3.9g',
    fiber: '1.2g',
  }
}

const MOCK_REVIEWS = [
  { id: 1, rating: 5, title: 'Absolutely fresh!', body: 'The tomatoes arrived fresh and were much tastier than market ones. Will order again.', user: { name: 'Priya Sharma' }, created_at: '2024-01-15' },
  { id: 2, rating: 4, title: 'Good quality', body: 'Nice organic tomatoes. The taste is authentic and earthy.', user: { name: 'Raj Kumar' }, created_at: '2024-01-10' },
]
