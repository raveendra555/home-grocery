import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { productService } from '../services/productService'
import ProductCard from '../components/ProductCard'

const CATEGORIES = [
  { name: 'Vegetables', slug: 'vegetables', emoji: '🥦', desc: 'Fresh from our farm' },
  { name: 'Fruits', slug: 'fruits', emoji: '🍎', desc: 'Naturally ripened' },
  { name: 'Desi Grains', slug: 'grains', emoji: '🌾', desc: 'Ancient varieties' },
  { name: 'Organic Pulses', slug: 'pulses', emoji: '🫘', desc: 'Protein rich' },
  { name: 'Homemade', slug: 'homemade', emoji: '🏺', desc: 'Artisanal products' },
  { name: 'Cold Pressed Oils', slug: 'oils', emoji: '🫙', desc: 'Pure & natural' },
]

const BENEFITS = [
  { icon: '🌱', title: 'Chemical Free', desc: 'No pesticides, no fertilizers. Just natural farming.' },
  { icon: '🚜', title: 'Farm to Home', desc: 'Direct delivery from our farmland to your table.' },
  { icon: '💚', title: 'Healthier Life', desc: 'Nutrient-rich food grown with love.' },
  { icon: '🌍', title: 'Sustainable', desc: 'Eco-friendly farming that respects nature.' },
]

