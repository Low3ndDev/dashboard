'use client'

import { useState, useEffect } from 'react'
import {
  Users,
  TrendingUp,
  BarChart3,
  Mail,
  Target,
  DollarSign,
  Activity,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { formatDistanceToNow } from 'date-fns'

const audFormatter = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

interface KpiData {
  totalLeads: number
  activePipeline: number
  avgScore: number
  replyRate: number
  conversionRate: number
  pipelineValue: number
}

interface MetricDay {
  date: string
  revenue: number
  costs: number
  leadsSourced: number
  outreachSent: number
  conversions: number
}

interface ActivityLog {
  id: string
  action: string
  details: string
  level: string
  createdAt: string
  agent?: { name: string; profile: string } | null
  lead?: { businessName: string } | null
}

interface StatusBreakdown {
  status: string
  count: number
}

const levelColors: Record<string, string> = {
  info: 'bg-blue-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
  debug: 'bg-zinc-500',
}

export default function DashboardHome() {
  const [kpi, setKpi] = useState<KpiData | null>(null)
  const [metrics, setMetrics] = useState<MetricDay[]>([])
  const [activity, setActivity] = useState<ActivityLog[]>([])
  const [statusBreakdown, setStatusBreakdown] = useState<StatusBreakdown[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [summaryRes, metricsRes, activityRes] = await Promise.all([
          fetch('/api/metrics/summary'),
          fetch('/api/metrics'),
          fetch('/api/activity?limit=30'),
        ])

        const summaryData = await summaryRes.json()
        const metricsData = await metricsRes.json()
        const activityData = await activityRes.json()

        const leadsRes = await fetch('/api/leads')
        const leads = await leadsRes.json()
        const pipelineValue = leads
          .filter(
            (l: { status: string; value: number | null }) =>
              !['churned'].includes(l.status) && l.value
          )
          .reduce((sum: number, l: { value: number }) => sum + l.value, 0)

        setKpi({
          totalLeads: summaryData.totalLeads,
          activePipeline: summaryData.activePipeline,
          avgScore: summaryData.avgScore,
          replyRate: summaryData.replyRate,
          conversionRate: summaryData.conversionRate,
          pipelineValue,
        })
        setMetrics(metricsData.slice(-14))
        setActivity(activityData)
        setStatusBreakdown(summaryData.statusBreakdown)
      } catch (err) {
        console.error('Failed to fetch dashboard data', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const kpiCards = [
    {
      label: 'Total Leads',
      value: kpi?.totalLeads ?? 0,
      icon: <Users className="h-4 w-4 text-emerald-400" />,
      format: 'number',
    },
    {
      label: 'Active Pipeline',
      value: kpi?.activePipeline ?? 0,
      icon: <TrendingUp className="h-4 w-4 text-emerald-400" />,
      format: 'number',
    },
    {
      label: 'Avg Score',
      value: kpi?.avgScore ?? 0,
      icon: <BarChart3 className="h-4 w-4 text-emerald-400" />,
      format: 'score',
    },
    {
      label: 'Reply Rate',
      value: kpi?.replyRate ?? 0,
      icon: <Mail className="h-4 w-4 text-emerald-400" />,
      format: 'percent',
    },
    {
      label: 'Conv. Rate',
      value: kpi?.conversionRate ?? 0,
      icon: <Target className="h-4 w-4 text-emerald-400" />,
      format: 'percent',
    },
    {
      label: 'Pipeline Value',
      value: kpi?.pipelineValue ?? 0,
      icon: <DollarSign className="h-4 w-4 text-emerald-400" />,
      format: 'currency',
    },
  ]

  const statusColors: Record<string, string> = {
    new: 'bg-slate-500',
    auditing: 'bg-amber-500',
    audited: 'bg-blue-500',
    contacted: 'bg-cyan-500',
    replied: 'bg-violet-500',
    booked: 'bg-amber-500',
    converted: 'bg-emerald-500',
    churned: 'bg-red-500',
  }

  const formatValue = (value: number, format: string) => {
    switch (format) {
      case 'currency':
        return audFormatter.format(value)
      case 'percent':
        return `${value}%`
      case 'score':
        return `${value}/100`
      default:
        return value.toLocaleString()
    }
  }

  const revenueChartData = metrics.map((m) => ({
    date: m.date.slice(5),
    revenue: m.revenue,
  }))

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg bg-zinc-900" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-72 rounded-lg bg-zinc-900" />
          <Skeleton className="h-72 rounded-lg bg-zinc-900" />
          <Skeleton className="h-72 rounded-lg bg-zinc-900" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpiCards.map((card) => (
          <Card
            key={card.label}
            className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-zinc-500 uppercase tracking-wider">
                  {card.label}
                </span>
                {card.icon}
              </div>
              <p className="text-xl font-bold text-zinc-100">
                {formatValue(card.value, card.format)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pipeline Funnel */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">Pipeline Funnel</h3>
            <div className="space-y-2">
              {statusBreakdown
                .sort((a, b) => {
                  const order = ['new', 'auditing', 'audited', 'contacted', 'replied', 'booked', 'converted', 'churned']
                  return order.indexOf(a.status) - order.indexOf(b.status)
                })
                .map((s) => (
                  <div key={s.status} className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500 w-20 capitalize">{s.status}</span>
                    <div className="flex-1 h-6 bg-zinc-800 rounded overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded transition-all',
                          statusColors[s.status] || 'bg-zinc-600'
                        )}
                        style={{
                          width: `${kpi ? Math.max(8, (s.count / kpi.totalLeads) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-zinc-400 w-6 text-right">{s.count}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Chart */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">Revenue (14 days)</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#71717a', fontSize: 11 }}
                    axisLine={{ stroke: '#27272a' }}
                  />
                  <YAxis
                    tick={{ fill: '#71717a', fontSize: 11 }}
                    axisLine={{ stroke: '#27272a' }}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #27272a',
                      borderRadius: '8px',
                      color: '#a1a1aa',
                      fontSize: 12,
                    }}
                    formatter={(value: number) => [audFormatter.format(value), 'Revenue']}
                  />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-zinc-500" />
              <h3 className="text-sm font-medium text-zinc-300">Recent Activity</h3>
            </div>
            <ScrollArea className="h-56">
              <div className="space-y-2">
                {activity.slice(0, 15).map((log) => (
                  <div key={log.id} className="flex items-start gap-2 py-1">
                    <div
                      className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${levelColors[log.level] || levelColors.info}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-300 truncate">{log.details}</p>
                      <p className="text-[10px] text-zinc-600">
                        {log.agent?.name || 'System'} · {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ')
}
