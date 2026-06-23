import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/client'
import Navbar from '../components/Navbar'

export default function ChatRoom() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [chat, setChat] = useState(null)
  const [answer, setAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/chats/${id}`)
        setChat(data)
      } catch {
        toast.error('Chat not found')
        navigate('/dashboard')
      }
    }
    fetch()
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!answer.trim()) return
    setSubmitting(true)
    try {
      const { data } = await api.post(`/chats/${id}/answer`, { answer: answer.trim() })
      setResult(data)
      if (data.correct) {
        toast.success(`Correct! You earned $${data.earned.toFixed(2)}!`)
      } else if (data.chat_status === 'failed') {
        toast.error('No attempts left. Chat closed.')
      } else {
        toast.error(data.message)
      }
      setTimeout(async () => {
        const { data: updated } = await api.get(`/chats/${id}`)
        setChat(updated)
        setAnswer('')
        setResult(null)
      }, data.correct || data.chat_status === 'failed' ? 3000 : 1000)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error')
    } finally {
      setSubmitting(false)
    }
  }

  if (!chat) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 pt-20 text-center text-gray-500">Loading...</div>
      </div>
    )
  }

  const isActive = chat.status === 'paid' || chat.status === 'active'
  const isDone = chat.status === 'completed' || chat.status === 'failed'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-8">
        <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-500 hover:text-primary-600 mb-4">
          &larr; Back to Dashboard
        </button>

        <div className="bg-white rounded-xl shadow-md p-6 text-center mb-6">
          {chat.foreigner_photo ? (
            <img src={chat.foreigner_photo} alt="" className="w-24 h-24 rounded-full mx-auto mb-3 object-cover border-4 border-primary-100" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-200 mx-auto mb-3" />
          )}
          <h2 className="text-xl font-bold">{chat.foreigner_name}</h2>
          <p className="text-gray-500">{chat.foreigner_country}</p>

          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${
            chat.status === 'completed' ? 'bg-green-100 text-green-700' :
            chat.status === 'failed' ? 'bg-red-100 text-red-700' :
            chat.status === 'paid' || chat.status === 'active' ? 'bg-blue-100 text-blue-700' :
            'bg-gray-100 text-gray-500'
          }`}>
            {chat.status === 'completed' ? 'Completed' :
             chat.status === 'failed' ? 'Failed' :
             chat.status === 'paid' || chat.status === 'active' ? 'In Progress' :
             chat.status}
          </span>
        </div>

        {chat.question && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <p className="text-sm text-gray-500 mb-2">Question:</p>
            <p className="text-lg font-medium">{chat.question}</p>
            {chat.attempts_left > 0 && (
              <p className="text-sm text-gray-400 mt-2">Attempts left: {chat.attempts_left}</p>
            )}
          </div>
        )}

        {isActive && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Your Answer:</label>
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer..."
              className="w-full border rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-primary-500 outline-none"
              disabled={submitting}
            />
            <button type="submit" disabled={submitting || !answer.trim()} className="w-full bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50">
              {submitting ? 'Checking...' : 'Submit Answer'}
            </button>
          </form>
        )}

        {result && (
          <div className={`mt-4 p-4 rounded-xl ${result.correct ? 'bg-green-50 border border-green-200' : result.chat_status === 'failed' ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
            <p className="text-center font-medium">{result.message}</p>
          </div>
        )}

        {isDone && (
          <div className="text-center mt-4">
            {chat.status === 'completed' && (
              <p className="text-green-600 font-semibold mb-3">You earned ${chat.points_earned?.toFixed(2) || '0.00'} from this chat!</p>
            )}
            <button onClick={() => navigate('/dashboard')} className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
