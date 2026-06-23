import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/client'
import Navbar from '../../components/Navbar'

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = async () => {
    try {
      const { data } = await api.get('/admin/withdrawals')
      setWithdrawals(data)
    } catch {
      toast.error('Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const handleApprove = async (txnId) => {
    if (!confirm('Approve this withdrawal? Money will be sent to user M-Pesa.')) return
    try {
      await api.post(`/admin/withdrawals/${txnId}/approve`)
      toast.success('Withdrawal approved and paid!')
      fetch()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Approval failed')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Pending Withdrawals</h1>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : withdrawals.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-400 text-lg">No pending withdrawals</p>
            <p className="text-gray-400 text-sm mt-1">All caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawals.map((w) => (
              <div key={w.id} className="bg-white rounded-xl shadow-md p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{w.username}</p>
                  <p className="text-sm text-gray-500">{w.phone}</p>
                  <p className="text-xs text-gray-400">{new Date(w.created_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">KES {w.amount_kes?.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">${w.amount_usd?.toFixed(2)}</p>
                  <button onClick={() => handleApprove(w.id)} className="mt-2 bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-700">
                    Approve & Pay
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
