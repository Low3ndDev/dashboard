'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Send, MessageSquare, Eye, MailOpen } from 'lucide-react'
import { toast } from 'sonner'
import { format, formatDistanceToNow } from 'date-fns'

interface OutreachLead {
  businessName: string
  website: string
  status: string
}

interface Outreach {
  id: string
  leadId: string
  variation: string
  subject: string | null
  body: string | null
  sentAt: string
  opened: boolean
  replied: boolean
  replyContent: string | null
  status: string
  followUpSent: boolean
  followUpAt: string | null
  followUpBody: string | null
  createdAt: string
  updatedAt: string
  lead: OutreachLead
}

const statusEmoji: Record<string, { emoji: string; label: string; className: string }> = {
  sent: { emoji: '📤', label: 'Sent', className: 'bg-blue-500/20 text-blue-300' },
  opened: { emoji: '👀', label: 'Opened', className: 'bg-violet-500/20 text-violet-300' },
  replied: { emoji: '💬', label: 'Replied', className: 'bg-emerald-500/20 text-emerald-300' },
  bounced: { emoji: '❌', label: 'Bounced', className: 'bg-red-500/20 text-red-300' },
  failed: { emoji: '⚠️', label: 'Failed', className: 'bg-red-500/20 text-red-300' },
}

