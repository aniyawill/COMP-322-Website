import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../lib/prisma'

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'asc' },
    })
    return NextResponse.json(events)
  } catch (err) {
    console.error('GET /api/events error:', err)
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { title, date, location, details, author } = await req.json()

    if (!title || title.trim() === '') {
      return NextResponse.json({ error: 'Event title is required' }, { status: 400 })
    }

    if (!date) {
      return NextResponse.json({ error: 'Event date is required' }, { status: 400 })
    }

    const newEvent = await prisma.event.create({
      data: {
        title:    title.trim(),
        date,
        location: location?.trim() || 'Location TBD',
        details:  details?.trim()  || 'No description provided.',
        author:   author?.trim()   || 'Anonymous',
      },
    })

    return NextResponse.json(newEvent, { status: 201 })
  } catch (err) {
    console.error('POST /api/events error:', err)
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 })
  }
}