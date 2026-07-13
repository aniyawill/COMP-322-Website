'use client'

import { useState } from 'react'

interface EventFormProps {
  onSubmit: (data: {
    title: string
    date: string
    location: string
    details: string
    author: string
  }) => void
  onClose: () => void
}

export default function EventForm({ onSubmit, onClose }: EventFormProps) {
  const [title, setTitle]       = useState('')
  const [date, setDate]         = useState('')
  const [location, setLocation] = useState('')
  const [details, setDetails]   = useState('')
  const [author, setAuthor]     = useState('')

  function handleSubmit() {
    if (!title.trim() || !date) return
    onSubmit({ title, date, location, details, author })
    // Reset form fields after submitting
    setTitle('')
    setDate('')
    setLocation('')
    setDetails('')
    setAuthor('')
  }

  return (
    // Dark backdrop
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
        <h2 className="font-serif font-bold text-xl mb-5">Post an event</h2>

        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Event title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Park Cleanup Day"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:border-gray-800"
        />

        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:border-gray-800"
        />

        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Maplewood Park, East Entrance"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:border-gray-800"
        />

        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Description</label>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="What's happening? Who should come?"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:border-gray-800 resize-y min-h-[90px]"
        />

        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Your name</label>
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="e.g. Aniya W."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-6 focus:outline-none focus:border-gray-800"
        />

        <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >Cancel</button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:opacity-80 transition-opacity"
          >Post event</button>
        </div>
      </div>
    </div>
  )
}