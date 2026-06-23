export default function ChatSlot({ chat, onStart }) {
  const statusStyles = {
    pending: 'border-gray-300 bg-gray-50',
    paid: 'border-yellow-400 bg-yellow-50',
    active: 'border-green-400 bg-green-50',
    completed: 'border-blue-400 bg-blue-50',
    failed: 'border-red-300 bg-red-50',
    locked: 'border-gray-200 bg-gray-100 opacity-60',
  }

  const statusLabels = {
    pending: 'Pending Payment',
    paid: 'Paid - Start Chatting!',
    active: 'In Progress',
    completed: 'Completed',
    failed: 'Failed',
    locked: 'Locked',
  }

  return (
    <div className={`rounded-xl border-2 p-4 ${statusStyles[chat?.status] || statusStyles.locked}`}>
      {chat ? (
        <div className="flex items-center gap-3">
          {chat.foreigner_photo ? (
            <img src={chat.foreigner_photo} alt="" className="w-12 h-12 rounded-full object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gray-300" />
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">{chat.foreigner_name || 'Chat'}</p>
            <p className="text-xs text-gray-500">{chat.foreigner_country || ''}</p>
            <p className={`text-xs mt-1 font-medium ${chat.status === 'completed' ? 'text-blue-600' : chat.status === 'failed' ? 'text-red-600' : chat.status === 'paid' || chat.status === 'active' ? 'text-green-600' : 'text-gray-400'}`}>
              {statusLabels[chat.status] || statusLabels.locked}
            </p>
          </div>
          {chat.status === 'paid' || chat.status === 'active' ? (
            <button onClick={() => onStart(chat.id)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700">
              Open
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-lg">+</div>
          <div className="flex-1">
            <p className="text-gray-400 text-sm font-medium">Available Slot</p>
            <p className="text-xs text-gray-400">Start a new chat</p>
          </div>
        </div>
      )}
    </div>
  )
}
