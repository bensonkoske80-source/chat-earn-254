export default function Testimonial({ name, country, quote, flag, location }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-2xl mb-4">
        {flag}
      </div>
      <p className="text-gray-700 italic mb-4">"{quote}"</p>
      <div>
        <p className="font-semibold text-gray-900">{name}</p>
        <p className="text-sm text-gray-500">{location}, {country}</p>
      </div>
    </div>
  )
}
