import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fakeLogin } from '../utils/auth'

export default function Login() {
  const [tab, setTab]     = useState('customer') // 'customer' | 'business'
  const [form, setForm]   = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const navigate          = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    const ok = fakeLogin(form.email, form.password, tab)
    if (ok) {
      navigate(tab === 'business' ? '/dashboard' : '/customer')
    } else {
      setError('Invalid credentials. Password must be at least 4 characters.')
    }
  }

  const switchTab = (t) => { setTab(t); setError(''); setForm({ email: '', password: '' }) }

  const isCustomer = tab === 'customer'

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 transition-colors duration-500
      ${isCustomer
        ? 'bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400'
        : 'bg-gradient-to-br from-brand-900 via-brand-700 to-indigo-500'}`}>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-lg
              ${isCustomer ? 'bg-white' : 'bg-white/20'}`}>
              <span className={`font-extrabold text-base ${isCustomer ? 'text-orange-500' : 'text-white'}`}>N</span>
            </div>
            <span className="font-extrabold text-2xl text-white">NexusAI</span>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* Tab switcher */}
          <div className="grid grid-cols-2">
            <button onClick={() => switchTab('customer')}
              className={`py-4 text-sm font-bold transition-colors relative
                ${isCustomer
                  ? 'text-orange-500 bg-orange-50'
                  : 'text-gray-400 hover:text-gray-600 bg-white'}`}>
              👤 Customer
              {isCustomer && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-orange-500 rounded-t" />}
            </button>
            <button onClick={() => switchTab('business')}
              className={`py-4 text-sm font-bold transition-colors relative
                ${!isCustomer
                  ? 'text-brand-600 bg-brand-50'
                  : 'text-gray-400 hover:text-gray-600 bg-white'}`}>
              🏢 Business
              {!isCustomer && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-brand-600 rounded-t" />}
            </button>
          </div>

          <div className="p-8">
            {/* Heading */}
            <div className="text-center mb-6">
              {isCustomer ? (
                <>
                  <h1 className="text-2xl font-extrabold text-gray-900">Welcome back</h1>
                  <p className="text-gray-400 text-sm mt-1">Find local businesses & deals near you</p>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-extrabold text-gray-900">Business Login</h1>
                  <p className="text-gray-400 text-sm mt-1">Access your AI-powered dashboard</p>
                </>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" required value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="you@email.com"
                  className={`w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-shadow
                    ${isCustomer ? 'focus:ring-orange-400' : 'focus:ring-brand-500'}`} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" required value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className={`w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-shadow
                    ${isCustomer ? 'focus:ring-orange-400' : 'focus:ring-brand-500'}`} />
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-500 cursor-pointer">
                  <input type="checkbox" className="rounded" /> Remember me
                </label>
                <a href="#" className={`font-medium hover:underline ${isCustomer ? 'text-orange-500' : 'text-brand-600'}`}>
                  Forgot password?
                </a>
              </div>

              {error && (
                <p className="text-red-500 text-xs text-center bg-red-50 rounded-lg py-2 px-3">{error}</p>
              )}

              <button type="submit"
                className={`w-full text-white font-semibold py-2.5 rounded-xl transition-colors
                  ${isCustomer
                    ? 'bg-orange-500 hover:bg-orange-600'
                    : 'bg-brand-600 hover:bg-brand-700'}`}>
                {isCustomer ? 'Login as Customer' : 'Login as Business'}
              </button>
            </form>

            {/* Register link */}
            <p className="text-center text-sm text-gray-500 mt-5">
              {isCustomer ? (
                <>Don't have an account?{' '}
                  <Link to="/customer-register" className="text-orange-500 font-medium hover:underline">Register free</Link>
                </>
              ) : (
                <>New to NexusAI?{' '}
                  <Link to="/register" className="text-brand-600 font-medium hover:underline">Create business account</Link>
                </>
              )}
            </p>
          </div>
        </div>

        <p className="text-center text-white/60 text-xs mt-4">
          © 2026 NexusAI · Secure login
        </p>
      </div>
    </div>
  )
}
