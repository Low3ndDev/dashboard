import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const outreach = await db.outreach.findMany({
      include: {
        lead: { select: { businessName: true, website: true, status: true } },
      },
      orderBy: { sentAt: 'desc' },
    })
    return NextResponse.json(outreach)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch outreach' }, { status: 500 })
  }
}
