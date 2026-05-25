import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { command } = body

    const cmd = command.toLowerCase()

    // Route based on keywords
    let targetAgent = 'meridian'
    let category = 'default'

    if (cmd.includes('audit') || cmd.includes('scrape') || cmd.includes('score')) {
      targetAgent = 'prysmn'
      category = 'audit'
    } else if (cmd.includes('email') || cmd.includes('follow') || cmd.includes('pipeline') || cmd.includes('onboard')) {
      targetAgent = 'prysmn-lite'
      category = 'outreach'
    } else if (cmd.includes('qa') || cmd.includes('check') || cmd.includes('inspect')) {
      targetAgent = 'qa'
      category = 'qa'
    } else if (cmd.includes('revenue') || cmd.includes('conversion') || cmd.includes('report')) {
      targetAgent = 'board-cfo'
      category = 'summary'
    } else if (cmd.includes('sermon') || cmd.includes('church') || cmd.includes('event')) {
      targetAgent = 'church'
      category = 'default'
    }

    const agent = await db.agent.findFirst({ where: { name: targetAgent } })

    if (agent) {
      await db.agentLog.create({
        data: {
          agentId: agent.id,
          action: 'command_received',
          details: `Command: ${command}`,
          level: 'info',
        },
      })

      await db.agent.update({
        where: { id: agent.id },
        data: { lastActivity: new Date() },
      })
    }

    const responses: Record<string, string> = {
      audit: `Dispatched to Prysmn. Est: 2-3 min. Cost: ~$0.05`,
      outreach: `Dispatched to Prysmn-Lite. Est: 1-2 min. Cost: ~$0.02`,
      qa: `Dispatched to QA. Est: 2-3 min. Cost: ~$0.03`,
      summary: `Dispatched to Board-CFO. Est: 30s. Cost: ~$0.01`,
      default: `Dispatched to ${targetAgent}. Est: 1-5 min. Cost: ~$0.03`,
    }

    const response = responses[category] || responses.default

    return NextResponse.json({
      success: true,
      agent: targetAgent,
      command,
      response,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process command' }, { status: 500 })
  }
}