export default function OutreachView() {
  const [outreach, setOutreach] = useState<Outreach[]>([])
  const [loading, setLoading] = useState(true)
  const [replyDialog, setReplyDialog] = useState<{ open: boolean; outreach: Outreach | null }>({
    open: false,
    outreach: null,
  })
  const [followUpDialog, setFollowUpDialog] = useState<{ open: boolean; outreach: Outreach | null }>({
    open: false,
    outreach: null,
  })
  const [followUpBody, setFollowUpBody] = useState('')
  const [viewReplyDialog, setViewReplyDialog] = useState<{ open: boolean; outreach: Outreach | null }>({
    open: false,
    outreach: null,
  })

  useEffect(() => {
    async function fetchOutreach() {
      try {
        const res = await fetch('/api/outreach')
        const data = await res.json()
        setOutreach(data)
      } catch (err) {
        console.error('Failed to fetch outreach', err)
      } finally {
        setLoading(false)
      }
    }
    fetchOutreach()
  }, [])

  const handleMarkReplied = async () => {
    if (!replyDialog.outreach) return
    try {
      const res = await fetch(`/api/outreach/${replyDialog.outreach.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'replied', replied: true }),
      })
      if (res.ok) {
        toast.success('Marked as replied')
        setReplyDialog({ open: false, outreach: null })
        const updated = await (await fetch('/api/outreach')).json()
        setOutreach(updated)
      } else {
        toast.error('Failed to update')
      }
    } catch {
      toast.error('Failed to update')
    }
  }

  const handleSendFollowUp = async () => {
    if (!followUpDialog.outreach) return
    try {
      const res = await fetch(`/api/outreach/${followUpDialog.outreach.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          followUpSent: true,
          followUpBody,
          followUpAt: new Date().toISOString(),
        }),
      })
      if (res.ok) {
        toast.success('Follow-up sent!')
        setFollowUpDialog({ open: false, outreach: null })
        setFollowUpBody('')
        const updated = await (await fetch('/api/outreach')).json()
        setOutreach(updated)
      } else {
        toast.error('Failed to send follow-up')
      }
    } catch {
      toast.error('Failed to send follow-up')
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
        <Send className="h-5 w-5 text-zinc-400" />
        <h2 className="text-lg font-semibold text-zinc-200">Outreach</h2>
        <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 text-xs">
          {outreach.length} emails
        </Badge>
      </div>

      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-500 text-xs">Lead</TableHead>
                  <TableHead className="text-zinc-500 text-xs">Variation</TableHead>
                  <TableHead className="text-zinc-500 text-xs hidden md:table-cell">Subject</TableHead>
                  <TableHead className="text-zinc-500 text-xs hidden lg:table-cell">Sent</TableHead>
                  <TableHead className="text-zinc-500 text-xs">Status</TableHead>
                  <TableHead className="text-zinc-500 text-xs">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {outreach.map((item) => {
                  const statusInfo = statusEmoji[item.status] || statusEmoji.sent
                  const isStale =
                    !item.replied &&
                    !item.followUpSent &&
                    new Date(item.sentAt).getTime() < Date.now() - 7 * 24 * 60 * 60 * 1000

                  return (
                    <TableRow key={item.id} className="border-zinc-800 hover:bg-zinc-800/50">
                      <TableCell>
                        <div>
                          <p className="text-sm text-zinc-200 font-medium">
                            {item.lead.businessName}
                          </p>
                          <p className="text-xs text-zinc-600">{item.lead.website}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400 capitalize">
                        {item.variation}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400 hidden md:table-cell max-w-[200px] truncate">
                        {item.subject || '—'}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-500 hidden lg:table-cell">
                        {format(new Date(item.sentAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${statusInfo.className}`}>
                          {statusInfo.emoji} {statusInfo.label}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {item.status === 'opened' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                              onClick={() => setReplyDialog({ open: true, outreach: item })}
                            >
                              Mark Replied
                            </Button>
                          )}
                          {item.replied && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-violet-400 hover:text-violet-300 hover:bg-violet-500/10"
                              onClick={() => setViewReplyDialog({ open: true, outreach: item })}
                            >
                              <MessageSquare className="h-3 w-3 mr-1" />
                              View
                            </Button>
                          )}
                          {isStale && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                              onClick={() => setFollowUpDialog({ open: true, outreach: item })}
                            >
                              <MailOpen className="h-3 w-3 mr-1" />
                              Follow Up
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {outreach.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-zinc-600">
                      No outreach emails found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Mark Replied Dialog */}
      <Dialog open={replyDialog.open} onOpenChange={(o) => setReplyDialog({ open: o, outreach: null })}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">Mark as Replied</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-zinc-400">
            Mark this email to {replyDialog.outreach?.lead.businessName} as replied?
          </p>
          <DialogFooter>
            <Button variant="ghost" className="text-zinc-400" onClick={() => setReplyDialog({ open: false, outreach: null })}>
              Cancel
            </Button>
            <Button onClick={handleMarkReplied} className="bg-emerald-600 hover:bg-emerald-700">
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Reply Dialog */}
      <Dialog open={viewReplyDialog.open} onOpenChange={(o) => setViewReplyDialog({ open: o, outreach: null })}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">
              Reply from {viewReplyDialog.outreach?.lead.businessName}
            </DialogTitle>
          </DialogHeader>
          {viewReplyDialog.outreach?.replyContent ? (
            <div className="bg-zinc-800/60 rounded-lg p-4 text-sm text-zinc-300 whitespace-pre-wrap">
              {viewReplyDialog.outreach.replyContent}
            </div>
          ) : (
            <p className="text-sm text-zinc-500 italic">No reply content recorded.</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Send Follow-up Dialog */}
      <Dialog open={followUpDialog.open} onOpenChange={(o) => setFollowUpDialog({ open: o, outreach: null })}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">
              Send Follow-up to {followUpDialog.outreach?.lead.businessName}
            </DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="Write your follow-up message..."
            value={followUpBody}
            onChange={(e) => setFollowUpBody(e.target.value)}
            className="bg-zinc-800 border-zinc-700 text-zinc-200 min-h-[120px]"
          />
          <DialogFooter>
            <Button variant="ghost" className="text-zinc-400" onClick={() => setFollowUpDialog({ open: false, outreach: null })}>
              Cancel
            </Button>
            <Button
              onClick={handleSendFollowUp}
              disabled={!followUpBody.trim()}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Send Follow-up
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
