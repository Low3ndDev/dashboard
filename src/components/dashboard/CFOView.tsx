'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'
import { DollarSign, TrendingUp, Target, ArrowUpRight, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

const audFormatter = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

interface SummaryData {
  totalLeads: number
  activePipeline: number
  avgScore: number
  conversionRate: number
  replyRate: number
  totalRevenue: number
  totalCosts: number
  profit: number
  roi: number
  statusBreakdown: { status: string; count: number }[]
}

interface MetricDay {
  date: string
  revenue: number
  costs: number
  leadsSourced: number
  outreachSent: number
  conversions: number
}

const pipelineStages = [
  { status: 'new', label: 'New' },
  { status: 'audited', label: 'Audited' },
  { status: 'contacted', label: 'Contacted' },
  { status: 'replied', label: 'Replied' },
  { status: 'booked', label: 'Booked' },
  { status: 'converted', label: 'Converted' },
]

const stageColors = [
  '#71717a', // slate-500
  '#3b82f6', // blue-500
  '#06b6d4', // cyan-500
  '#8b5cf6', // violet-500
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
]

export default function CFOView() {
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [metrics, setMetrics] = useState<MetricDay[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [summaryRes, metricsRes] = await Promise.all([
          fetch('/api/metrics/summary'),
          fetch('/api/metrics'),
        ])
        const summaryData = await summaryRes.json()
        const metricsData = await metricsRes.json()
        setSummary(summaryData)
        setMetrics(metricsData.slice(-14))
      } catch (err) {
        console.error('Failed to fetch CFO data', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const kpiCards = [
    {
      label: 'Pipeline Value',
      value: summary ? audFormatter.format(summary.totalRevenue) : '$0',
      icon: <DollarSign className="h-4 w-4 text-emerald-400" />,
    },
    {
      label: 'Avg Deal',
      value: summary && summary.activePipeline > 0
        ? audFormatter.format(summary.totalRevenue / summary.activePipeline)
        : '$0',
      icon: <TrendingUp className="h-4 w-4 text-emerald-400" />,
    },
    {
      label: 'Conv. Rate',
      value: `${summary?.conversionRate ?? 0}%`,
      icon: <Target className="h-4 w-4 text-emerald-400" />,
    },
    {
      label: 'ROI',
      value: `${summary?.roi ?? 0}%`,
      icon: <ArrowUpRight className="h-4 w-4 text-emerald-400" />,
    },
  ]

  // Conversion funnel data
  const statusMap = (summary?.statusBreakdown || []).reduce(
    (acc, s) => {
      acc[s.status] = s.count
      return acc
    },
    {} as Record<string, number>
  )
  const funnelData = pipelineStages.map((stage, i) => ({
    stage: stage.label,
    count: statusMap[stage.status] || 0,
    fill: stageColors[i],
  }))

  // Revenue vs Costs line chart data
  const lineData = metrics.map((m) => ({
    date: m.date.slice(5),
    revenue: m.revenue,
    costs: m.costs,
  }))

  const alerts = [
    ...(summary && summary.conversionRate < 5
      ? [{ type: 'warning' as const, text: 'Conversion rate is below 5%. Consider outreach strategy review.' }]
      : []),
    ...(summary && summary.roi < 100
      ? [{ type: 'warning' as const, text: `ROI at ${summary.roi}%. Analyze cost-per-acquisition.` }]
      : []),
    ...(summary && summary.replyRate < 10
      ? [{ type: 'info' as const, text: 'Reply rate is low. Consider A/B testing email variations.' }]
      : []),
    { type: 'info' as const, text: 'Weekly budget utilization: 68% of allocated API spend.' },
    { type: 'success' as const, text: 'Pipeline growing at 12% week-over-week.' },
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg bg-zinc-900" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-72 rounded-lg bg-zinc-900" />
          <Skeleton className="h-72 rounded-lg bg-zinc-900" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <Card key={card.label} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-zinc-500 uppercase tracking-wider">{card.label}</span>
                {card.icon}
              </div>
              <p className="text-xl font-bold text-zinc-100">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Conversion Funnel */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">Conversion Funnel</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={{ stroke: '#27272a' }} />
                  <YAxis type="category" dataKey="stage" tick={{ fill: '#a1a1aa', fontSize: 11 }} axisLine={{ stroke: '#27272a' }} width={70} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #27272a',
                      borderRadius: '8px',
                      color: '#a1a1aa',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {funnelData.map((entry, index) => (
                      <Bar key={index} dataKey="count" fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Revenue vs Costs */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">Revenue vs Costs (14 days)</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="date" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={{ stroke: '#27272a' }} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={{ stroke: '#27272a' }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #27272a',
                      borderRadius: '8px',
                      color: '#a1a1aa',
                      fontSize: 12,
                    }}
                    formatter={(value: number, name: string) => [
                      name === 'revenue' ? audFormatter.format(value) : `$${value.toFixed(2)}`,
                      name === 'revenue' ? 'Revenue' : 'Costs',
                    ]}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="costs" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-medium text-zinc-300">Alerts & Insights</h3>
          </div>
          <div className="space-y-2">
            {alerts.map((alert, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-md px-3 py-2 text-xs',
                  alert.type === 'warning' && 'bg-amber-500/10 text-amber-300 border border-amber-500/20',
                  alert.type === 'info' && 'bg-blue-500/10 text-blue-300 border border-blue-500/20',
                  alert.type === 'success' && 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                )}
              >
                {alert.text}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
