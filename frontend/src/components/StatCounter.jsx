import CountUp from 'react-countup'
import { useInView } from 'react-intersection-observer'

export default function StatCounter({ end, suffix = '', label }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })

  return (
    <div ref={ref} className="text-center p-6">
      <div className="text-4xl md:text-5xl font-bold text-primary-600 mb-2">
        {inView ? (
          <CountUp end={end} duration={2.5} suffix={suffix} enableScrollSpy />
        ) : (
          '0' + suffix
        )}
      </div>
      <div className="text-gray-600 font-medium">{label}</div>
    </div>
  )
}
