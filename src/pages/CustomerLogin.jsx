import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fakeLogin } from '../utils/auth'

export default function CustomerLogin() {
  const [form, setForm]   = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const navigate          = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    const ok = fakeLogin(form.email, form.password, 'customer')
    if (ok) navigate('/customer')
    else setError('Invalid credentials. Password must be at least 4 characters.')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="font-bold text-xl text-gray-900">NexusAI</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900">Customer Login</h1>
          <p className="text-gray-500 text-sm mt-1">Find local businesses & services near you</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@email.com"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" required value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          {error && (
            <p className="text-red-500 text-xs text-center bg-red-50 rounded-lg py-2 px-3">{error}</p>
          )}
          <button type="submit"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl transition-colors">
            Login
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          New customer?{' '}
          <Link to="/customer-register" className="text-orange-500 font-medium hover:underline">Register free</Link>
        </p>
        <p className="text-center text-sm text-gray-400 mt-2">
          Are you a business?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Business Login</Link>
        </p>
      </div>
    </div>
  )
}
