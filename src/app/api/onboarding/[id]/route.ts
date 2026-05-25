import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const onboarding = await db.onboarding.findUnique({
      where: { id },
      include: { lead: true },
    })
    if (!onboarding) return NextResponse.json({ error: 'Onboarding not found' }, { status: 404 })
    return NextResponse.json(onboarding)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch onboarding' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const onboarding = await db.onboarding.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(onboarding)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update onboarding' }, { status: 500 })
  }
}
