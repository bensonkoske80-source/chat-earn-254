import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/client'
import Navbar from '../../components/Navbar'

export default function AdminForeigners() {
  const [foreigners, setForeigners] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', country: '', question: '', correct_answer: '', attempts_allowed: 3, payout_amount_usd: 13, chat_cost_kes: 10 })

  const fetch = async () => {
    try {
      const { data } = await api.get('/foreigners')
      setForeigners(data)
    } catch {
      toast.error('Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/foreigners', form)
      toast.success('Foreigner created!')
      setShowForm(false)
      setForm({ name: '', country: '', question: '', correct_answer: '', attempts_allowed: 3, payout_amount_usd: 13, chat_cost_kes: 10 })
      fetch()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this foreigner?')) return
    try {
      await api.delete(`/admin/foreigners/${id}`)
      toast.success('Deleted')
      fetch()
    } catch {
      toast.error('Error')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Manage Foreigners</h1>
          <button onClick={() => setShowForm(!showForm)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
            {showForm ? 'Cancel' : '+ Add Foreigner'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-md p-6 mb-6 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Name" required className="border rounded-lg px-3 py-2" />
              <input value={form.country} onChange={(e) => setForm({...form, country: e.target.value})} placeholder="Country" required className="border rounded-lg px-3 py-2" />
            </div>
            <textarea value={form.question} onChange={(e) => setForm({...form, question: e.target.value})} placeholder="Question" required className="w-full border rounded-lg px-3 py-2" rows={2} />
            <input value={form.correct_answer} onChange={(e) => setForm({...form, correct_answer: e.target.value})} placeholder="Correct answer" required className="w-full border rounded-lg px-3 py-2" />
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs text-gray-500">Attempts</label><input type="number" value={form.attempts_allowed} onChange={(e) => setForm({...form, attempts_allowed: +e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div><label className="text-xs text-gray-500">Payout $</label><input type="number" step="0.01" value={form.payout_amount_usd} onChange={(e) => setForm({...form, payout_amount_usd: +e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div><label className="text-xs text-gray-500">Cost KES</label><input type="number" step="0.01" value={form.chat_cost_kes} onChange={(e) => setForm({...form, chat_cost_kes: +e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
            </div>
            <button type="submit" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">Create</button>
          </form>
        )}

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {foreigners.map((f) => (
              <div key={f.id} className="bg-white rounded-xl shadow-md p-4 text-center">
                {f.photo_url ? <img src={f.photo_url} alt="" className="w-20 h-20 rounded-full mx-auto mb-2 object-cover" /> : <div className="w-20 h-20 rounded-full bg-gray-200 mx-auto mb-2" />}
                <p className="font-semibold">{f.name}</p>
                <p className="text-sm text-gray-500">{f.country}</p>
                <button onClick={() => handleDelete(f.id)} className="text-red-500 text-xs mt-2 hover:underline">Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
