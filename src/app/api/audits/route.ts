import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const audits = await db.audit.findMany({
      include: {
        lead: { select: { businessName: true, website: true, industry: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(audits)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch audits' }, { status: 500 })
  }
}
