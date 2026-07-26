import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params
  const id = parseInt(idStr)
  try {
    await prisma.issue.delete({ where: { id } })
    return NextResponse.json({ message: 'Issue deleted' })
  } catch (err) {
    console.error('DELETE /api/issues/:id error:', err)
    return NextResponse.json({ error: 'Failed to delete issue' }, { status: 500 })
  }
}