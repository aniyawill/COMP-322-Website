'use client'

// Defines what data an issue has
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

// Maps internal tag codes to display labels
const TAG_LABELS: Record<string, string> = {
  safety: 'Safety',
  infra:  'Infrastructure',
  green:  'Green space',
  noise:  'Noise',
}

// Maps tag codes to background and text colours
const TAG_COLORS: Record<string, string> = {
  safety: 'bg-red-100 text-red-800',
  infra:  'bg-blue-100 text-blue-800',
  green:  'bg-green-100 text-green-800',
  noise:  'bg-yellow-100 text-yellow-800',
}

interface IssueCardProps {
  issue: Issue
  onVote: (id: number, dir: 'up' | 'down') => void
}

export default function IssueCard({ issue, onVote }: IssueCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4 hover:border-gray-400 transition-colors">

      {/* VOTE COLUMN */}
      <div className="flex flex-col items-center gap-1 min-w-[36px]">
        <button
          onClick={() => onVote(issue.id, 'up')}
          className={`w-8 h-7 rounded border text-sm flex items-center justify-center transition-colors
            ${issue.voted === 'up'
              ? 'bg-green-100 border-green-600 text-green-800'
              : 'border-gray-200 text-gray-400 hover:bg-gray-50'}`}
          aria-label="Upvote"
        >▲</button>

        <span className="font-bold text-gray-900 font-serif">{issue.votes}</span>

        <button
          onClick={() => onVote(issue.id, 'down')}
          className={`w-8 h-7 rounded border text-sm flex items-center justify-center transition-colors
            ${issue.voted === 'down'
              ? 'bg-red-100 border-red-600 text-red-800'
              : 'border-gray-200 text-gray-400 hover:bg-gray-50'}`}
          aria-label="Downvote"
        >▼</button>
      </div>

      {/* card body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className={`text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded ${TAG_COLORS[issue.tag]}`}>
            {TAG_LABELS[issue.tag]}
          </span>
          <span className="text-xs text-gray-400">by {issue.author} · {issue.date}</span>
        </div>
        <div className="font-serif font-bold text-gray-900 text-lg leading-snug mb-1">
          {issue.title}
        </div>
        <div className="text-sm text-gray-600 leading-relaxed">
          {issue.details}
        </div>
      </div>

    </div>
  )
}