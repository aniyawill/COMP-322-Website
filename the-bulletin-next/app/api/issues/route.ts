import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../lib/prisma'

// GET all issues from the database
export async function GET() {
  try {
    const issues = await prisma.issue.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(issues)
  } catch (err) {
    console.error('GET /api/issues error:', err)
    return NextResponse.json({ error: 'Failed to fetch issues' }, { status: 500 })
  }
}

// POST a new issue to the database
export async function POST(req: NextRequest) {
  try {
    const { title, details, tag, author } = await req.json()

    // Validate title
    if (!title || title.trim() === '') {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Validate tag
    const validTags = ['safety', 'infra', 'green', 'noise']
    if (!validTags.includes(tag)) {
      return NextResponse.json({ error: 'Invalid category tag' }, { status: 400 })
    }

    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })

    const newIssue = await prisma.issue.create({
      data: {
        title:   title.trim(),
        details: details?.trim() || 'No additional details provided.',
        tag,
        votes:   0,
        author:  author?.trim() || 'Anonymous',
        date:    today,
        voted:   null,
      },
    })

    return NextResponse.json(newIssue, { status: 201 })
  } catch (err) {
    console.error('POST /api/issues error:', err)
    return NextResponse.json({ error: 'Failed to create issue' }, { status: 500 })
  }
}