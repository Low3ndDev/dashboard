import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const agentId = searchParams.get('agentId')

    const where: Record<string, unknown> = {}
    if (agentId) where.agentId = agentId

    const logs = await db.agentLog.findMany({
      where,
      include: {
        agent: { select: { name: true, profile: true } },
        lead: { select: { businessName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })
    return NextResponse.json(logs)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
  }
}
