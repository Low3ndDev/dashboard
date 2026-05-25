import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const onboarding = await db.onboarding.findMany({
      include: {
        lead: { select: { businessName: true, website: true, industry: true, contactName: true, status: true } },
      },
      orderBy: { startedAt: 'desc' },
    })
    return NextResponse.json(onboarding)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch onboarding records' }, { status: 500 })
  }
}
