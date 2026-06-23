import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../store/useAuth'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-primary-600">
          ChatAfrica
        </Link>
        <div className="flex items-center gap-4">
          {isAuthenticated() ? (
            <>
              <Link to="/dashboard" className="text-sm text-gray-600 hover:text-primary-600">
                Dashboard
              </Link>
              <span className="text-sm text-gray-500">Hi, {user?.username}</span>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-primary-600">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