const TESTIMONIALS = [
  { name: 'Priya Sharma', location: 'Delhi', text: 'The vegetables are incredibly fresh and you can taste the difference! My family has never been healthier.', rating: 5 },
  { name: 'Rajesh Kumar', location: 'Mumbai', text: 'MittiFresh has changed how we eat. Real desi flavors that I thought were lost!', rating: 5 },
  { name: 'Anita Patel', location: 'Bangalore', text: 'Finally found a trustworthy source for organic grains. The packaging is also very eco-friendly.', rating: 5 },
]

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productService.getFeaturedProducts()
      .then(data => setFeaturedProducts(data.items || data || []))
      .catch(() => setFeaturedProducts(MOCK_PRODUCTS))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-800 via-primary-700 to-earth-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 bg-white/20 text-white text-sm px-4 py-1.5 rounded-full mb-6 font-medium">
                <span>🌿</span> 100% Natural & Chemical Free
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Farm Fresh
                <span className="text-primary-300"> Desi</span> Products
                <br />Direct to Your
                <span className="text-earth-300"> Home</span>
              </h1>
              <p className="text-xl text-primary-100 mb-8 leading-relaxed">
                Experience the pure taste of naturally grown vegetables, fruits, and grains — straight from our farmland to your kitchen.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products" className="bg-white text-primary-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-primary-50 transition-colors text-lg shadow-lg">
                  Shop Now
                </Link>
                <a href="#farm-story" className="bg-transparent border-2 border-white text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-white/10 transition-colors text-lg">
                  Our Farm Story
                </a>
              </div>
              <div className="flex items-center gap-8 mt-10">
                <div>
                  <div className="text-3xl font-bold">500+</div>
                  <div className="text-primary-200 text-sm">Happy Customers</div>
                </div>
                <div className="w-px h-10 bg-primary-500" />
                <div>
                  <div className="text-3xl font-bold">50+</div>
                  <div className="text-primary-200 text-sm">Fresh Products</div>
                </div>
                <div className="w-px h-10 bg-primary-500" />
                <div>
                  <div className="text-3xl font-bold">100%</div>
                  <div className="text-primary-200 text-sm">Chemical Free</div>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="bg-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <div className="grid grid-cols-2 gap-4">
                    {['🥦 Broccoli', '🍅 Tomatoes', '🌾 Wheat', '🍎 Apples', '🧅 Onions', '🫘 Dal'].map((item, i) => (
                      <div key={i} className="bg-white/20 rounded-2xl p-4 text-center hover:bg-white/30 transition-colors cursor-default">
                        <div className="text-3xl mb-1">{item.split(' ')[0]}</div>
                        <div className="text-sm font-medium">{item.split(' ')[1]}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 bg-earth-500 text-white rounded-2xl p-3 shadow-lg">
                  <div className="text-xs font-medium">Free Delivery</div>
                  <div className="text-xs">on orders above ₹500</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-primary-50 border-b border-primary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap justify-center gap-6 text-sm text-primary-700 font-medium">
            {['🚚 Free delivery on orders above ₹500', '🌿 100% Natural & Organic', '🔄 Easy Returns', '⭐ 4.8/5 Customer Rating', '🛡️ Secure Payments'].map((badge, i) => (
              <span key={i} className="flex items-center gap-1">{badge}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Shop by Category</h2>
          <p className="text-gray-500">Explore our range of naturally grown products</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="group card p-5 text-center hover:border-primary-300 hover:shadow-md transition-all"
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">{cat.emoji}</div>
              <div className="font-semibold text-gray-800 text-sm mb-0.5">{cat.name}</div>
              <div className="text-xs text-gray-400">{cat.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
              <p className="text-gray-500">Hand-picked fresh from our farm</p>
            </div>
            <Link to="/products" className="text-primary-600 font-medium hover:underline flex items-center gap-1">
              View All <span>&rarr;</span>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {(featuredProducts.length > 0 ? featuredProducts : MOCK_PRODUCTS).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Farm Story */}
      <section id="farm-story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Our Story</span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-5">
              Rooted in the Soil,<br />Growing with Love
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our journey began on a small piece of agricultural land where we decided to go back to the roots — traditional, natural farming methods passed down through generations.
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              We grow everything using ancient desi seeds, natural compost, and sustainable water management. No chemicals, no GMOs — just pure, honest farming.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: 'Acres of Farmland', value: '10+' },
                { label: 'Years of Experience', value: '15+' },
                { label: 'Natural Varieties', value: '50+' },
                { label: 'Families Served', value: '500+' },
              ].map(stat => (
                <div key={stat.label} className="bg-primary-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary-700">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>
            <Link to="/products" className="btn-primary inline-block">
              Explore Our Products
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['🌾', '🚜', '🌿', '👨‍🌾'].map((emoji, i) => (
              <div key={i} className={`bg-primary-${(i % 2 === 0) ? '100' : '200'} rounded-3xl flex items-center justify-center ${i === 0 ? 'aspect-square' : 'aspect-square'}`} style={{ minHeight: '160px' }}>
                <span className="text-7xl">{emoji}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-primary-700 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">Why Choose MittiFresh?</h2>
            <p className="text-primary-200">We believe food should be as nature intended</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map(benefit => (
              <div key={benefit.title} className="bg-white/10 rounded-2xl p-6 text-center hover:bg-white/20 transition-colors">
                <div className="text-4xl mb-4">{benefit.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{benefit.title}</h3>
                <p className="text-primary-200 text-sm">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">What Our Customers Say</h2>
          <p className="text-gray-500">Real stories from real families</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card p-6">
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <span key={i} className="text-yellow-400">★</span>
                ))}
              </div>
              <p className="text-gray-600 leading-relaxed mb-5 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-gray-800">{t.name}</div>
                  <div className="text-sm text-gray-400">{t.location}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-earth-600 text-white py-14">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Start Your Journey to Healthy Living</h2>
          <p className="text-earth-100 mb-8 text-lg">
            Join hundreds of families who have made the switch to natural, chemical-free food.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/products" className="bg-white text-earth-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-earth-50 transition-colors">
              Shop Now
            </Link>
            <Link to="/register" className="border-2 border-white text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-white/10 transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

// Mock data for demo when API is unavailable
const MOCK_PRODUCTS = [
  { id: 1, name: 'Fresh Organic Tomatoes', price: 60, original_price: 80, weight: '1 kg', category: { name: 'Vegetables' }, in_stock: true, is_organic: true, rating_avg: 4.5, review_count: 23 },
  { id: 2, name: 'Desi Spinach (Palak)', price: 30, weight: '500g', category: { name: 'Vegetables' }, in_stock: true, is_organic: true, rating_avg: 4.8, review_count: 15 },
  { id: 3, name: 'Natural Red Apples', price: 120, original_price: 150, weight: '1 kg', category: { name: 'Fruits' }, in_stock: true, is_organic: false, rating_avg: 4.3, review_count: 8 },
  { id: 4, name: 'Ancient Wheat (Gehun)', price: 80, weight: '2 kg', category: { name: 'Grains' }, in_stock: true, is_organic: true, rating_avg: 5, review_count: 31 },
  { id: 5, name: 'Organic Toor Dal', price: 140, weight: '1 kg', category: { name: 'Pulses' }, in_stock: true, is_organic: true, rating_avg: 4.7, review_count: 19 },
  { id: 6, name: 'Fresh Carrots (Gajar)', price: 45, weight: '1 kg', category: { name: 'Vegetables' }, in_stock: false, is_organic: true, rating_avg: 4.1, review_count: 7 },
  { id: 7, name: 'Cold Pressed Mustard Oil', price: 250, weight: '1 L', category: { name: 'Oils' }, in_stock: true, is_organic: true, rating_avg: 4.9, review_count: 42 },
  { id: 8, name: 'Homemade Mango Pickle', price: 180, weight: '400g', category: { name: 'Homemade' }, in_stock: true, is_organic: true, rating_avg: 4.6, review_count: 28 },
  { id: 9, name: 'Desi Pomegranate', price: 160, weight: '1 kg', category: { name: 'Fruits' }, in_stock: true, is_organic: false, rating_avg: 4.4, review_count: 12 },
  { id: 10, name: 'Organic Moong Dal', price: 120, weight: '1 kg', category: { name: 'Pulses' }, in_stock: true, is_organic: true, rating_avg: 4.8, review_count: 35 },
]
