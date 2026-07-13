import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params
  const id  = parseInt(idStr)
  const { dir } = await req.json()

  if (dir !== 'up' && dir !== 'down') {
    return NextResponse.json({ error: 'Invalid vote direction' }, { status: 400 })
  }

  try {
    const issue = await prisma.issue.findUnique({ where: { id } })

    if (!issue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 })
    }

    let newVotes = issue.votes
    let newVoted = issue.voted

    if (issue.voted === dir) {
      newVotes += dir === 'up' ? -1 : 1
      newVoted  = null
    } else {
      if (issue.voted === 'up')   newVotes--
      if (issue.voted === 'down') newVotes++
      newVotes += dir === 'up' ? 1 : -1
      newVoted  = dir
    }

    const updatedIssue = await prisma.issue.update({
      where: { id },
      data:  { votes: newVotes, voted: newVoted },
    })

    return NextResponse.json(updatedIssue)
  } catch (err) {
    console.error('POST /api/issues/:id/vote error:', err)
    return NextResponse.json({ error: 'Failed to update vote' }, { status: 500 })
  }
}