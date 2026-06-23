import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/client'
import Navbar from '../components/Navbar'
import BalanceCard from '../components/BalanceCard'

export default function Withdraw() {
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [withdrawing, setWithdrawing] = useState(false)
  const [transactions, setTransactions] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const fetch = async () => {
      try {
        const [walletRes, txnRes] = await Promise.all([
          api.get('/wallet'),
          api.get('/wallet/transactions'),
        ])
        setWallet(walletRes.data)
        setTransactions(txnRes.data)
      } catch {
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const handleWithdraw = async () => {
    setWithdrawing(true)
    try {
      await api.post('/wallet/withdraw')
      toast.success('Withdrawal request submitted for admin approval!')
      const wRes = await api.get('/wallet')
      setWallet(wRes.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Withdrawal failed')
    } finally {
      setWithdrawing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 pt-20 text-center text-gray-500">Loading...</div>
      </div>
    )
  }

  const canWithdraw = wallet?.balance_usd >= 40

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-8">
        <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-500 hover:text-primary-600 mb-4">
          &larr; Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold mb-6">Withdraw</h1>

        {wallet && <BalanceCard {...wallet} />}

        <div className="bg-white rounded-xl shadow-md p-6 mt-6">
          <h2 className="font-semibold mb-4">Request Withdrawal</h2>
          <div className={`p-4 rounded-lg mb-4 ${canWithdraw ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
            {canWithdraw ? (
              <p className="text-green-700">Your balance of ${wallet.balance_usd.toFixed(2)} is eligible for withdrawal!</p>
            ) : (
              <p className="text-yellow-700">Minimum withdrawal is $40.00. You need ${(40 - wallet.balance_usd).toFixed(2)} more.</p>
            )}
          </div>
          <button onClick={handleWithdraw} disabled={!canWithdraw || withdrawing} className={`w-full py-3 rounded-lg font-medium ${canWithdraw ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
            {withdrawing ? 'Processing...' : canWithdraw ? 'Withdraw to M-Pesa' : `Need $${(40 - wallet.balance_usd).toFixed(2)} more`}
          </button>
          <p className="text-xs text-gray-400 mt-2 text-center">Funds will be sent to your registered M-Pesa number after admin approval</p>
        </div>

        <div className="mt-8">
          <h2 className="font-semibold mb-3">Transaction History</h2>
          {transactions.length === 0 ? (
            <p className="text-gray-400 text-sm">No transactions yet</p>
          ) : (
            <div className="space-y-2">
              {transactions.filter(t => t.type !== 'payment').map((t) => (
                <div key={t.id} className="bg-white rounded-lg border p-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium">{t.description || t.type}</p>
                    <p className="text-xs text-gray-400">{new Date(t.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${t.type === 'earnings' ? 'text-green-600' : t.type === 'withdrawal' ? 'text-red-600' : 'text-gray-600'}`}>
                      {t.type === 'earnings' ? '+' : '-'}${t.amount_usd?.toFixed(2)}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      t.status === 'completed' ? 'bg-green-100 text-green-700' :
                      t.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
