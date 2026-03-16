import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { BUSINESS_DATA } from '../data/businessData'
import { getUser, logout } from '../utils/auth'

const CATEGORY_IMAGES = {
  Restaurants:        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=240&fit=crop',
  Hotels:             'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=240&fit=crop',
  'Beauty Spa':       'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=240&fit=crop',
  'Home Decor':       'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=240&fit=crop',
  'Wedding Planning': 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=240&fit=crop',
  Education:          'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=240&fit=crop',
  'Rent & Hire':      'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&h=240&fit=crop',
  Hospitals:          'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&h=240&fit=crop',
  Contractors:        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=240&fit=crop',
  'Pet Shops':        'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=240&fit=crop',
  Dentists:           'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=600&h=240&fit=crop',
  Electricians:       'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=240&fit=crop',
  Plumbers:           'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&h=240&fit=crop',
  'Packers & Movers': 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=600&h=240&fit=crop',
  'Event Planners':   'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=240&fit=crop',
  Gyms:               'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&h=240&fit=crop',
  Photographers:      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&h=240&fit=crop',
  'Cleaning Services':'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=240&fit=crop',
}

const PRICE_LABEL = { '$': 'Budget', '$$': 'Moderate', '$$$': 'Premium' }

export default function CategoryPage() {
  const { category }              = useParams()
  const navigate                  = useNavigate()
  const user                      = getUser()
  const [sortBy, setSortBy]       = useState('rating')
  const [filterOpen, setFilterOpen] = useState(false)

  const decoded    = decodeURIComponent(category)
  const businesses = BUSINESS_DATA[decoded] || []

  const sorted = [...businesses]
    .filter(b => filterOpen === false ? true : b.open === filterOpen)
    .sort((a, b) => {
      if (sortBy === 'rating')   return b.rating - a.rating
      if (sortBy === 'reviews')  return b.reviews - a.reviews
      if (sortBy === 'distance') return parseFloat(a.dist) - parseFloat(b.dist)
      return 0
    })

  const handleLogout = () => { logout(); navigate('/login') }

  const imgSrc = CATEGORY_IMAGES[decoded] || 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&h=240&fit=crop'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14 gap-4">
          <button onClick={() => navigate('/customer')}
            className="flex items-center gap-1.5 shrink-0 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="font-extrabold text-lg text-orange-500">NexusAI</span>
          </button>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <button onClick={() => navigate('/customer')} className="hover:text-orange-500 transition-colors">Home</button>
            <span>/</span>
            <span className="text-gray-900 font-semibold">{decoded}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm text-gray-600 hidden sm:block capitalize">Hi, {user?.name}</span>
            <button onClick={handleLogout}
              className="text-xs border border-gray-300 hover:border-orange-400 hover:text-orange-500 px-3 py-1.5 rounded-lg transition-colors">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <button onClick={() => navigate('/customer')}
            className="flex items-center gap-1 text-sm text-orange-500 hover:text-orange-600 mb-3 font-medium">
            ← Back
          </button>
          <h1 className="text-2xl font-extrabold text-gray-900">{decoded} Near You</h1>
          <p className="text-gray-400 text-sm mt-1">{sorted.length} results found · Based on your location</p>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <span className="text-sm font-semibold text-gray-600">Sort by:</span>
          {[['rating','Top Rated'], ['distance','Nearest'], ['reviews','Most Reviewed']].map(([val, label]) => (
            <button key={val} onClick={() => setSortBy(val)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors
                ${sortBy === val
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-orange-400 hover:text-orange-500'}`}>
              {label}
            </button>
          ))}
          <div className="ml-auto flex gap-2">
            <button onClick={() => setFilterOpen(false)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors
                ${filterOpen === false ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}>
              All
            </button>
            <button onClick={() => setFilterOpen(true)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors
                ${filterOpen === true ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}>
              Open Now
            </button>
          </div>
        </div>

        {/* Results */}
        {sorted.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-semibold text-gray-600">No results found</p>
            <p className="text-sm mt-1">Try removing filters or check back later</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sorted.map(biz => (
              <div key={biz.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer overflow-hidden">
                {/* Image */}
                <div className="w-full h-36 overflow-hidden">
                  <img
                    src={biz.img}
                    alt={biz.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-bold text-gray-900 text-base leading-tight">{biz.name}</h3>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0
                      ${biz.open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {biz.open ? 'Open' : 'Closed'}
                    </span>
                  </div>

                  <p className="text-gray-400 text-xs mb-2">{biz.desc}</p>

                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <span className="text-yellow-400">★</span>
                      <span className="font-semibold text-gray-700">{biz.rating}</span>
                      <span>({biz.reviews} reviews)</span>
                    </span>
                    <span>📍 {biz.dist}</span>
                    <span className="ml-auto font-semibold text-gray-600">{biz.price} · {PRICE_LABEL[biz.price]}</span>
                  </div>

                  {biz.tag && (
                    <span className="inline-block text-xs bg-orange-50 text-orange-600 font-semibold px-2 py-0.5 rounded-full border border-orange-200 mb-3">
                      🎁 {biz.tag}
                    </span>
                  )}

                  <button className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-2 rounded-xl transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
