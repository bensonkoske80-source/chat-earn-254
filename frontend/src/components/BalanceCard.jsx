export default function BalanceCard({ balance_usd, balance_kes, exchange_rate, min_withdrawal }) {
  return (
    <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl p-6 text-white shadow-lg">
      <p className="text-sm opacity-80 mb-1">Your Balance</p>
      <p className="text-3xl font-bold mb-2">${balance_usd?.toFixed(2) || '0.00'}</p>
      <p className="text-lg opacity-90">KES {balance_kes?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}</p>
      <div className="mt-3 pt-3 border-t border-white/20 text-xs opacity-75">
        Rate: 1 USD = KES {exchange_rate?.toFixed(2) || '0.00'} | Min withdrawal: ${min_withdrawal?.toFixed(2) || '40.00'}
      </div>
    </div>
  )
}
