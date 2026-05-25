import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const metrics = await db.metric.findMany({ orderBy: { date: 'asc' } })

    const totals = metrics.reduce(
      (acc, m) => ({
        leadsSourced: acc.leadsSourced + m.leadsSourced,
        leadsAudited: acc.leadsAudited + m.leadsAudited,
        outreachSent: acc.outreachSent + m.outreachSent,
        repliesReceived: acc.repliesReceived + m.repliesReceived,
        conversions: acc.conversions + m.conversions,
        revenue: acc.revenue + m.revenue,
        costs: acc.costs + m.costs,
      }),
      { leadsSourced: 0, leadsAudited: 0, outreachSent: 0, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0 }
    )

    const leads = await db.lead.findMany()
    const activePipeline = leads.filter((l) => !['converted', 'onboarded', 'churned'].includes(l.status))
    const auditedLeads = leads.filter((l) => l.auditScore !== null)
    const avgScore = auditedLeads.length > 0 ? Math.round(auditedLeads.reduce((s, l) => s + (l.auditScore || 0), 0) / auditedLeads.length) : 0
    const conversionRate = totals.leadsSourced > 0 ? Math.round((totals.conversions / totals.leadsSourced) * 10000) / 100 : 0
    const replyRate = totals.outreachSent > 0 ? Math.round((totals.repliesReceived / totals.outreachSent) * 10000) / 100 : 0
    const openRate = leads.length > 0 ? Math.round((leads.filter((l) => l.status === 'replied' || l.status === 'converted' || l.status === 'onboarded').length / leads.length) * 10000) / 100 : 0

    const statusBreakdown = await db.lead.groupBy({
      by: ['status'],
      _count: true,
    })

    return NextResponse.json({
      ...totals,
      totalLeads: leads.length,
      activePipeline: activePipeline.length,
      avgScore,
      conversionRate,
      replyRate,
      openRate,
      profit: totals.revenue - totals.costs,
      roi: totals.costs > 0 ? Math.round(((totals.revenue - totals.costs) / totals.costs) * 10000) / 100 : 0,
      statusBreakdown: statusBreakdown.map((s) => ({ status: s.status, count: s._count })),
      pipelineByStatus: statusBreakdown.reduce((acc, s) => {
        acc[s.status] = s._count
        return acc
      }, {} as Record<string, number>),
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch summary' }, { status: 500 })
  }
}
