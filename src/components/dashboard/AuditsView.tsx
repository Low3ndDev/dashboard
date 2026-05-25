'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ClipboardCheck, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface AuditLead {
  businessName: string
  website: string
  industry: string
}

interface Audit {
  id: string
  leadId: string
  score: number
  findings: string
  buildPrompt: string | null
  vaultPath: string | null
  status: string
  completedAt: string | null
  createdAt: string
  lead: AuditLead
}

interface AuditDetail extends Audit {
  lead: {
    businessName: string
    website: string
    industry: string
    status: string
    contactName: string | null
    contactEmail: string | null
  }
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400'
  if (score >= 60) return 'text-emerald-400'
  if (score >= 40) return 'text-amber-400'
  return 'text-red-400'
}

function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-500'
  if (score >= 60) return 'bg-emerald-500'
  if (score >= 40) return 'bg-amber-500'
  return 'bg-red-500'
}

function parseFindings(findings: string) {
  try {
    const parsed = JSON.parse(findings)
    if (Array.isArray(parsed)) return parsed
    if (parsed.issues && Array.isArray(parsed.issues)) return parsed.issues
    if (parsed.categories) return parsed.categories
    return []
  } catch {
    // Try to parse as newline-separated text
    return findings
      .split('\n')
      .filter((l) => l.trim())
      .map((line) => ({ problem: line.trim(), impact: '', fix: '' }))
  }
}

export default function AuditsView() {
  const [audits, setAudits] = useState<Audit[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAudit, setSelectedAudit] = useState<AuditDetail | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    async function fetchAudits() {
      try {
        const res = await fetch('/api/audits')
        const data = await res.json()
        setAudits(data)
      } catch (err) {
        console.error('Failed to fetch audits', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAudits()
  }, [])

  const handleRowClick = async (audit: Audit) => {
    try {
      const res = await fetch(`/api/audits/${audit.id}`)
      const data = await res.json()
      setSelectedAudit(data)
      setDialogOpen(true)
    } catch {
      toast.error('Failed to load audit details')
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48 bg-zinc-900 rounded-lg" />
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 mb-2 bg-zinc-800 rounded" />
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <ClipboardCheck className="h-5 w-5 text-zinc-400" />
        <h2 className="text-lg font-semibold text-zinc-200">Website Audits</h2>
        <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 text-xs">
          {audits.length} total
        </Badge>
      </div>

      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-500 text-xs">Business</TableHead>
                  <TableHead className="text-zinc-500 text-xs">Industry</TableHead>
                  <TableHead className="text-zinc-500 text-xs">Score</TableHead>
                  <TableHead className="text-zinc-500 text-xs hidden md:table-cell">Categories</TableHead>
                  <TableHead className="text-zinc-500 text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audits.map((audit) => {
                  const findings = parseFindings(audit.findings)
                  return (
                    <TableRow
                      key={audit.id}
                      className="border-zinc-800 cursor-pointer hover:bg-zinc-800/50 transition-colors"
                      onClick={() => handleRowClick(audit)}
                    >
                      <TableCell>
                        <div>
                          <p className="text-sm text-zinc-200 font-medium">
                            {audit.lead.businessName}
                          </p>
                          <p className="text-xs text-zinc-600">{audit.lead.website}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400">{audit.lead.industry}</TableCell>
                      <TableCell>
                        <span className={`text-sm font-bold ${getScoreColor(audit.score)}`}>
                          {audit.score}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          {findings.slice(0, 5).map((f, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-full ${
                                f.score !== undefined
                                  ? getScoreBg(f.score)
                                  : 'bg-zinc-600'
                              }`}
                              title={f.problem || f.category || `Issue ${i + 1}`}
                            />
                          ))}
                          {findings.length > 5 && (
                            <span className="text-[10px] text-zinc-600">
                              +{findings.length - 5}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${
                            audit.status === 'completed'
                              ? 'border-emerald-500/30 text-emerald-400'
                              : 'border-amber-500/30 text-amber-400'
                          }`}
                        >
                          {audit.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {audits.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-zinc-600">
                      No audits found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Audit Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="text-zinc-100 flex items-center gap-2">
              <span className={`text-2xl font-bold ${getScoreColor(selectedAudit?.score || 0)}`}>
                {selectedAudit?.score}/100
              </span>
              <span className="text-lg text-zinc-300">{selectedAudit?.lead.businessName}</span>
            </DialogTitle>
          </DialogHeader>

          {selectedAudit && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 pr-4">
                {/* Score bars */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-zinc-300">Category Scores</h4>
                  {parseFindings(selectedAudit.findings).map((finding: Record<string, unknown>, i: number) => {
                    const score = (finding.score as number) ?? (finding.value as number) ?? 50
                    const label = (finding.category as string) || (finding.name as string) || `Category ${i + 1}`
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-zinc-400 capitalize">{label}</span>
                          <span className={`text-xs font-medium ${getScoreColor(score)}`}>
                            {score}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${getScoreBg(score)}`}
                            style={{ width: `${Math.max(4, score)}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Issues */}
                {parseFindings(selectedAudit.findings).length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-zinc-300">Issues Found</h4>
                    <div className="space-y-2">
                      {parseFindings(selectedAudit.findings).map((finding: Record<string, string>, i: number) => {
                        const problem = finding.problem || finding.issue || finding.details || ''
                        const impact = finding.impact || finding.severity || ''
                        const fix = finding.fix || finding.recommendation || finding.solution || ''
                        if (!problem && !impact && !fix) return null
                        return (
                          <div key={i} className="bg-zinc-800/60 rounded-lg p-3 space-y-1.5">
                            {problem && (
                              <div>
                                <span className="text-[10px] text-red-400 uppercase tracking-wider">
                                  Problem
                                </span>
                                <p className="text-xs text-zinc-300">{problem}</p>
                              </div>
                            )}
                            {impact && (
                              <div>
                                <span className="text-[10px] text-amber-400 uppercase tracking-wider">
                                  Impact
                                </span>
                                <p className="text-xs text-zinc-300">{impact}</p>
                              </div>
                            )}
                            {fix && (
                              <div>
                                <span className="text-[10px] text-emerald-400 uppercase tracking-wider">
                                  Fix
                                </span>
                                <p className="text-xs text-zinc-300">{fix}</p>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-3 pt-2">
                  {selectedAudit.buildPrompt && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedAudit.buildPrompt!)
                        toast.success('Build prompt copied!')
                      }}
                    >
                      Copy Build Prompt
                    </Button>
                  )}
                  {selectedAudit.lead.website && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs"
                      onClick={() => window.open(selectedAudit.lead.website, '_blank')}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Visit Website
                    </Button>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
