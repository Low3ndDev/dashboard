import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from')
    const to = searchParams.get('to')

    const where: Record<string, unknown> = {}
    if (from || to) {
      where.date = {}
      if (from) (where.date as Record<string, unknown>).gte = from
      if (to) (where.date as Record<string, unknown>).lte = to
    }

    const metrics = await db.metric.findMany({
      where,
      orderBy: { date: 'asc' },
    })
    return NextResponse.json(metrics)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 })
  }
}
