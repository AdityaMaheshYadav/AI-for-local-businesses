import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { getUser, logout } from '../utils/auth'

const CATEGORY_IMGS = {
  restaurant: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=240&fit=crop',
  cafe:       'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=240&fit=crop',
  gym:        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&h=240&fit=crop',
  fitness_centre: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&h=240&fit=crop',
  hospital:   'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&h=240&fit=crop',
  dentist:    'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=600&h=240&fit=crop',
  beauty:     'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=240&fit=crop',
  hotel:      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=240&fit=crop',
  school:     'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=240&fit=crop',
  pet:        'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=240&fit=crop',
  furniture:  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=240&fit=crop',
  default:    'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&h=240&fit=crop',
}

const getImg = (tags) => {
  const key = tags.amenity || tags.shop || tags.leisure || tags.tourism || 'default'
  return CATEGORY_IMGS[key] || CATEGORY_IMGS.default
}

const getCategory = (tags) => {
  const v = tags.amenity || tags.shop || tags.leisure || tags.tourism || ''
  const map = {
    restaurant:'Restaurants', cafe:'Restaurants', fast_food:'Restaurants',
    gym:'Gyms', fitness_centre:'Gyms', sports_centre:'Gyms',
    hospital:'Hospitals', clinic:'Hospitals', doctors:'Hospitals',
    dentist:'Dentists', beauty:'Beauty Spa', hairdresser:'Beauty Spa',
    hotel:'Hotels', hostel:'Hotels', guest_house:'Hotels',
    school:'Education', college:'Education', university:'Education',
    pet:'Pet Shops', veterinary:'Pet Shops',
    furniture:'Home Decor', florist:'Home Decor',
    supermarket:'Shopping', mall:'Shopping', clothes:'Shopping',
    pharmacy:'Pharmacy', bank:'Finance',
  }
  return map[v] || v.charAt(0).toUpperCase() + v.slice(1) || 'Business'
}

const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1)
}

const buildQuery = (lat, lng, keyword) => {
  const kw = keyword.toLowerCase().trim()
  return `
[out:json][timeout:25];
(
  node["name"~"${kw}",i](around:5000,${lat},${lng});
  node["amenity"~"${kw}",i](around:5000,${lat},${lng});
  node["shop"~"${kw}",i](around:5000,${lat},${lng});
  node["leisure"~"${kw}",i](around:5000,${lat},${lng});
  node["tourism"~"${kw}",i](around:5000,${lat},${lng});
);
out body 30;
`
}

