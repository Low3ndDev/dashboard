'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Building2 } from 'lucide-react'

const COLUMNS = [
  'new',
  'auditing',
  'audited',
  'contacted',
  'replied',
  'booked',
  'converted',
  'churned',
] as const

type LeadStatus = (typeof COLUMNS)[number]

interface Lead {
  id: string
  businessName: string
  website: string
  industry: string
  status: string
  contactName: string | null
  auditScore: number | null
  value: number | null
  createdAt: string
  updatedAt: string
  _count?: { audits: number; outreach: number }
}

const statusColors: Record<string, string> = {
  new: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  auditing: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  audited: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  contacted: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  replied: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  booked: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  converted: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  churned: 'bg-red-500/20 text-red-300 border-red-500/30',
}

const statusDotColors: Record<string, string> = {
  new: 'bg-slate-400',
  auditing: 'bg-amber-400',
  audited: 'bg-blue-400',
  contacted: 'bg-cyan-400',
  replied: 'bg-violet-400',
  booked: 'bg-amber-400',
  converted: 'bg-emerald-400',
  churned: 'bg-red-400',
}

function SortableCard({ lead }: { lead: Lead }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
    data: { lead },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-zinc-600 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
            <p className="text-sm font-medium text-zinc-200 truncate">{lead.businessName}</p>
          </div>
          <p className="text-xs text-zinc-500 mb-2 truncate">{lead.industry}</p>
          <div className="flex items-center gap-2 flex-wrap">
            {lead.auditScore !== null && (
              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${lead.auditScore >= 60 ? 'border-emerald-500/30 text-emerald-400' : 'border-red-500/30 text-red-400'}`}>
                {lead.auditScore}/100
              </Badge>
            )}
            {lead._count && (
              <span className="text-[10px] text-zinc-600">
                {lead._count.audits} audits · {lead._count.outreach} emails
              </span>
            )}
          </div>
        </div>
        <button {...attributes} {...listeners} className="text-zinc-600 hover:text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5">
          <GripVertical className="h-4 w-4" />
        </button>
      </div>
      {lead.contactName && (
        <p className="text-[11px] text-zinc-600 mt-2">{lead.contactName}</p>
      )}
      <p className="text-[10px] text-zinc-700 mt-1">
        {formatDistanceToNow(new Date(lead.updatedAt), { addSuffix: true })}
      </p>
    </div>
  )
}

export default function PipelineKanban() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [industryFilter, setIndustryFilter] = useState<string>('all')
  const [industries, setIndustries] = useState<string[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  const fetchLeads = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (industryFilter !== 'all') params.set('industry', industryFilter)
      const res = await fetch(`/api/leads?${params}`)
      const data = await res.json()
      setLeads(data)
      const uniqueIndustries = [...new Set(data.map((l: Lead) => l.industry))].sort()
      setIndustries(uniqueIndustries)
    } catch (err) {
      console.error('Failed to fetch leads', err)
    } finally {
      setLoading(false)
    }
  }, [search, industryFilter])

  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  const getColumnLeads = (status: LeadStatus) =>
    leads.filter((l) => l.status === status)

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over) return

    const leadId = active.id as string
    const lead = leads.find((l) => l.id === leadId)
    if (!lead) return

    // Determine target column
    let newStatus: string | null = null

    // Check if dropped on a column header
    const overColumn = COLUMNS.find((c) => over.id === `column-${c}`)
    if (overColumn) {
      newStatus = overColumn
    } else {
      // Dropped on another lead card
      const targetLead = leads.find((l) => l.id === over.id)
      if (targetLead) {
        newStatus = targetLead.status
      }
    }

    if (newStatus && newStatus !== lead.status) {
      try {
        const res = await fetch(`/api/leads/${leadId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        })
        if (res.ok) {
          toast.success(`Moved ${lead.businessName} to ${newStatus}`)
          fetchLeads()
        } else {
          toast.error('Failed to update lead status')
        }
      } catch {
        toast.error('Failed to update lead status')
      }
    }
  }

  const activeLead = leads.find((l) => l.id === activeId)

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-3">
          <Skeleton className="h-9 w-56 bg-zinc-900 rounded-lg" />
          <Skeleton className="h-9 w-40 bg-zinc-900 rounded-lg" />
        </div>
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-lg bg-zinc-900" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search leads..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-zinc-900 border-zinc-800 text-sm h-9 max-w-xs focus:border-emerald-500/50 focus:ring-emerald-500/20"
        />
        <Select value={industryFilter} onValueChange={setIndustryFilter}>
          <SelectTrigger className="bg-zinc-900 border-zinc-800 text-sm h-9 w-48">
            <SelectValue placeholder="All Industries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Industries</SelectItem>
            {industries.map((ind) => (
              <SelectItem key={ind} value={ind}>
                {ind}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 overflow-x-auto pb-4">
          {COLUMNS.map((status) => {
            const columnLeads = getColumnLeads(status)
            return (
              <div
                key={status}
                id={`column-${status}`}
                className="flex flex-col bg-zinc-900/50 rounded-lg border border-zinc-800 min-h-[200px]"
              >
                {/* Column Header */}
                <div className="flex items-center gap-2 px-3 py-2.5 border-b border-zinc-800">
                  <div className={`w-2 h-2 rounded-full ${statusDotColors[status]}`} />
                  <span className="text-xs font-medium text-zinc-300 capitalize">
                    {status}
                  </span>
                  <Badge
                    variant="secondary"
                    className="text-[10px] bg-zinc-800 text-zinc-400 ml-auto"
                  >
                    {columnLeads.length}
                  </Badge>
                </div>

                {/* Cards */}
                <ScrollArea className="flex-1 p-2">
                  <SortableContext
                    items={columnLeads.map((l) => l.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {columnLeads.map((lead) => (
                        <SortableCard key={lead.id} lead={lead} />
                      ))}
                    </div>
                  </SortableContext>
                </ScrollArea>
              </div>
            )
          })}
        </div>

        <DragOverlay>
          {activeLead ? (
            <div className="bg-zinc-800 border border-emerald-500/30 rounded-lg p-3 shadow-xl shadow-emerald-500/5 w-56">
              <p className="text-sm font-medium text-zinc-200">{activeLead.businessName}</p>
              <p className="text-xs text-zinc-500">{activeLead.industry}</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
