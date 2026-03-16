import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser, logout } from '../utils/auth'

const CATEGORIES = [
  { icon: '🍽️', label: 'Restaurants',      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&h=200&fit=crop' },
  { icon: '🏨', label: 'Hotels',            img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200&h=200&fit=crop' },
  { icon: '💆', label: 'Beauty Spa',        img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=200&h=200&fit=crop' },
  { icon: '🛋️', label: 'Home Decor',        img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&h=200&fit=crop' },
  { icon: '💒', label: 'Wedding Planning',  img: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=200&h=200&fit=crop' },
  { icon: '🎓', label: 'Education',         img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=200&h=200&fit=crop' },
  { icon: '🚗', label: 'Rent & Hire',       img: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=200&h=200&fit=crop' },
  { icon: '🏥', label: 'Hospitals',         img: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=200&h=200&fit=crop' },
  { icon: '🔨', label: 'Contractors',       img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200&h=200&fit=crop' },
  { icon: '🐾', label: 'Pet Shops',         img: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=200&fit=crop' },
  { icon: '🦷', label: 'Dentists',          img: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=200&h=200&fit=crop' },
  { icon: '⚡', label: 'Electricians',      img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=200&h=200&fit=crop' },
  { icon: '🔧', label: 'Plumbers',          img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=200&h=200&fit=crop' },
  { icon: '📦', label: 'Packers & Movers',  img: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=200&h=200&fit=crop' },
  { icon: '🎉', label: 'Event Planners',    img: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=200&h=200&fit=crop' },
  { icon: '🏋️', label: 'Gyms',             img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200&h=200&fit=crop' },
  { icon: '📸', label: 'Photographers',     img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&h=200&fit=crop' },
  { icon: '🚿', label: 'Cleaning Services', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=200&h=200&fit=crop' },
]

const BANNERS = [
  { bg: 'from-blue-600 to-blue-400',   emoji: '✈️', title: 'Time to fly at', highlight: 'Lowest Airfares', cta: 'Book Now',    sub: 'Powered by EaseMyTrip' },
  { bg: 'from-purple-600 to-purple-400', emoji: '🏠', title: 'Find your dream', highlight: 'Home & Property', cta: 'Explore Now', sub: 'Top Real Estate Agents' },
  { bg: 'from-green-600 to-green-400',  emoji: '🍕', title: 'Order food from', highlight: 'Top Restaurants', cta: 'Order Now',   sub: 'Fast delivery near you' },
]

const PROMO_CARDS = [
  { bg: 'bg-blue-700',   title: 'B2B',              sub: 'Quick Quotes',      emoji: '🤝' },
  { bg: 'bg-orange-600', title: 'REPAIRS &\nSERVICES', sub: 'Get Nearest Vendor', emoji: '🔧' },
  { bg: 'bg-indigo-700', title: 'REAL ESTATE',      sub: 'Finest Agents',     emoji: '🏢' },
  { bg: 'bg-teal-600',   title: 'DOCTORS',          sub: 'Book Now',          emoji: '👨‍⚕️' },
]

const NEARBY = [
  { name: 'The Grand Café',       category: 'Restaurants', rating: 4.5, reviews: 320, dist: '0.3 km', open: true,  tag: '20% off today',  img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop' },
  { name: 'CityFit Gym',          category: 'Gyms',        rating: 4.7, reviews: 210, dist: '0.5 km', open: true,  tag: 'Free trial',     img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=200&fit=crop' },
  { name: 'Sparkle Beauty Salon', category: 'Beauty Spa',  rating: 4.3, reviews: 180, dist: '0.8 km', open: false, tag: null,             img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=200&fit=crop' },
  { name: 'QuickFix Plumbers',    category: 'Plumbers',    rating: 4.6, reviews: 95,  dist: '1.1 km', open: true,  tag: 'Same-day service',img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=200&fit=crop' },
  { name: 'Metro Dental Clinic',  category: 'Dentists',    rating: 4.8, reviews: 430, dist: '1.4 km', open: true,  tag: null,             img: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=400&h=200&fit=crop' },
  { name: 'HomeStyle Decor',      category: 'Home Decor',  rating: 4.2, reviews: 67,  dist: '1.7 km', open: true,  tag: '15% off',        img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=200&fit=crop' },
]

export default function CustomerHome() {
  const [search, setSearch]       = useState('')
  const [location, setLocation]   = useState('My Location')
  const [bannerIdx, setBannerIdx] = useState(0)
  const navigate                  = useNavigate()
  const user                      = getUser()

  const handleLogout = () => { logout(); navigate('/customer-login') }

  const banner = BANNERS[bannerIdx]

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Top Nav ── */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14 gap-4">
          {/* Logo */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="font-extrabold text-lg text-orange-500">NexusAI</span>
          </div>

          {/* Search bar */}
          <div className="flex flex-1 max-w-2xl items-center border border-gray-300 rounded-lg overflow-hidden shadow-sm">
            <div className="flex items-center gap-1 px-3 border-r border-gray-300 bg-gray-50 h-10 shrink-0">
              <span className="text-orange-500 text-sm">📍</span>
              <input value={location} onChange={e => setLocation(e.target.value)}
                className="w-24 text-sm bg-transparent outline-none text-gray-700" />
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search for businesses, services..."
              className="flex-1 px-3 text-sm outline-none h-10 bg-white" />
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 h-10 flex items-center gap-1 transition-colors shrink-0">
              <span className="text-sm">🔍</span>
            </button>
          </div>

          {/* User */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm text-gray-600 hidden sm:block capitalize">Hi, {user?.name}</span>
            <button onClick={handleLogout}
              className="text-xs border border-gray-300 hover:border-orange-400 hover:text-orange-500 px-3 py-1.5 rounded-lg transition-colors">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">

        {/* ── Hero Banner + Promo Cards ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Main banner */}
          <div className={`lg:col-span-2 bg-gradient-to-br ${banner.bg} rounded-2xl p-8 flex flex-col justify-between min-h-[200px] relative overflow-hidden`}>
            <div className="absolute right-4 top-4 text-6xl opacity-30">{banner.emoji}</div>
            <div>
              <p className="text-white/80 text-sm">{banner.title}</p>
              <p className="text-white text-2xl font-extrabold mt-1">{banner.highlight}</p>
              <p className="text-white/60 text-xs mt-1">{banner.sub}</p>
            </div>
            <button className="mt-4 bg-white text-blue-700 font-bold text-sm px-5 py-2 rounded-lg w-fit hover:bg-blue-50 transition-colors">
              {banner.cta}
            </button>
            {/* Dots */}
            <div className="flex gap-1.5 mt-4">
              {BANNERS.map((_, i) => (
                <button key={i} onClick={() => setBannerIdx(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === bannerIdx ? 'bg-white' : 'bg-white/40'}`} />
              ))}
            </div>
          </div>

          {/* Promo cards */}
          <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PROMO_CARDS.map(c => (
              <div key={c.title}
                className={`${c.bg} rounded-2xl p-4 flex flex-col justify-between min-h-[140px] cursor-pointer hover:opacity-90 transition-opacity`}>
                <span className="text-3xl">{c.emoji}</span>
                <div>
                  <p className="text-white font-extrabold text-sm leading-tight whitespace-pre-line">{c.title}</p>
                  <p className="text-white/70 text-xs mt-1">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Category Grid ── */}
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-4">Browse by Category</h2>
          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-9 gap-3">
            {CATEGORIES.map(cat => (
              <button key={cat.label}
                onClick={() => navigate(`/customer/category/${encodeURIComponent(cat.label)}`)}
                className="flex flex-col items-center gap-2 bg-white rounded-xl p-3 border border-gray-100 hover:border-orange-300 hover:shadow-md transition-all group overflow-hidden">
                <div className="w-12 h-12 rounded-lg overflow-hidden">
                  <img src={cat.img} alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200" />
                </div>
                <span className="text-xs text-gray-600 text-center leading-tight font-medium">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Nearby Businesses ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Businesses Near You</h2>
            <button className="text-sm text-orange-500 font-semibold hover:underline">View all →</button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NEARBY.map(biz => (
              <div key={biz.name}
                onClick={() => navigate(`/customer/category/${encodeURIComponent(biz.category)}`)}
                className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-4 cursor-pointer">
                {/* Image */}
                <div className="w-full h-32 rounded-lg mb-3 overflow-hidden">
                  <img src={biz.img} alt={biz.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{biz.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{biz.category}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${biz.open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {biz.open ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400 text-xs">★</span>
                    <span className="text-xs font-semibold text-gray-700">{biz.rating}</span>
                    <span className="text-xs text-gray-400">({biz.reviews})</span>
                  </div>
                  <span className="text-xs text-gray-400">📍 {biz.dist}</span>
                </div>
                {biz.tag && (
                  <span className="inline-block mt-2 text-xs bg-orange-50 text-orange-600 font-semibold px-2 py-0.5 rounded-full border border-orange-200">
                    🎁 {biz.tag}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── AI Personalised Banner ── */}
        <div className="bg-gradient-to-r from-brand-900 to-brand-600 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-indigo-200 text-sm font-medium">Powered by NexusAI</p>
            <p className="text-white text-xl font-extrabold mt-1">Get AI-personalised recommendations</p>
            <p className="text-indigo-200 text-sm mt-1">Based on your location, preferences and history</p>
          </div>
          <button onClick={() => navigate('/customer/explore')}
            className="bg-white text-brand-700 font-bold px-6 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors shrink-0">
            Explore for Me →
          </button>
        </div>

      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-10 py-6 text-center text-xs text-gray-400">
        © 2026 NexusAI · <a href="#" className="hover:text-orange-500">Privacy</a> · <a href="#" className="hover:text-orange-500">Terms</a> · <a href="#" className="hover:text-orange-500">Contact</a>
      </footer>
    </div>
  )
}
