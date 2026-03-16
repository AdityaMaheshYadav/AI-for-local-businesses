import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fakeLogin } from '../utils/auth'

export default function CustomerRegister() {
  const [form, setForm]   = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const navigate          = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    const ok = fakeLogin(form.email, form.password, 'customer')
    if (ok) navigate('/customer')
    else setError('Please fill all fields. Password must be 4+ characters.')
  }

  const field = (key, label, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} required value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        placeholder={placeholder}
        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="font-bold text-xl text-gray-900">NexusAI</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900">Create Customer Account</h1>
          <p className="text-gray-500 text-sm mt-1">Discover businesses & deals near you</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {field('name',     'Full Name',    'text',     'Jane Smith')}
          {field('email',    'Email',        'email',    'jane@email.com')}
          {field('phone',    'Phone Number', 'tel',      '+1 234 567 8900')}
          {field('password', 'Password',     'password', '4+ characters')}
          {error && <p className="text-red-500 text-xs bg-red-50 rounded-lg py-2 px-3 text-center">{error}</p>}
          <button type="submit"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl transition-colors">
            Create Account
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/customer-login" className="text-orange-500 font-medium hover:underline">Login</Link>
        </p>
      </div>
    </div>
  )
}
