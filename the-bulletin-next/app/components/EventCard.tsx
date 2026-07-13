'use client'

// Defines what data an event has
interface Event {
  id: number
  title: string
  date: string
  location: string
  details: string
  author: string
}

// Formats "YYYY-MM-DD" into month, day, and full date string
function formatDate(dateStr: string) {
  const d     = new Date(dateStr + 'T00:00:00')
  const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const day   = d.getDate()
  const full  = d.toLocaleDateString('en-US', {
    weekday: 'long',
    month:   'long',
    day:     'numeric',
    year:    'numeric',
  })
  return { month, day, full }
}

export default function EventCard({ event }: { event: Event }) {
  const { month, day, full } = formatDate(event.date)

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4 hover:border-gray-400 transition-colors">

      {/* date badge */}
      <div className="flex flex-col items-center justify-center min-w-[48px] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-center">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">{month}</span>
        <span className="font-serif font-bold text-2xl text-gray-900 leading-tight">{day}</span>
      </div>

      {/* event body */}
      <div className="flex-1 min-w-0">
        <div className="text-xs text-gray-400 mb-1">{full}</div>
        <div className="font-serif font-bold text-gray-900 text-lg leading-snug mb-1">{event.title}</div>
        <div className="text-xs text-gray-400 mb-2">📍 {event.location}</div>
        <div className="text-sm text-gray-600 leading-relaxed">{event.details}</div>
        <div className="text-xs text-gray-400 mt-2">Posted by {event.author}</div>
      </div>

    </div>
  )
}