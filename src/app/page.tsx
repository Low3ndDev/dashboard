// Hermes Agentic OS Dashboard
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard,
  Kanban,
  Bot,
  ClipboardCheck,
  Send,
  DollarSign,
  ShieldCheck,
  Terminal,
  Menu,
  X,
  Search,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import DashboardHome from '@/components/dashboard/DashboardHome'
import PipelineKanban from '@/components/dashboard/PipelineKanban'
import AgentsView from '@/components/dashboard/AgentsView'
import AuditsView from '@/components/dashboard/AuditsView'
import OutreachView from '@/components/dashboard/OutreachView'
import CFOView from '@/components/dashboard/CFOView'
import QAView from '@/components/dashboard/QAView'
import CommandCenter from '@/components/dashboard/CommandCenter'

type ViewId =
  | 'overview'
  | 'pipeline'
  | 'agents'
  | 'audits'
  | 'outreach'
  | 'cfo'
  | 'qa'
  | 'command'

interface NavItem {
  id: ViewId
  label: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'pipeline', label: 'Pipeline', icon: <Kanban className="h-4 w-4" /> },
  { id: 'agents', label: 'Agents', icon: <Bot className="h-4 w-4" /> },
  { id: 'audits', label: 'Audits', icon: <ClipboardCheck className="h-4 w-4" /> },
  { id: 'outreach', label: 'Outreach', icon: <Send className="h-4 w-4" /> },
  { id: 'cfo', label: 'CFO', icon: <DollarSign className="h-4 w-4" /> },
  { id: 'qa', label: 'QA', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'command', label: 'Command', icon: <Terminal className="h-4 w-4" /> },
]

export default function Home() {
  const [activeView, setActiveView] = useState<ViewId>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleNavClick = useCallback((id: ViewId) => {
    setActiveView(id)
    setSidebarOpen(false)
  }, [])

  const renderView = () => {
    switch (activeView) {
      case 'overview':
        return <DashboardHome />
      case 'pipeline':
        return <PipelineKanban />
      case 'agents':
        return <AgentsView />
      case 'audits':
        return <AuditsView />
      case 'outreach':
        return <OutreachView />
      case 'cfo':
        return <CFOView />
      case 'qa':
        return <QAView />
      case 'command':
        return <CommandCenter />
      default:
        return <DashboardHome />
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-60 bg-zinc-900 border-r border-zinc-800 flex flex-col transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center gap-3 px-4 py-5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-zinc-100 tracking-tight">Hermes</h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Agentic OS</p>
          </div>
        </div>

        <Separator className="bg-zinc-800" />

        <ScrollArea className="flex-1 py-2">
          <nav className="flex flex-col gap-0.5 px-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors w-full text-left',
                  activeView === item.id
                    ? 'bg-emerald-500/10 text-emerald-400 font-medium'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                )}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </ScrollArea>

        <div className="px-4 py-3 border-t border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-zinc-500">All systems live</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 h-14 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 flex items-center px-4 lg:px-6 gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-zinc-400 hover:text-zinc-100"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <span className="font-medium text-zinc-200">
              {navItems.find((n) => n.id === activeView)?.label}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-56 bg-zinc-900 border-zinc-800 text-sm h-9 pl-9 focus:border-emerald-500/50 focus:ring-emerald-500/20"
              />
            </div>
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400">
              H
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {renderView()}
        </main>
      </div>
    </div>
  )
}
