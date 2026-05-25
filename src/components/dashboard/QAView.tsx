'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ShieldCheck, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'

interface QAReport {
  id: string
  leadId: string
  businessName: string
  demoUrl: string | null
  overallScore: number
  checklistJson: string
  notes: string | null
  status: string
  createdAt: string
}

interface ChecklistItem {
  name: string
  passed: boolean
  notes?: string
}

const statusConfig: Record<string, { label: string; className: string }> = {
  passed: { label: 'Passed', className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  failed: { label: 'Failed', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
  review: { label: 'Review', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400'
  if (score >= 60) return 'text-emerald-400'
  if (score >= 40) return 'text-amber-400'
  return 'text-red-400'
}

function getScoreBadge(score: number): string {
  if (score >= 80) return 'bg-green-500/20 text-green-300'
  if (score >= 60) return 'bg-emerald-500/20 text-emerald-300'
  if (score >= 40) return 'bg-amber-500/20 text-amber-300'
  return 'bg-red-500/20 text-red-300'
}

function parseChecklist(json: string): ChecklistItem[] {
  try {
    const parsed = JSON.parse(json)
    if (Array.isArray(parsed)) return parsed
    if (parsed.items && Array.isArray(parsed.items)) return parsed.items
    if (parsed.checklist && Array.isArray(parsed.checklist)) return parsed.checklist
    return []
  } catch {
    return []
  }
}

export default function QAView() {
  const [reports, setReports] = useState<QAReport[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchReports() {
      try {
        const res = await fetch('/api/qa-reports')
        const data = await res.json()
        setReports(data)
      } catch (err) {
        console.error('Failed to fetch QA reports', err)
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48 bg-zinc-900 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-lg bg-zinc-900" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="h-5 w-5 text-zinc-400" />
        <h2 className="text-lg font-semibold text-zinc-200">QA Reports</h2>
        <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 text-xs">
          {reports.length} reports
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((report) => {
          const checklist = parseChecklist(report.checklistJson)
          const passedCount = checklist.filter((c) => c.passed).length
          const isExpanded = expandedId === report.id
          const statusConf = statusConfig[report.status] || statusConfig.review

          return (
            <Card
              key={report.id}
              className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              <CardContent className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-zinc-200 truncate">
                      {report.businessName}
                    </h3>
                    {report.demoUrl && (
                      <a
                        href={report.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-zinc-500 hover:text-emerald-400 flex items-center gap-1 truncate"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        {report.demoUrl}
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-3 shrink-0">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-sm font-bold ${getScoreBadge(report.overallScore)}`}
                    >
                      {report.overallScore}
                    </span>
                    <Badge variant="outline" className={statusConf.className}>
                      {statusConf.label}
                    </Badge>
                  </div>
                </div>

                {/* Summary */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{
                        width: `${checklist.length > 0 ? (passedCount / checklist.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-zinc-400">
                    {passedCount}/{checklist.length}
                  </span>
                </div>

                {/* Expand/Collapse */}
                {checklist.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                    onClick={() => setExpandedId(isExpanded ? null : report.id)}
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3 w-3 mr-1" />
                        Hide Checklist
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3 w-3 mr-1" />
                        View Checklist ({checklist.length})
                      </>
                    )}
                  </Button>
                )}

                {/* Expanded Checklist */}
                {isExpanded && checklist.length > 0 && (
                  <ScrollArea className="max-h-64 mt-2">
                    <div className="space-y-1">
                      {checklist.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-zinc-800/40"
                        >
                          <span
                            className={`text-sm ${
                              item.passed ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {item.passed ? '✓' : '✗'}
                          </span>
                          <span
                            className={`text-xs ${
                              item.passed ? 'text-zinc-300' : 'text-zinc-500'
                            }`}
                          >
                            {item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}

                {/* Notes */}
                {report.notes && !isExpanded && (
                  <p className="text-xs text-zinc-600 mt-2 line-clamp-2">{report.notes}</p>
                )}
              </CardContent>
            </Card>
          )
        })}

        {reports.length === 0 && (
          <div className="col-span-full text-center py-16">
            <ShieldCheck className="h-12 w-12 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No QA reports yet</p>
          </div>
        )}
      </div>
    </>
  )
}
