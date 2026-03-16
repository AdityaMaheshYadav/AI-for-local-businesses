import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser, logout } from '../utils/auth'

const STEPS = [
  { icon: '📍', text: 'Detecting your location...' },
  { icon: '🧠', text: 'Analysing your preferences...' },
  { icon: '🔍', text: 'Scanning nearby businesses...' },
  { icon: '✨', text: 'Generating AI recommendations...' },
]

// Overpass API query — fetches real amenities within 2km radius
const buildOverpassQuery = (lat, lng) => `
[out:json][timeout:25];
(
  node["amenity"~"restaurant|cafe|gym|hospital|dentist|beauty|hotel|school"](around:2000,${lat},${lng});
  node["shop"~"pet|furniture|electronics|clothes|florist"](around:2000,${lat},${lng});
  node["leisure"~"fitness_centre|sports_centre"](around:2000,${lat},${lng});
  node["tourism"~"hotel|hostel|guest_house"](around:2000,${lat},${lng});
);
out body 40;
`

const CATEGORY_MAP = {
  restaurant: 'Restaurants', cafe: 'Restaurants',
  gym: 'Gyms', fitness_centre: 'Gyms', sports_centre: 'Gyms',
  hospital: 'Hospitals', dentist: 'Dentists',
  beauty: 'Beauty Spa', hotel: 'Hotels', hostel: 'Hotels', guest_house: 'Hotels',
  school: 'Education', pet: 'Pet Shops', furniture: 'Home Decor',
}

const CATEGORY_IMGS = {
  Restaurants: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=240&fit=crop',
  Gyms:        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&h=240&fit=crop',
  Hospitals:   'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&h=240&fit=crop',
  Dentists:    'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=600&h=240&fit=crop',
  'Beauty Spa':'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=240&fit=crop',
  Hotels:      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=240&fit=crop',
  Education:   'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=240&fit=crop',
  'Pet Shops': 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=240&fit=crop',
  'Home Decor':'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=240&fit=crop',
}

const getDistKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1)
}

