'use client'

import { useState, useEffect } from 'react'
import IssueCard from './components/IssueCard'
import IssueForm from './components/IssueForm'

// Issue type definition
interface Issue {
  id: number
  title: string
  details: string
  tag: string
  votes: number
  voted: string | null
  author: string
  date: string
}

export default function IssuesPage() {
  // State for issues list
  const [issues, setIssues]           = useState<Issue[]>([])
  // State for loading indicator
  const [loading, setLoading]         = useState(true)
  // State to show/hide the form
  const [showForm, setShowForm]       = useState(false)
  // State for active filter chip
  const [activeFilter, setActiveFilter] = useState('all')
  // State for sort order
  const [activeSort, setActiveSort]   = useState('votes')

  // Fetch issues from the API when the page loads
  useEffect(() => {
    fetch('/api/issues')
      .then(res => res.json())
      .then(data => {
        setIssues(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load issues:', err)
        setLoading(false)
      })
  }, [])

  // Handles voting by sending POST to API then updates local state
  async function handleVote(id: number, dir: 'up' | 'down') {
    const res  = await fetch(`/api/issues/${id}/vote`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ dir }),
    })
    const updatedIssue = await res.json()
    setIssues(prev =>
      prev.map(issue => issue.id === updatedIssue.id ? updatedIssue : issue)
    )
  }

  // Handle new issue submission
  async function handleSubmit(data: {
    title: string
    details: string
    tag: string
    author: string
  }) {
    const res      = await fetch('/api/issues', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(data),
    })
    const newIssue = await res.json()
    setIssues(prev => [newIssue, ...prev])
    setShowForm(false)
    setActiveFilter('all')
    setActiveSort('votes')
  }

  // Filter issues by category
  const filtered = activeFilter === 'all'
    ? issues
    : issues.filter(i => i.tag === activeFilter)

  // Sort filtered issues
  const sorted = [...filtered].sort((a, b) => {
    if (activeSort === 'votes')  return b.votes - a.votes
    if (activeSort === 'newest') return b.id - a.id
    if (activeSort === 'oldest') return a.id - b.id
    return 0
  })

  const filters = ['all', 'safety', 'infra', 'green', 'noise']
  const filterLabels: Record<string, string> = {
    all: 'All', safety: 'Safety', infra: 'Infrastructure',
    green: 'Green space', noise: 'Noise'
  }

  return (
    <>
      {/* controls bar */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">

        {/* filter chips */}
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors
                ${activeFilter === f
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-500 border-stone-200 hover:border-stone-500'}`}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>

        {/* Right side: SORT + POST button */}
        <div className="flex items-center gap-2">
          <select
            value={activeSort}
            onChange={e => setActiveSort(e.target.value)}
            className="text-xs border border-stone-200 rounded-full px-3 py-1.5 bg-white text-stone-500 focus:outline-none"
          >
            <option value="votes">Top voted</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <button
            onClick={() => setShowForm(true)}
            className="text-xs px-4 py-1.5 bg-stone-900 text-white rounded-lg font-semibold hover:opacity-80 transition-opacity"
          >
            + Report an issue
          </button>
        </div>
      </div>

      {/* Issues list */}
      {loading ? (
        <p className="text-center text-stone-400 py-10">Loading issues…</p>
      ) : sorted.length === 0 ? (
        <p className="text-center text-stone-400 py-10">No issues in this category yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map(issue => (
            <IssueCard key={issue.id} issue={issue} onVote={handleVote} />
          ))}
        </div>
      )}

      {/* Issue form overlay */}
      {showForm && (
        <IssueForm
          onSubmit={handleSubmit}
          onClose={() => setShowForm(false)}
        />
      )}
    </>
  )
}