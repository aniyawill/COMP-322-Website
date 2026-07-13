import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'

// DELETE a specific event by id
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id)
  try {
    await prisma.event.delete({ where: { id } })
    return NextResponse.json({ message: 'Event deleted' })
  } catch (err) {
    console.error('DELETE /api/events/:id error:', err)
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 })
  }
}