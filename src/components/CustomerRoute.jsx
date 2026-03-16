import { Navigate } from 'react-router-dom'
import { isAuthenticated, getUser } from '../utils/auth'

export default function CustomerRoute({ children }) {
  if (!isAuthenticated()) return <Navigate to="/customer-login" replace />
  const user = getUser()
  if (user?.role !== 'customer') return <Navigate to="/customer-login" replace />
  return children
}
