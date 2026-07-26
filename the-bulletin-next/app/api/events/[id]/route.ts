import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  try {
    await prisma.event.delete({ where: { id } })
    return NextResponse.json({ message: 'Event deleted' })
  } catch (err) {
    console.error('DELETE /api/events/:id error:', err)
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 })
  }
}