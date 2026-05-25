import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const audit = await db.audit.findUnique({
      where: { id },
      include: { lead: true },
    })
    if (!audit) return NextResponse.json({ error: 'Audit not found' }, { status: 404 })
    return NextResponse.json(audit)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch audit' }, { status: 500 })
  }
}
