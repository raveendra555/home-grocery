import { Link } from 'react-router-dom'
import { useCart } from '../store/CartContext'
import { toast } from 'react-toastify'
import StarRating from './StarRating'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()

  const handleAddToCart = (e) => {
    e.preventDefault()
    addToCart(product)
    toast.success(`${product.name} added to cart!`)
  }

  const discountPercent = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null

  return (
    <Link to={`/products/${product.id}`} className="group card hover:shadow-md transition-all duration-200">
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 aspect-square">
        <img
          src={product.image_url || '/images/placeholder-product.jpg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://placehold.co/300x300/f0fdf4/16a34a?text=🌿'
          }}
        />
        {discountPercent && (
          <span className="absolute top-2 left-2 badge bg-red-100 text-red-600 font-semibold">
            -{discountPercent}%
          </span>
        )}
        {!product.in_stock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="badge bg-gray-200 text-gray-600 text-sm px-3 py-1">Out of Stock</span>
          </div>
        )}
        {product.is_organic && (
          <span className="absolute top-2 right-2 badge bg-primary-100 text-primary-700">Organic</span>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="text-xs text-gray-500 mb-1">{product.category?.name}</div>
        <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2 group-hover:text-primary-700 transition-colors">
          {product.name}
        </h3>

        {product.rating_avg > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <StarRating rating={product.rating_avg} size="sm" />
            <span className="text-xs text-gray-500">({product.review_count})</span>
          </div>
        )}

        <div className="text-xs text-gray-500 mb-3">{product.weight || '1 kg'}</div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-gray-900">₹{product.price}</span>
            {product.original_price && (
              <span className="text-sm text-gray-400 line-through ml-2">₹{product.original_price}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={!product.in_stock}
            className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </Link>
  )
}
