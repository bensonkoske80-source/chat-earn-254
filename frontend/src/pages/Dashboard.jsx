import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/client'
import Navbar from '../components/Navbar'
import BalanceCard from '../components/BalanceCard'
import ChatSlot from '../components/ChatSlot'

export default function Dashboard() {
  const [chats, setChats] = useState([])
  const [foreigners, setForeigners] = useState([])
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForeigners, setShowForeigners] = useState(false)
  const navigate = useNavigate()

  const fetchData = async () => {
    try {
      const [chatRes, walletRes, foreignerRes] = await Promise.all([
        api.get('/chats'),
        api.get('/wallet'),
        api.get('/foreigners'),
      ])
      setChats(chatRes.data)
      setWallet(walletRes.data)
      setForeigners(foreignerRes.data)
    } catch (err) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const slotCount = 10

  const handleOpenChat = (chatId) => {
    navigate(`/chat/${chatId}`)
  }

  const handleStartNewChat = async (foreignerId) => {
    try {
      const { data } = await api.post(`/chats/start?foreigner_id=${foreignerId}`)
      toast.success(data.message || 'STK Push sent! Check your phone.')
      setShowForeigners(false)
      setTimeout(fetchData, 5000)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to start chat')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 pt-20 text-center text-gray-500">Loading...</div>
      </div>
    )
  }

  const filledSlots = [...chats]
  while (filledSlots.length < slotCount) {
    filledSlots.push(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

        {wallet && (
          <div className="mb-8">
            <BalanceCard {...wallet} />
          </div>
        )}

        <div className="flex gap-3 mb-6">
          <button onClick={() => setShowForeigners(!showForeigners)} className="bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700">
            {showForeigners ? 'Cancel' : 'Start New Chat'}
          </button>
          <button onClick={() => navigate('/withdraw')} className={`px-6 py-2.5 rounded-lg font-medium ${wallet?.balance_usd >= 40 ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`} disabled={wallet?.balance_usd < 40}>
            Withdraw
          </button>
        </div>

        {showForeigners && (
          <div className="mb-6 bg-white rounded-xl shadow-md p-4">
            <h3 className="font-semibold mb-3">Choose a foreigner to chat with:</h3>
            {foreigners.length === 0 ? (
              <p className="text-gray-400 text-sm">No foreigners available right now.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {foreigners.map((f) => (
                  <button key={f.id} onClick={() => handleStartNewChat(f.id)} className="border rounded-xl p-3 text-left hover:border-primary-500 hover:bg-primary-50 transition">
                    {f.photo_url ? <img src={f.photo_url} alt="" className="w-12 h-12 rounded-full mx-auto mb-2 object-cover" /> : <div className="w-12 h-12 rounded-full bg-gray-200 mx-auto mb-2" />}
                    <p className="font-medium text-sm text-center">{f.name}</p>
                    <p className="text-xs text-gray-500 text-center">{f.country}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <h2 className="font-semibold text-gray-700 mb-3">Your Chats ({chats.length}/{slotCount})</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {filledSlots.map((chat, i) => (
            <ChatSlot key={chat?.id || i} chat={chat} onStart={handleOpenChat} />
          ))}
        </div>
      </div>
    </div>
  )
}