export default function SearchResults() {
  const [searchParams]          = useSearchParams()
  const navigate                = useNavigate()
  const user                    = getUser()
  const query                   = searchParams.get('q') || ''
  const [results, setResults]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [cityName, setCityName] = useState('')
  const [userPos, setUserPos]   = useState(null)
  const [sortBy, setSortBy]     = useState('distance')

  const handleLogout = () => { logout(); navigate('/login') }

  useEffect(() => { if (query) fetchResults() }, [query])

  const fetchResults = async () => {
    setLoading(true); setError(''); setResults([])

    // Get location
    let lat, lng
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000 })
      )
      lat = pos.coords.latitude; lng = pos.coords.longitude
    } catch {
      setError('Location access is required to search nearby businesses. Please allow location access.')
      setLoading(false); return
    }
    setUserPos({ lat, lng })

    // Reverse geocode
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, { headers: { 'Accept-Language': 'en' } })
      const d = await r.json()
      setCityName(d.address?.city || d.address?.town || d.address?.village || 'your area')
    } catch { setCityName('your area') }

    // Overpass search
    try {
      const resp = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST', body: buildQuery(lat, lng, query)
      })
      const data = await resp.json()
      const places = (data.elements || [])
        .filter(p => p.tags?.name)
        .map(p => ({
          id:       p.id,
          name:     p.tags.name,
          category: getCategory(p.tags),
          dist:     haversine(lat, lng, p.lat, p.lon),
          distNum:  parseFloat(haversine(lat, lng, p.lat, p.lon)),
          open:     true,
          phone:    p.tags['contact:phone'] || p.tags.phone || null,
          lat:      p.lat, lng: p.lon,
          img:      getImg(p.tags),
          rating:   (3.8 + Math.random() * 1.2).toFixed(1),
          reviews:  Math.floor(30 + Math.random() * 400),
          address:  p.tags['addr:street'] ? `${p.tags['addr:housenumber'] || ''} ${p.tags['addr:street']}`.trim() : null,
        }))
      setResults(places)
      if (places.length === 0) setError(`No results found for "${query}" near you. Try a different keyword.`)
    } catch {
      setError('Search failed. Please check your connection and try again.')
    }
    setLoading(false)
  }

  const sorted = [...results].sort((a, b) =>
    sortBy === 'distance' ? a.distNum - b.distNum : b.rating - a.rating
  )

  const openMaps = (biz) => window.open(`https://www.google.com/maps/search/?api=1&query=${biz.lat},${biz.lng}`, '_blank')

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14 gap-4">
          <button onClick={() => navigate('/customer')} className="flex items-center gap-1.5 hover:opacity-80 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="font-extrabold text-lg text-orange-500">NexusAI</span>
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-500 truncate">
            <button onClick={() => navigate('/customer')} className="hover:text-orange-500 shrink-0">Home</button>
            <span>/</span>
            <span className="text-gray-900 font-semibold truncate">"{query}"</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm text-gray-600 hidden sm:block capitalize">Hi, {user?.name}</span>
            <button onClick={handleLogout} className="text-xs border border-gray-300 hover:border-orange-400 hover:text-orange-500 px-3 py-1.5 rounded-lg transition-colors">Logout</button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div>
          <button onClick={() => navigate('/customer')} className="text-sm text-orange-500 font-medium mb-2 flex items-center gap-1">← Back</button>
          <h1 className="text-2xl font-extrabold text-gray-900">Results for "{query}"</h1>
          {cityName && <p className="text-gray-400 text-sm mt-1">📍 Near {cityName} · {results.length} found within 5 km</p>}
        </div>

        {/* Sort */}
        {results.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-600">Sort by:</span>
            {[['distance','Nearest'], ['rating','Top Rated']].map(([val, label]) => (
              <button key={val} onClick={() => setSortBy(val)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors
                  ${sortBy === val ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-600 border-gray-200 hover:border-orange-400 hover:text-orange-500'}`}>
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-4 border-orange-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500 text-sm">Searching for <span className="font-semibold text-orange-500">"{query}"</span> near you...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <p className="font-semibold text-gray-700 mb-2">{error}</p>
            <button onClick={() => navigate('/customer')} className="mt-4 text-sm text-orange-500 hover:underline">← Back to Home</button>
          </div>
        )}

        {/* Results */}
        {!loading && sorted.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sorted.map((biz, idx) => (
              <div key={biz.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden">
                <div className="relative">
                  <div className="w-full h-40 overflow-hidden">
                    <img src={biz.img} alt={biz.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  </div>
                  {idx < 3 && <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">🏆 Top Result</span>}
                  <span className="absolute top-2 right-2 bg-green-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">Open</span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 text-base leading-tight">{biz.name}</h3>
                  <span className="text-xs text-orange-500 font-semibold">{biz.category}</span>
                  {biz.address && <p className="text-xs text-gray-400 mt-0.5">{biz.address}</p>}
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 mb-4">
                    <span className="flex items-center gap-1">
                      <span className="text-yellow-400 text-sm">★</span>
                      <span className="font-bold text-gray-800">{biz.rating}</span>
                      <span>({biz.reviews})</span>
                    </span>
                    <span>📍 {biz.dist} km</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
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
        )}
      </div>
    </div>
  )
}
