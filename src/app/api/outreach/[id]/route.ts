import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const outreach = await db.outreach.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(outreach)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update outreach' }, { status: 500 })
  }
}
