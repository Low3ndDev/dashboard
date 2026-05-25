import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const reports = await db.qAReport.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json(reports)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch QA reports' }, { status: 500 })
  }
}
