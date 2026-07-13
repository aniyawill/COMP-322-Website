'use client'

import { useState, useEffect } from 'react'
import EventCard from '../components/EventCard'
import EventForm from '../components/EventForm'

// Event type definition
interface Event {
  id: number
  title: string
  date: string
  location: string
  details: string
  author: string
}

export default function EventsPage() {
  // State for events list
  const [events, setEvents]     = useState<Event[]>([])
  // State for loading indicator
  const [loading, setLoading]   = useState(true)
  // State to show/hide the form
  const [showForm, setShowForm] = useState(false)

  // Fetch events from the API when the page loads
  useEffect(() => {
    fetch('/api/events')
      .then(res => res.json())
      .then(data => {
        setEvents(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load events:', err)
        setLoading(false)
      })
  }, [])

  // Handle new event submission
  async function handleSubmit(data: {
    title: string
    date: string
    location: string
    details: string
    author: string
  }) {
    const res      = await fetch('/api/events', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(data),
    })
    const newEvent = await res.json()
    setEvents(prev => [...prev, newEvent].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    ))
    setShowForm(false)
  }

  return (
    <>
      {/* controls bar */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-stone-400">Upcoming events in Five Points District</p>
        <button
          onClick={() => setShowForm(true)}
          className="text-xs px-4 py-1.5 bg-stone-900 text-white rounded-lg font-semibold hover:opacity-80 transition-opacity"
        >
          + Post an event
        </button>
      </div>

      {/* events list */}
      {loading ? (
        <p className="text-center text-stone-400 py-10">Loading events…</p>
      ) : events.length === 0 ? (
        <p className="text-center text-stone-400 py-10">No upcoming events yet. Be the first to post one!</p>
      ) : (
        <div className="flex flex-col gap-3">
          {events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      {/* event from overlay */}
      {showForm && (
        <EventForm
          onSubmit={handleSubmit}
          onClose={() => setShowForm(false)}
        />
      )}
    </>
  )
}