import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/client'
import useAuth from '../store/useAuth'
import Navbar from '../components/Navbar'

export default function Register() {
  const [step, setStep] = useState('role')
  const [role, setRole] = useState('')
  const [form, setForm] = useState({ username: '', phone: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuth()
  const navigate = useNavigate()

  const handleRoleSelect = (r) => {
    setRole(r)
    setStep('form')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      return toast.error('Passwords do not match')
    }
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', {
        username: form.username,
        phone: form.phone,
        password: form.password,
        role,
      })
      setAuth(data.access_token, data.user)
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'role') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-md mx-auto px-4 pt-20">
          <h1 className="text-2xl font-bold text-center mb-4">Join ChatAfrica</h1>
          <p className="text-gray-500 text-center mb-8">Choose how you want to participate</p>
          <div className="space-y-4">
            <button onClick={() => handleRoleSelect('chatter')} className="w-full bg-white rounded-xl shadow-md p-6 text-left hover:shadow-lg transition border-2 border-primary-100 hover:border-primary-500">
              <h3 className="text-lg font-semibold">I'm a Chatter</h3>
              <p className="text-sm text-gray-500 mt-1">Chat with foreigners, answer questions, and earn $13 per correct answer</p>
            </button>
            <button onClick={() => handleRoleSelect('foreigner')} className="w-full bg-white rounded-xl shadow-md p-6 text-left hover:shadow-lg transition border-2 border-gray-100 hover:border-primary-500">
              <h3 className="text-lg font-semibold">I'm a Foreigner</h3>
              <p className="text-sm text-gray-500 mt-1">I want to learn and practice languages with local speakers</p>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto px-4 pt-20">
        <h1 className="text-2xl font-bold text-center mb-8">Create Your Account</h1>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Choose a username" required minLength={3} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="2547XXXXXXXX" required className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" required minLength={6} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat password" required className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
