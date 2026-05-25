'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDistanceToNow } from 'date-fns'
import { Bot, Cpu, DollarSign, Radio, Clock } from 'lucide-react'

interface AgentLog {
  id: string
  action: string
  details: string
  level: string
  createdAt: string
}

interface Agent {
  id: string
  name: string
  profile: string
  role: string
  model: string
  provider: string
  costPerUse: number | null
  channelName: string | null
  status: string
  currentTask: string | null
  lastActivity: string
  uptimeMinutes: number
  agentLogs: AgentLog[]
}

const agentEmojis: Record<string, string> = {
  meridian: '🧠',
  prysmn: '🔍',
  'prysmn-lite': '⚡',
  qa: '🛡️',
  'board-cfo': '💰',
  church: '⛪',
}

const statusBadge: Record<string, { label: string; className: string }> = {
  idle: { label: 'Idle', className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  running: { label: 'Running', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  error: { label: 'Error', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
  offline: { label: 'Offline', className: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30' },
}

function formatUptime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export default function AgentsView() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAgents() {
      try {
        const res = await fetch('/api/agents')
        const data = await res.json()
        setAgents(data)
      } catch (err) {
        console.error('Failed to fetch agents', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAgents()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-lg bg-zinc-900" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {agents.map((agent) => {
        const badge = statusBadge[agent.status] || statusBadge.offline
        const emoji = agentEmojis[agent.profile] || '🤖'
        const recentLogs = agent.agentLogs.slice(0, 5)

        return (
          <Card
            key={agent.id}
            className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors"
          >
            <CardContent className="p-4">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{emoji}</span>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-100 capitalize">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-zinc-500">{agent.role}</p>
                  </div>
                </div>
                <Badge variant="outline" className={badge.className}>
                  {badge.label}
                </Badge>
              </div>

              {/* Details */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <Cpu className="h-3 w-3" />
                    Model
                  </span>
                  <span className="text-xs text-zinc-300">{agent.model}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <DollarSign className="h-3 w-3" />
                    Cost
                  </span>
                  <span className="text-xs text-zinc-300">
                    {agent.costPerUse ? `$${agent.costPerUse.toFixed(3)}/use` : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <Radio className="h-3 w-3" />
                    Channel
                  </span>
                  <span className="text-xs text-zinc-300">{agent.channelName || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    Uptime
                  </span>
                  <span className="text-xs text-zinc-300">{formatUptime(agent.uptimeMinutes)}</span>
                </div>
              </div>

              {/* Current Task */}
              {agent.currentTask && (
                <div className="bg-zinc-800/60 rounded-md px-3 py-2 mb-3">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-0.5">
                    Current Task
                  </p>
                  <p className="text-xs text-zinc-300">{agent.currentTask}</p>
                </div>
              )}

              {/* Recent Activity */}
              <div>
                <p className="text-[10px] text-zinc-600 uppercase tracking-wider mb-2">
                  Recent Activity
                </p>
                <div className="space-y-1.5">
                  {recentLogs.length > 0 ? (
                    recentLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-2">
                        <div
                          className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                            log.level === 'error'
                              ? 'bg-red-500'
                              : log.level === 'warning'
                                ? 'bg-amber-500'
                                : log.level === 'success'
                                  ? 'bg-emerald-500'
                                  : 'bg-blue-500'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-zinc-400 truncate">{log.details}</p>
                          <p className="text-[10px] text-zinc-700">
                            {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-600 italic">No recent activity</p>
                  )}
                </div>
              </div>

              {/* Last Activity */}
              <div className="mt-3 pt-3 border-t border-zinc-800">
                <p className="text-[10px] text-zinc-600">
                  Last active {formatDistanceToNow(new Date(agent.lastActivity), { addSuffix: true })}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
