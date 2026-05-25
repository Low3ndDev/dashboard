import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const report = await db.qAReport.findUnique({ where: { id } })
    if (!report) return NextResponse.json({ error: 'QA report not found' }, { status: 404 })
    return NextResponse.json(report)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch QA report' }, { status: 500 })
  }
}
