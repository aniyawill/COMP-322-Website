import { NextRequest, NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'

// DELETE a specific issue by id
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id)
  try {
    await prisma.issue.delete({ where: { id } })
    return NextResponse.json({ message: 'Issue deleted' })
  } catch (err) {
    console.error('DELETE /api/issues/:id error:', err)
    return NextResponse.json({ error: 'Failed to delete issue' }, { status: 500 })
  }
}