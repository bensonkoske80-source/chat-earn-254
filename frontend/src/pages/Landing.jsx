import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import StatCounter from '../components/StatCounter'
import Testimonial from '../components/Testimonial'

const testimonials = [
  { name: 'Grace Mwangi', country: 'Kenya', location: 'Nairobi', flag: '\u{1F1F0}\u{1F1EA}', quote: 'I never thought I could earn real money just by chatting. ChatAfrica changed my life — I make enough to pay my rent every month!' },
  { name: 'Chidi Okonkwo', country: 'Nigeria', location: 'Lagos', flag: '\u{1F1F3}\u{1F1EC}', quote: 'The best thing about ChatAfrica is how easy it is. Sign up, answer questions, and withdraw. I earned $40 in my first week!' },
  { name: 'Amina Hassan', country: 'Tanzania', location: 'Dar es Salaam', flag: '\u{1F1F9}\u{1F1FF}', quote: 'Nimependa sana! The payments are always on time and the questions are fun to answer. Ninapendekeza kila mtu ajaribu!' },
  { name: 'Thabo Molefe', country: 'South Africa', location: 'Johannesburg', flag: '\u{1F1FF}\u{1F1E6}', quote: 'I was skeptical at first but the payouts are real. M-Pesa hits my account within hours. Best side hustle in SA right now.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Chat with Foreigners, <br />
              <span className="text-yellow-300">Earn Real Money</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8">
              Answer questions, learn languages, and earn $13 per correct answer.
              Join 10,000+ users across Africa who are already earning.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register" className="bg-yellow-400 text-primary-900 font-bold px-8 py-3 rounded-xl text-center hover:bg-yellow-300 transition">
                Start Earning Now
              </Link>
              <Link to="/login" className="border-2 border-white/30 text-white px-8 py-3 rounded-xl text-center hover:bg-white/10 transition">
                I Already Have an Account
              </Link>
            </div>
            <p className="mt-4 text-sm text-primary-200">No credit card required &bull; Free to join</p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatCounter end={10000} suffix="+" label="Worldwide Users" />
            <StatCounter end={500000} suffix="+" label="Paid Out to Users" />
            <StatCounter end={13} suffix="" label="$ Per Correct Answer" />
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary-600">1</div>
              <h3 className="text-lg font-semibold mb-2">Sign Up</h3>
              <p className="text-gray-600">Create your account with your phone number. It takes less than a minute.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary-600">2</div>
              <h3 className="text-lg font-semibold mb-2">Pay KSH 10</h3>
              <p className="text-gray-600">Pay a small fee via M-Pesa to unlock a chat session with a foreigner.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary-600">3</div>
              <h3 className="text-lg font-semibold mb-2">Answer &amp; Earn $13</h3>
              <p className="text-gray-600">Answer the question correctly and earn $13 directly to your wallet.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">What Our Users Say</h2>
          <p className="text-gray-500 text-center mb-12 max-w-xl mx-auto">
            Real people from across Africa earning real money with ChatAfrica
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <Testimonial key={i} {...t} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary-600 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Earning?</h2>
          <p className="text-primary-100 mb-8">Join 10,000+ Africans already earning real money with ChatAfrica</p>
          <Link to="/register" className="bg-yellow-400 text-primary-900 font-bold px-10 py-3 rounded-xl text-lg hover:bg-yellow-300 transition inline-block">
            Create Your Free Account
          </Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm">
        <div className="max-w-6xl mx-auto px-4">
          <p className="font-semibold text-white mb-2">ChatAfrica</p>
          <p>Chat, Learn &amp; Earn &mdash; Connecting Africans with the world</p>
        </div>
      </footer>
    </div>
  )
}
