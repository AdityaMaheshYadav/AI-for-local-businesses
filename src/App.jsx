import { Routes, Route } from 'react-router-dom'
import Home             from './pages/Home'
import Login            from './pages/Login'
import Register         from './pages/Register'
import Dashboard        from './pages/Dashboard'
import CustomerLogin    from './pages/CustomerLogin'
import CustomerRegister from './pages/CustomerRegister'
import CustomerHome     from './pages/CustomerHome'
import CategoryPage     from './pages/CategoryPage'
import ExplorePage      from './pages/ExplorePage'
import SearchResults    from './pages/SearchResults'
import ProtectedRoute   from './components/ProtectedRoute'
import CustomerRoute    from './components/CustomerRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/"                            element={<Home />} />
      <Route path="/login"                       element={<Login />} />
      <Route path="/customer-login"              element={<Login />} />
      <Route path="/register"                    element={<Register />} />
      <Route path="/customer-register"           element={<CustomerRegister />} />
      <Route path="/dashboard"                   element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/customer"                    element={<CustomerRoute><CustomerHome /></CustomerRoute>} />
      <Route path="/customer/category/:category" element={<CustomerRoute><CategoryPage /></CustomerRoute>} />
      <Route path="/customer/explore"            element={<CustomerRoute><ExplorePage /></CustomerRoute>} />
      <Route path="/customer/search"             element={<CustomerRoute><SearchResults /></CustomerRoute>} />
    </Routes>
  )
}