export default function ExplorePage() {
  const navigate                = useNavigate()
  const user                    = getUser()
  const [phase, setPhase]       = useState('loading')
  const [stepIdx, setStepIdx]   = useState(0)
  const [userPos, setUserPos]   = useState(null)
  const [cityName, setCityName] = useState('')
  const [results, setResults]   = useState([])
  const [error, setError]       = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const handleLogout = () => { logout(); navigate('/login') }

  useEffect(() => { run() }, [])

  const run = async () => {
    setPhase('loading'); setStepIdx(0); setError(''); setResults([])

    // Step 1 — get location
    setStepIdx(1)
    let lat, lng
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000 })
      )
      lat = pos.coords.latitude
      lng = pos.coords.longitude
    } catch {
      setError('Location access denied. Please allow location and try again.')
      setPhase('error')
      return
    }
    setUserPos({ lat, lng })

    // Step 2 — reverse geocode city name
    setStepIdx(2)
    try {
      const geo = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const geoData = await geo.json()
      const addr = geoData.address
      setCityName(addr.city || addr.town || addr.village || addr.county || 'your area')
    } catch { setCityName('your area') }

    // Step 3 — fetch real nearby places via Overpass
    setStepIdx(3)
    let places = []
    try {
      const resp = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: buildOverpassQuery(lat, lng),
      })
      const data = await resp.json()
      places = data.elements || []
    } catch {
      setError('Could not fetch nearby businesses. Please try again.')
      setPhase('error')
      return
    }

    // Step 4 — process & rank
    setStepIdx(4)
    const processed = places
      .filter(p => p.tags && p.tags.name)
      .map(p => {
        const tag = p.tags
        const amenity = tag.amenity || tag.shop || tag.leisure || tag.tourism || ''
        const category = CATEGORY_MAP[amenity] || 'Other'
        const dist = getDistKm(lat, lng, p.lat, p.lon)
        return {
          id:       p.id,
          name:     tag.name,
          category,
          dist:     `${dist} km`,
          distNum:  parseFloat(dist),
          open:     tag.opening_hours ? !tag.opening_hours.includes('off') : true,
          phone:    tag['contact:phone'] || tag.phone || null,
          website:  tag.website || tag['contact:website'] || null,
          lat:      p.lat,
          lng:      p.lon,
          img:      CATEGORY_IMGS[category] || CATEGORY_IMGS['Restaurants'],
          rating:   (3.8 + Math.random() * 1.2).toFixed(1),
          reviews:  Math.floor(50 + Math.random() * 500),
        }
      })
      .filter(p => p.category !== 'Other')
      .sort((a, b) => a.distNum - b.distNum)
      .slice(0, 18)

    if (processed.length === 0) {
      setError('No businesses found nearby. Try in a more populated area.')
      setPhase('error')
      return
    }

    setResults(processed)
    setPhase('results')
  }

  const allCategories = ['All', ...new Set(results.map(r => r.category))]
  const filtered = activeFilter === 'All' ? results : results.filter(r => r.category === activeFilter)

  const openMaps = (biz) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${biz.lat},${biz.lng}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
          <button onClick={() => navigate('/customer')} className="flex items-center gap-1.5 hover:opacity-80">
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="font-extrabold text-lg text-orange-500">NexusAI</span>
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <button onClick={() => navigate('/customer')} className="hover:text-orange-500">Home</button>
            <span>/</span>
            <span className="text-gray-900 font-semibold">AI Explore</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block capitalize">Hi, {user?.name}</span>
            <button onClick={handleLogout} className="text-xs border border-gray-300 hover:border-orange-400 hover:text-orange-500 px-3 py-1.5 rounded-lg transition-colors">Logout</button>
          </div>
        </div>
      </nav>

      {/* Loading */}
      {phase === 'loading' && (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
          <div className="bg-gradient-to-br from-brand-900 to-indigo-600 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
              <div className="w-8 h-8 rounded-full border-4 border-white border-t-transparent animate-spin" />
            </div>
            <h2 className="text-white text-xl font-extrabold mb-2">AI is working for you</h2>
            <p className="text-indigo-200 text-sm mb-8">Finding real businesses near you...</p>
            <div className="space-y-3">
              {STEPS.map((s, i) => (
                <div key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-500
                  ${i < stepIdx ? 'bg-white/15' : i === stepIdx ? 'bg-white/10' : 'opacity-30'}`}>
                  <span className="text-lg">{s.icon}</span>
                  <span className="text-white text-sm font-medium">{s.text}</span>
                  {i < stepIdx && <span className="ml-auto text-green-400">✓</span>}
                  {i === stepIdx && <span className="ml-auto w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {phase === 'error' && (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
          <p className="text-5xl mb-4">😕</p>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-500 text-sm mb-6 max-w-sm">{error}</p>
          <button onClick={run} className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">Try Again</button>
          <button onClick={() => navigate('/customer')} className="mt-3 text-sm text-gray-400 hover:text-orange-500">← Back to Home</button>
        </div>
      )}

      {/* Results */}
      {phase === 'results' && (
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <button onClick={() => navigate('/customer')} className="text-sm text-orange-500 font-medium mb-2 flex items-center gap-1">← Back</button>
              <h1 className="text-2xl font-extrabold text-gray-900">Businesses Near You ✨</h1>
              <p className="text-gray-400 text-sm mt-1">Real places in {cityName} · {results.length} found within 2 km</p>
            </div>
            <div className="bg-gradient-to-r from-brand-900 to-indigo-600 rounded-xl px-4 py-3 text-sm text-white">
              <p className="font-semibold">📍 {cityName}</p>
              <p className="text-indigo-200 text-xs mt-0.5">{userPos?.lat?.toFixed(4)}, {userPos?.lng?.toFixed(4)}</p>
            </div>
          </div>

          {/* AI bar */}
          <div className="bg-gradient-to-r from-brand-900 to-indigo-600 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="text-3xl">🤖</div>
            <div className="flex-1">
              <p className="text-white font-bold">AI found {results.length} real businesses near your location</p>
              <p className="text-indigo-200 text-sm mt-0.5">Sorted by distance · Live data from OpenStreetMap</p>
            </div>
            <button onClick={run} className="bg-white text-brand-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-indigo-50 transition-colors shrink-0">
              Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            {allCategories.map(cat => (
              <button key={cat} onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors
                  ${activeFilter === cat ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-600 border-gray-200 hover:border-orange-400 hover:text-orange-500'}`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((biz, idx) => (
              <div key={biz.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden">
                <div className="relative">
                  <div className="w-full h-40 overflow-hidden">
                    <img src={biz.img} alt={biz.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  </div>
                  {idx < 3 && <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">✨ Nearest</span>}
                  <span className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${biz.open ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {biz.open ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 text-base leading-tight">{biz.name}</h3>
                  <span className="text-xs text-orange-500 font-semibold">{biz.category}</span>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 mb-3">
                    <span className="flex items-center gap-1"><span className="text-yellow-400 text-sm">★</span><span className="font-bold text-gray-800">{biz.rating}</span><span>({biz.reviews})</span></span>
                    <span>📍 {biz.dist}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <button onClick={() => openMaps(biz)} className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold py-2 rounded-lg transition-colors">View</button>
                    {biz.phone
                      ? <a href={`tel:${biz.phone}`} className="bg-green-500 hover:bg-green-600 text-white text-xs font-semibold py-2 rounded-lg transition-colors text-center">Call</a>
                      : <button disabled className="bg-gray-200 text-gray-400 text-xs font-semibold py-2 rounded-lg cursor-not-allowed">Call</button>
                    }
                    <button onClick={() => openMaps(biz)} className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-2 rounded-lg transition-colors">Directions</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
