'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Terminal, Send, Sparkles } from 'lucide-react'

interface AgentOption {
  id: string
  name: string
  profile: string
  role: string
  status: string
}

interface CommandMessage {
  id: string
  type: 'command' | 'response' | 'system'
  text: string
  agent?: string
  timestamp: string
}

const QUICK_COMMANDS = [
  { label: 'Audit', command: 'audit https://example.com' },
  { label: 'Pipeline', command: 'show pipeline status' },
  { label: 'Follow Up', command: 'send follow-up to leads waiting 7+ days' },
  { label: 'QA', command: 'run QA check on latest demo' },
  { label: 'Report', command: 'generate revenue report' },
]

const agentEmojis: Record<string, string> = {
  meridian: '🧠',
  prysmn: '🔍',
  'prysmn-lite': '⚡',
  qa: '🛡️',
  'board-cfo': '💰',
  church: '⛪',
}

export default function CommandCenter() {
  const [agents, setAgents] = useState<AgentOption[]>([])
  const [selectedAgent, setSelectedAgent] = useState('meridian')
  const [commandInput, setCommandInput] = useState('')
  const [messages, setMessages] = useState<CommandMessage[]>([
    {
      id: '0',
      type: 'system',
      text: 'Hermes Command Center v1.0 — Type a command or select a quick action. Default agent: Meridian 🧠',
      timestamp: new Date().toISOString(),
    },
  ])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function fetchAgents() {
      try {
        const res = await fetch('/api/agents')
        const data = await res.json()
        setAgents(
          data.map((a: { id: string; name: string; profile: string; role: string; status: string }) => ({
            id: a.id,
            name: a.name,
            profile: a.profile,
            role: a.role,
            status: a.status,
          }))
        )
      } catch (err) {
        console.error('Failed to fetch agents', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAgents()
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (commandText?: string) => {
    const text = commandText || commandInput.trim()
    if (!text || sending) return

    setSending(true)
    const cmdMessage: CommandMessage = {
      id: Date.now().toString(),
      type: 'command',
      text: `> ${text}`,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, cmdMessage])
    setCommandInput('')

    try {
      const res = await fetch('/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: text }),
      })
      const data = await res.json()

      const responseMessage: CommandMessage = {
        id: (Date.now() + 1).toString(),
        type: 'response',
        text: data.response || 'Command processed.',
        agent: data.agent,
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, responseMessage])
    } catch {
      const errorMessage: CommandMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        text: '✗ Failed to dispatch command. Please try again.',
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Skeleton className="h-[500px] rounded-lg bg-zinc-900" />
        <Skeleton className="h-[500px] rounded-lg bg-zinc-900 lg:col-span-2" />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Left Panel - Agent Selection */}
      <Card className="bg-zinc-900 border-zinc-800 h-[500px] lg:h-auto">
        <CardContent className="p-4 h-full flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-medium text-zinc-300">Agent Selection</h3>
          </div>

          <RadioGroup
            value={selectedAgent}
            onValueChange={setSelectedAgent}
            className="space-y-1 mb-4"
          >
            {agents.map((agent) => (
              <div key={agent.id} className="flex items-center gap-2">
                <RadioGroupItem value={agent.name} id={agent.name} className="border-zinc-600" />
                <Label
                  htmlFor={agent.name}
                  className="flex items-center gap-2 cursor-pointer text-sm text-zinc-300"
                >
                  <span>{agentEmojis[agent.profile] || '🤖'}</span>
                  <span className="capitalize">{agent.name}</span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      agent.status === 'idle'
                        ? 'border-emerald-500/30 text-emerald-400'
                        : agent.status === 'running'
                          ? 'border-amber-500/30 text-amber-400'
                          : 'border-zinc-500/30 text-zinc-400'
                    }`}
                  >
                    {agent.status}
                  </Badge>
                </Label>
              </div>
            ))}
          </RadioGroup>

          {/* Quick Commands */}
          <div className="mt-auto">
            <p className="text-[10px] text-zinc-600 uppercase tracking-wider mb-2">
              Quick Commands
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_COMMANDS.map((qc) => (
                <Button
                  key={qc.label}
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px] border-zinc-700 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/5"
                  onClick={() => handleSend(qc.command)}
                >
                  {qc.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Right Panel - Terminal */}
      <Card className="bg-zinc-950 border-zinc-800 lg:col-span-2 h-[500px] lg:h-auto flex flex-col">
        <CardContent className="p-0 flex-1 flex flex-col min-h-0">
          {/* Terminal Header */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-zinc-800">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span className="text-xs text-zinc-500 font-mono">
              hermes ~ command-center
            </span>
            <div className="flex items-center gap-1 ml-auto">
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-2 font-mono text-sm">
              {messages.map((msg) => (
                <div key={msg.id}>
                  {msg.type === 'command' && (
                    <div className="text-emerald-400">
                      <span className="text-zinc-600 text-xs mr-2">
                        {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                      </span>
                      {msg.text}
                    </div>
                  )}
                  {msg.type === 'response' && (
                    <div className="text-zinc-300">
                      <span className="text-zinc-600 text-xs mr-2">
                        {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                      </span>
                      {msg.agent && (
                        <span className="text-emerald-500 mr-2">
                          [{agentEmojis[msg.agent] || ''} {msg.agent}]
                        </span>
                      )}
                      {msg.text}
                    </div>
                  )}
                  {msg.type === 'system' && (
                    <div className="text-zinc-600 text-xs italic">{msg.text}</div>
                  )}
                </div>
              ))}
              {sending && (
                <div className="text-zinc-600 animate-pulse">Processing...</div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="border-t border-zinc-800 p-3">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-mono text-sm">$</span>
              <Input
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend()
                }}
                placeholder="Type a command..."
                className="flex-1 bg-transparent border-none text-emerald-400 font-mono text-sm placeholder:text-zinc-700 focus-visible:ring-0 h-8 p-0"
                disabled={sending}
              />
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-zinc-500 hover:text-emerald-400"
                onClick={() => handleSend()}
                disabled={sending || !commandInput.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
