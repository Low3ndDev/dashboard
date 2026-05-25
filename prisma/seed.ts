import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

const STATUSES = ['new', 'auditing', 'audited', 'contacted', 'replied', 'booked', 'converted', 'churned'] as const

const agents = [
  {
    name: 'Meridian', profile: 'meridian', role: 'Orchestrator',
    model: 'deepseek/deepseek-v4-flash:free', provider: 'Nous Portal',
    costPerUse: null, channelName: '#meridian', channelId: '1508315736656052304',
    status: 'idle', uptimeMinutes: 1440,
  },
  {
    name: 'Prysmn', profile: 'prysmn', role: 'Lead Auditor',
    model: 'nemotron-3-super-120b', provider: 'OpenRouter',
    costPerUse: 0.05, channelName: '#prysmn', channelId: '1508315736656052304',
    status: 'idle', uptimeMinutes: 2880,
  },
  {
    name: 'Prysmn (Ops)', profile: 'prysmn-lite', role: 'Operations Agent',
    model: 'deepseek/deepseek-v4-flash:free', provider: 'OpenRouter',
    costPerUse: null, channelName: null, channelId: null,
    status: 'idle', uptimeMinutes: 720,
  },
  {
    name: 'QA', profile: 'qa', role: 'QA Inspector',
    model: 'deepseek/deepseek-v4-flash:free', provider: 'Nous Portal',
    costPerUse: null, channelName: null, channelId: null,
    status: 'idle', uptimeMinutes: 360,
  },
  {
    name: 'CFO', profile: 'board-cfo', role: 'Financial Analyst',
    model: 'deepseek/deepseek-v4-flash:free', provider: 'OpenRouter',
    costPerUse: null, channelName: null, channelId: null,
    status: 'idle', uptimeMinutes: 1440,
  },
  {
    name: 'Church', profile: 'church', role: 'Ministry Assistant',
    model: 'deepseek/deepseek-v4-flash:free', provider: 'Nous Portal',
    costPerUse: null, channelName: '#church', channelId: '1508142527784681522',
    status: 'idle', uptimeMinutes: 4320,
  },
]

const leads = [
  // 3 NEW
  { businessName: 'Bright Spark Electrical', website: 'https://brightsparkelectrical.com.au', industry: 'Electrical', status: 'new', contactName: 'Tom Bright', contactEmail: 'tom@brightspark.com.au', phone: '0412 345 678', source: 'google_maps', notes: 'Found on Google Maps - 4.8 stars, 23 reviews. No professional website (Facebook page only).' },
  { businessName: 'Sunrise Plumbing Co', website: 'https://sunriseplumbing.com.au', industry: 'Plumbing', status: 'new', contactName: 'Dave Chen', contactEmail: 'info@sunriseplumbing.com.au', phone: '0423 111 444', source: 'google_maps', notes: 'Top-rated plumber in Western Sydney. Has a basic WordPress site from 2019.' },
  { businessName: 'ProClean Commercial', website: 'https://procleancommercial.com.au', industry: 'Cleaning', status: 'new', contactName: 'Lisa Tran', contactEmail: 'lisa@procleancommercial.com.au', phone: '0433 222 555', source: 'web_search', notes: 'Commercial cleaning. Outdated single-page site. Good Google reviews.' },

  // 1 AUDITING
  { businessName: 'Ace Bricklaying', website: 'https://acebricklaying.com.au', industry: 'Landscaping', status: 'auditing', contactName: 'Marco Rossi', contactEmail: 'marco@acebrick.com.au', phone: '0444 555 666', source: 'yellow_pages', notes: 'Bricklaying and landscaping. Currently being audited.' },

  // 5 AUDITED
  { businessName: 'Frost Air Conditioning', website: 'https://frostair.com.au', industry: 'HVAC', status: 'audited', contactName: 'Mike Frost', contactEmail: 'mike@frostair.com.au', phone: '0400 111 222', auditScore: 52, source: 'manual', notes: 'Good candidate. Family-run business, 15 years. Poor website but great Google reviews. Set for outreach.', auditFindings: JSON.stringify([
    { category: 'Mobile', score: 30, issues: [{ problem: 'No responsive design', impact: 'Loses 40% of mobile visitors', fix: 'Implement CSS media queries' }] },
    { category: 'Speed', score: 45, issues: [{ problem: 'Images not optimized', impact: '7s load time', fix: 'Compress images, add lazy loading' }] },
    { category: 'SEO', score: 40, issues: [{ problem: 'No meta descriptions', impact: 'Poor Google ranking', fix: 'Add meta tags to all pages' }] },
    { category: 'Social', score: 60, issues: [{ problem: 'No social media links', impact: 'Hard to verify credibility', fix: 'Add FB and Insta links' }] },
  ]) },
  { businessName: 'Hero Plumbing Services', website: 'https://heroplumbing.com.au', industry: 'Plumbing', status: 'audited', contactName: 'James Hero', contactEmail: 'james@heroplumbing.com.au', phone: '0411 222 333', auditScore: 71, source: 'google_maps', notes: 'Solid audit score. Good outreach candidate.', auditFindings: JSON.stringify([
    { category: 'Mobile', score: 80, issues: [{ problem: 'Partial responsive', impact: 'Some elements overflow on mobile', fix: 'Fix media query breakpoints' }] },
    { category: 'Speed', score: 65, issues: [{ problem: 'Large hero image', impact: '4s load time', fix: 'Compress and lazy-load hero' }] },
    { category: 'SEO', score: 70, issues: [{ problem: 'Missing alt text on images', impact: 'Accessibility and SEO penalty', fix: 'Add descriptive alt text' }] },
    { category: 'Social', score: 50, issues: [{ problem: 'Broken Instagram link', impact: 'Social proof gap', fix: 'Update Instagram URL' }] },
  ]) },
  { businessName: 'Greenleaf Landscaping', website: 'https://greenleaflandscaping.com.au', industry: 'Landscaping', status: 'audited', contactName: 'Sarah Greenleaf', contactEmail: 'sarah@greenleaf.com.au', phone: '0422 333 444', auditScore: 78, source: 'referral', notes: 'Strong score. Referral from existing contact.', auditFindings: JSON.stringify([
    { category: 'Mobile', score: 85, issues: [{ problem: 'Text too small on mobile', impact: 'Poor readability', fix: 'Increase font size to 16px min' }] },
    { category: 'Speed', score: 70, issues: [] },
    { category: 'SEO', score: 75, issues: [{ problem: 'No blog content', impact: 'Missing organic traffic', fix: 'Add monthly blog posts' }] },
    { category: 'Social', score: 60, issues: [{ problem: 'No Google Business link', impact: 'Local SEO weakness', fix: 'Add Google Business profile link' }] },
  ]) },
  { businessName: 'Drain Masters', website: 'https://drainmasters.com.au', industry: 'Plumbing', status: 'audited', contactName: 'Paul Drain', contactEmail: 'paul@drainmasters.com.au', phone: '0455 666 777', auditScore: 45, source: 'google_maps', notes: 'Low score but high potential. Emergency plumber with 200+ reviews.', auditFindings: JSON.stringify([
    { category: 'Mobile', score: 25, issues: [{ problem: 'Desktop-only layout', impact: 'Unusable on phones', fix: 'Full responsive rebuild' }] },
    { category: 'Speed', score: 35, issues: [{ problem: 'Unoptimized images and no caching', impact: '8s load time', fix: 'Compress images, enable caching' }] },
    { category: 'SEO', score: 55, issues: [] },
    { category: 'Social', score: 40, issues: [{ problem: 'No social presence', impact: 'No social proof', fix: 'Create FB page' }] },
  ]) },
  { businessName: 'CoolBreeze HVAC', website: 'https://coolbreezehvac.com.au', industry: 'HVAC', status: 'audited', contactName: 'Nathan Cool', contactEmail: 'nathan@coolbreeze.com.au', phone: '0466 777 888', auditScore: 63, source: 'web_search', notes: 'Mid-range score. Decent outreach candidate.', auditFindings: JSON.stringify([
    { category: 'Mobile', score: 60, issues: [{ problem: 'Responsive but slow', impact: 'High bounce rate', fix: 'Optimize CSS' }] },
    { category: 'Speed', score: 55, issues: [] },
    { category: 'SEO', score: 70, issues: [] },
    { category: 'Social', score: 50, issues: [] },
  ]) },

  // 3 CONTACTED
  { businessName: 'Precision Electrical', website: 'https://precisionelectrical.com.au', industry: 'Electrical', status: 'contacted', contactName: 'Alex Precision', contactEmail: 'alex@precisionelec.com.au', phone: '0477 888 999', auditScore: 58, source: 'google_maps', notes: 'Email sent (Direct variation). Awaiting reply.' },
  { businessName: 'Sydney Sparky', website: 'https://sydneysparky.com.au', industry: 'Electrical', status: 'contacted', contactName: 'Ben Sparks', contactEmail: 'ben@sydneysparky.com.au', phone: '0488 999 000', auditScore: 66, source: 'yellow_pages', notes: 'Email sent (Results-Focused variation). Awaiting reply.' },
  { businessName: 'Total Clean Solutions', website: 'https://totalclean.com.au', industry: 'Cleaning', status: 'contacted', contactName: 'Rachel Clean', contactEmail: 'rachel@totalclean.com.au', phone: '0499 000 111', auditScore: 72, source: 'referral', notes: 'Email sent (Short-and-Punchy variation). Opened but no reply yet.' },

  // 2 REPLIED
  { businessName: 'Aussie Plumbing Pros', website: 'https://aussieplumbingpros.com.au', industry: 'Plumbing', status: 'replied', contactName: 'Steve Aussie', contactEmail: 'steve@aussieplumbing.com.au', phone: '0400 123 456', auditScore: 68, source: 'google_maps', notes: 'Replied interested. Wants to see a demo site. Call being scheduled.' },
  { businessName: 'Sparkrite Electrical', website: 'https://sparkrite.com.au', industry: 'Electrical', status: 'replied', contactName: 'Chris Sparkrite', contactEmail: 'chris@sparkrite.com.au', phone: '0411 222 333', auditScore: 74, source: 'manual', notes: 'Replied positively. Asking about pricing. Demo scheduled for next week.' },

  // 1 BOOKED
  { businessName: 'AllStar HVAC Services', website: 'https://allstarhvac.com.au', industry: 'HVAC', status: 'booked', contactName: 'Mitch AllStar', contactEmail: 'mitch@allstarhvac.com.au', phone: '0422 333 444', auditScore: 70, source: 'referral', notes: 'Demo call booked for 28 May. Showcasing demo site.' },

  // 1 CONVERTED (AUD 897/month)
  { businessName: 'Greenleaf Landscaping', website: 'https://greenleaflandscaping.com.au', industry: 'Landscaping', status: 'converted', contactName: 'Sarah Greenleaf', contactEmail: 'sarah@greenleaf.com.au', phone: '0422 333 444', auditScore: 78, source: 'referral', value: 897, notes: 'Signed monthly package. Onboarding started 24 May.' },

  // 1 CHURNED
  { businessName: 'Budget Drainage Co', website: 'https://budgetdrainage.com.au', industry: 'Plumbing', status: 'churned', contactName: 'Gary Budget', contactEmail: 'gary@budgetdrainage.com.au', phone: '0433 444 555', auditScore: 35, source: 'yellow_pages', notes: 'Not interested. Already has a web developer friend. Closed.' },
]

const frostAirLeadId = 'frost-air-lead-id'
const heroPlumbLeadId = 'hero-plumb-lead-id'
const greenleafLeadId = 'greenleaf-lead-id'
const aussiePlumbLeadId = 'aussie-plumb-lead-id'
const sparkriteLeadId = 'sparkrite-lead-id'
const allstarLeadId = 'allstar-lead-id'
const precisionLeadId = 'precision-lead-id'

const auditData = [
  { leadIdx: 4, score: 52, buildPrompt: 'Build a modern, mobile-responsive demo site for Frost Air Conditioning. Use emerald and white theme. Include services section, testimonials, contact form, and call-to-action. Highlight 15 years experience, 24/7 emergency service, and licensed technicians.', vaultPath: 'prysmn/audits/frost-air-conditioning.md' },
  { leadIdx: 5, score: 71, buildPrompt: 'Build a professional plumbing website for Hero Plumbing Services. Blue and white theme. Emergency call-out banner, service areas, online booking, reviews section.', vaultPath: 'prysmn/audits/hero-plumbing-services.md' },
  { leadIdx: 6, score: 78, buildPrompt: 'Build a lush green landscaping website for Greenleaf Landscaping. Nature-inspired palette. Portfolio gallery, seasonal tips blog, free quote form, before/after slider.', vaultPath: 'prysmn/audits/greenleaf-landscaping.md' },
  { leadIdx: 7, score: 45, buildPrompt: 'Build an emergency-focused plumbing site for Drain Masters. Dark blue + orange accent. 24/7 hotline banner, service list, service areas map, testimonials.', vaultPath: 'prysmn/audits/drain-masters.md' },
  { leadIdx: 8, score: 63, buildPrompt: 'Build a clean HVAC website for CoolBreeze HVAC. Light blue theme. Services grid, maintenance plans, team section, contact form with scheduling.', vaultPath: 'prysmn/audits/coolbreeze-hvac.md' },
  { leadIdx: 9, score: 58, buildPrompt: 'Build a sparky electrical website for Precision Electrical. Yellow and dark theme. Residential/commercial split, safety certifications, emergency banner.', vaultPath: 'prysmn/audits/precision-electrical.md' },
  { leadIdx: 10, score: 66, buildPrompt: 'Build a bright electrical website for Sydney Sparky. Blue and white. Service list, suburb coverage, online booking, reviews.', vaultPath: 'prysmn/audits/sydney-sparky.md' },
  { leadIdx: 11, score: 72, buildPrompt: 'Build a professional cleaning website for Total Clean Solutions. Teal and white. Services list, commercial/residential, quote request form.', vaultPath: 'prysmn/audits/total-clean-solutions.md' },
]

const outreachData = [
  // Frost Air
  { leadIdx: 4, variation: 'Direct', subject: 'Quick question about your website', status: 'sent', sentDaysAgo: 1 },
  { leadIdx: 4, variation: 'Results-Focused', subject: 'Your competitors are getting more calls', status: 'opened', sentDaysAgo: 0 },
  // Hero Plumbing
  { leadIdx: 5, variation: 'Direct', subject: 'Website audit for Hero Plumbing', status: 'sent', sentDaysAgo: 3 },
  // Greenleaf (converted)
  { leadIdx: 6, variation: 'Short-and-Punchy', subject: 'Better website = more landscaping jobs', status: 'replied', replyContent: 'Yes I am interested. What does this cost?', sentDaysAgo: 7 },
  { leadIdx: 6, variation: 'Follow-up', subject: 'Re: Better website = more landscaping jobs', status: 'replied', replyContent: 'Lets do the monthly plan', sentDaysAgo: 5, followUpSent: true },
  // Precision
  { leadIdx: 9, variation: 'Direct', subject: 'Your website is losing you customers', status: 'sent', sentDaysAgo: 2 },
  // Sydney Sparky
  { leadIdx: 10, variation: 'Results-Focused', subject: 'How Precision Electrical gets more calls', status: 'sent', sentDaysAgo: 4 },
  // Total Clean
  { leadIdx: 11, variation: 'Short-and-Punchy', subject: 'Quick win for Total Clean', status: 'opened', sentDaysAgo: 1 },
  // Aussie Plumbing (replied)
  { leadIdx: 12, variation: 'Direct', subject: 'Free website audit for Aussie Plumbing', status: 'replied', replyContent: 'Thanks for reaching out, I am interested in a demo. Can you show me what you can do?', sentDaysAgo: 3 },
  // Sparkrite (replied)
  { leadIdx: 13, variation: 'Results-Focused', subject: 'Electricians who upgraded their websites saw 3x more calls', status: 'replied', replyContent: 'How much does the monthly plan cost? Do you also do SEO?', sentDaysAgo: 2 },
  // Drain Masters
  { leadIdx: 7, variation: 'Direct', subject: 'Emergency plumber websites need to work on mobile', status: 'sent', sentDaysAgo: 2 },
  // CoolBreeze
  { leadIdx: 8, variation: 'Results-Focused', subject: 'Your HVAC website could convert more visitors', status: 'sent', sentDaysAgo: 1 },
]

const qaData = [
  {
    leadIdx: 4, businessName: 'Frost Air Conditioning', demoUrl: 'https://demos.prysmn.com/frost-air', overallScore: 92, status: 'review',
    checklist: [
      { item: 'Page loads', status: 'passed', notes: 'Loaded in 1.2s' },
      { item: 'Load speed (<3s hero)', status: 'passed', notes: 'Hero loads in 0.8s' },
      { item: 'No dev branding', status: 'passed', notes: '' },
      { item: 'Demo indicator badge', status: 'passed', notes: '' },
      { item: 'Phone numbers match', status: 'passed', notes: '0400 111 222' },
      { item: 'Email addresses match', status: 'passed', notes: '' },
      { item: 'Counter animations', status: 'passed', notes: '3 counters animate on scroll' },
      { item: 'Testimonials (full names + suburbs)', status: 'passed', notes: '3 testimonials with full details' },
      { item: 'Contact form submits', status: 'passed', notes: 'Tested successfully' },
      { item: 'All links working', status: 'passed', notes: 'All 12 links checked' },
      { item: 'Mobile viewport', status: 'failed', notes: 'Horizontal scroll on 375px' },
    ],
    notes: 'Fix mobile viewport and re-check'
  },
  {
    leadIdx: 5, businessName: 'Hero Plumbing Services', demoUrl: 'https://demos.prysmn.com/hero-plumbing', overallScore: 100, status: 'passed',
    checklist: [
      { item: 'Page loads', status: 'passed', notes: '0.9s' },
      { item: 'Load speed (<3s hero)', status: 'passed', notes: '0.6s' },
      { item: 'No dev branding', status: 'passed', notes: '' },
      { item: 'Demo indicator badge', status: 'passed', notes: '' },
      { item: 'Phone numbers match', status: 'passed', notes: '0411 222 333' },
      { item: 'Email addresses match', status: 'passed', notes: '' },
      { item: 'Counter animations', status: 'passed', notes: '' },
      { item: 'Testimonials (full names + suburbs)', status: 'passed', notes: '5 testimonials' },
      { item: 'Contact form submits', status: 'passed', notes: '' },
      { item: 'All links working', status: 'passed', notes: '' },
      { item: 'Mobile viewport', status: 'passed', notes: 'Perfect at all sizes' },
    ],
    notes: ''
  },
  {
    leadIdx: 6, businessName: 'Greenleaf Landscaping', demoUrl: 'https://demos.prysmn.com/greenleaf-landscaping', overallScore: 96, status: 'passed',
    checklist: [
      { item: 'Page loads', status: 'passed', notes: '1.0s' },
      { item: 'Load speed (<3s hero)', status: 'passed', notes: '' },
      { item: 'No dev branding', status: 'passed', notes: '' },
      { item: 'Demo indicator badge', status: 'passed', notes: '' },
      { item: 'Phone numbers match', status: 'passed', notes: '' },
      { item: 'Email addresses match', status: 'passed', notes: '' },
      { item: 'Counter animations', status: 'passed', notes: '' },
      { item: 'Testimonials (full names + suburbs)', status: 'passed', notes: '' },
      { item: 'Contact form submits', status: 'passed', notes: '' },
      { item: 'All links working', status: 'passed', notes: '' },
      { item: 'Mobile viewport', status: 'passed', notes: '' },
    ],
    notes: 'Minor: gallery images could be higher res'
  },
]

const onboardingData = [
  {
    leadIdx: 6, packageType: 'monthly', currentPhase: 2, totalPhases: 7, status: 'in_progress',
    stepProgress: [
      { phase: 0, step: 1, name: 'Send welcome email', status: 'completed', completedAt: '2026-05-24' },
      { phase: 1, step: 1, name: 'Create GHL sub-account', status: 'completed', completedAt: '2026-05-24' },
      { phase: 1, step: 2, name: 'Import contacts to GHL', status: 'completed', completedAt: '2026-05-25' },
      { phase: 2, step: 1, name: 'Deploy live website', status: 'in_progress', completedAt: null },
      { phase: 2, step: 2, name: 'Configure domain DNS', status: 'pending', completedAt: null },
      { phase: 3, step: 1, name: 'Setup Google Business', status: 'pending', completedAt: null },
      { phase: 4, step: 1, name: 'Create social profiles', status: 'pending', completedAt: null },
      { phase: 5, step: 1, name: 'Final review meeting', status: 'pending', completedAt: null },
      { phase: 6, step: 1, name: 'Go live launch', status: 'pending', completedAt: null },
    ],
  },
]

const metricsData = [
  { date: '2026-05-12', leadsSourced: 3, leadsAudited: 0, outreachSent: 0, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0 },
  { date: '2026-05-13', leadsSourced: 2, leadsAudited: 3, outreachSent: 0, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.15 },
  { date: '2026-05-14', leadsSourced: 1, leadsAudited: 2, outreachSent: 2, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.10 },
  { date: '2026-05-15', leadsSourced: 0, leadsAudited: 1, outreachSent: 1, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.05 },
  { date: '2026-05-16', leadsSourced: 2, leadsAudited: 0, outreachSent: 1, repliesReceived: 1, conversions: 0, revenue: 0, costs: 0 },
  { date: '2026-05-17', leadsSourced: 1, leadsAudited: 2, outreachSent: 2, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.10 },
  { date: '2026-05-18', leadsSourced: 0, leadsAudited: 1, outreachSent: 0, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.05 },
  { date: '2026-05-19', leadsSourced: 2, leadsAudited: 1, outreachSent: 1, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.05 },
  { date: '2026-05-20', leadsSourced: 1, leadsAudited: 1, outreachSent: 2, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.05 },
  { date: '2026-05-21', leadsSourced: 2, leadsAudited: 2, outreachSent: 1, repliesReceived: 1, conversions: 0, revenue: 0, costs: 0.10 },
  { date: '2026-05-22', leadsSourced: 1, leadsAudited: 0, outreachSent: 1, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0 },
  { date: '2026-05-23', leadsSourced: 2, leadsAudited: 2, outreachSent: 2, repliesReceived: 1, conversions: 0, revenue: 0, costs: 0.10 },
  { date: '2026-05-24', leadsSourced: 1, leadsAudited: 1, outreachSent: 1, repliesReceived: 0, conversions: 0, revenue: 0, costs: 0.05 },
  { date: '2026-05-25', leadsSourced: 2, leadsAudited: 2, outreachSent: 1, repliesReceived: 0, conversions: 1, revenue: 897, costs: 0.10 },
]

async function main() {
  console.log('Seeding database...')

  // Clean existing data
  await db.agentLog.deleteMany()
  await db.onboarding.deleteMany()
  await db.qAReport.deleteMany()
  await db.outreach.deleteMany()
  await db.audit.deleteMany()
  await db.metric.deleteMany()
  await db.lead.deleteMany()
  await db.agent.deleteMany()

  // Seed agents
  console.log('  Creating agents...')
  const seededAgents = {}
  for (const agent of agents) {
    const created = await db.agent.create({ data: agent })
    seededAgents[agent.profile] = created
  }

  // Seed leads
  console.log('  Creating leads...')
  const seededLeads = []
  for (const lead of leads) {
    const created = await db.lead.create({ data: lead })
    seededLeads.push(created)
  }

  // Helper to get lead by business name
  const getLead = (name: string) => seededLeads.find(l => l.businessName === name)!
  const getAgent = (profile: string) => seededAgents[profile]

  // Seed audits
  console.log('  Creating audits...')
  for (const a of auditData) {
    const lead = seededLeads[a.leadIdx]
    const findings = lead.auditFindings || '[]'
    await db.audit.create({
      data: {
        leadId: lead.id,
        score: a.score,
        findings: findings,
        buildPrompt: a.buildPrompt,
        vaultPath: a.vaultPath,
        status: 'completed',
        completedAt: new Date(Date.now() - Math.random() * 5 * 86400000),
      }
    })
  }

  // Seed outreach
  console.log('  Creating outreach...')
  for (const o of outreachData) {
    const lead = seededLeads[o.leadIdx]
    await db.outreach.create({
      data: {
        leadId: lead.id,
        variation: o.variation,
        subject: o.subject,
        body: `Hi ${lead.contactName},\n\nI noticed your website at ${lead.website} could use some improvements. I've put together a free audit showing how you could get more leads.\n\nWould you like to see it?\n\nBest regards,\nJohn\nPrysmn Digital`,
        sentAt: new Date(Date.now() - o.sentDaysAgo * 86400000),
        opened: o.status === 'opened' || o.status === 'replied',
        replied: o.status === 'replied',
        replyContent: o.replyContent || null,
        status: o.status,
        followUpSent: o.followUpSent || false,
        followUpAt: o.followUpSent ? new Date(Date.now() - (o.sentDaysAgo - 1) * 86400000) : null,
        followUpBody: o.followUpSent ? `Hi ${lead.contactName},\n\nJust following up on my previous email. Would love to show you what we can do for ${lead.businessName}.\n\nBest,\nJohn` : null,
      }
    })
  }

  // Seed QA reports
  console.log('  Creating QA reports...')
  for (const q of qaData) {
    const lead = seededLeads[q.leadIdx]
    await db.qAReport.create({
      data: {
        leadId: lead.id,
        businessName: q.businessName,
        demoUrl: q.demoUrl,
        overallScore: q.overallScore,
        checklistJson: JSON.stringify(q.checklist),
        notes: q.notes,
        status: q.status,
        createdAt: new Date(Date.now() - Math.random() * 3 * 86400000),
      }
    })
  }

  // Seed onboarding
  console.log('  Creating onboarding...')
  for (const o of onboardingData) {
    const lead = seededLeads[o.leadIdx]
    const slaDeadline = new Date(lead.createdAt)
    slaDeadline.setDate(slaDeadline.getDate() + 7)
    await db.onboarding.create({
      data: {
        leadId: lead.id,
        packageType: o.packageType,
        currentPhase: o.currentPhase,
        totalPhases: o.totalPhases,
        stepProgress: JSON.stringify(o.stepProgress),
        status: o.status,
        slaDeadline,
      }
    })
  }

  // Seed metrics
  console.log('  Creating metrics...')
  for (const m of metricsData) {
    await db.metric.create({ data: m })
  }

  // Seed activity logs
  console.log('  Creating activity logs...')
  const logEntries = [
    // Meridian
    { agentProfile: 'meridian', action: 'lead_sourced', details: 'Sourced Bright Spark Electrical from Google Maps', level: 'info' },
    { agentProfile: 'meridian', action: 'lead_sourced', details: 'Sourced Sunrise Plumbing Co from Google Maps', level: 'info' },
    { agentProfile: 'meridian', action: 'task_dispatched', details: 'Dispatched audit of frostair.com.au to Prysmn (paid model)', level: 'info' },
    { agentProfile: 'meridian', action: 'task_dispatched', details: 'Dispatched audit of heroplumbing.com.au to Prysmn (paid model)', level: 'info' },
    { agentProfile: 'meridian', action: 'lead_sourced', details: 'Sourced ProClean Commercial from web search', level: 'info' },
    { agentProfile: 'meridian', action: 'task_dispatched', details: 'Dispatched audit of drainmasters.com.au to Prysmn (paid model)', level: 'info' },
    { agentProfile: 'meridian', action: 'lead_status_updated', details: 'Greenleaf Landscaping moved to converted', level: 'success' },
    // Prysmn
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited frostair.com.au - score 52/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited heroplumbing.com.au - score 71/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited greenleaflandscaping.com.au - score 78/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited drainmasters.com.au - score 45/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited coolbreezehvac.com.au - score 63/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited precisionelectrical.com.au - score 58/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited sydneysparky.com.au - score 66/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited totalclean.com.au - score 72/100', level: 'success' },
    { agentProfile: 'prysmn', action: 'audit_completed', details: 'Audited allstarhvac.com.au - score 70/100', level: 'success' },
    // Prysmn (Ops)
    { agentProfile: 'prysmn-lite', action: 'email_drafted', details: 'Drafted Direct variation email for Frost Air Conditioning', level: 'info' },
    { agentProfile: 'prysmn-lite', action: 'email_drafted', details: 'Drafted Results-Focused email for Hero Plumbing', level: 'info' },
    { agentProfile: 'prysmn-lite', action: 'email_drafted', details: 'Drafted Short-and-Punchy email for Greenleaf Landscaping', level: 'info' },
    { agentProfile: 'prysmn-lite', action: 'follow_up_generated', details: 'Generated follow-up for Frost Air (variation 2)', level: 'info' },
    { agentProfile: 'prysmn-lite', action: 'call_prep_done', details: 'Call prep completed for Aussie Plumbing Pros', level: 'info' },
    { agentProfile: 'prysmn-lite', action: 'call_prep_done', details: 'Call prep completed for Sparkrite Electrical', level: 'info' },
    { agentProfile: 'prysmn-lite', action: 'pipeline_report_generated', details: 'Daily pipeline report generated - 17 active leads', level: 'info' },
    // QA
    { agentProfile: 'qa', action: 'qa_passed', details: 'Hero Plumbing demo PASSED all 11 checks (100/100)', level: 'success' },
    { agentProfile: 'qa', action: 'qa_failed', details: 'Frost Air demo FAILED mobile viewport check (92/100)', level: 'warn' },
    { agentProfile: 'qa', action: 'qa_passed', details: 'Greenleaf Landscaping demo PASSED (96/100)', level: 'success' },
    // CFO
    { agentProfile: 'board-cfo', action: 'weekly_report_generated', details: 'Weekly report: 14 leads sourced, 8 audited, 1 conversion ($897)', level: 'success' },
    { agentProfile: 'board-cfo', action: 'anomaly_detected', details: 'Alert: 10+ audits with 0 replies - review outreach strategy', level: 'warn' },
    { agentProfile: 'board-cfo', action: 'anomaly_detected', details: 'Alert: Frost Air follow-up overdue (5 days)', level: 'warn' },
    // Church
    { agentProfile: 'church', action: 'event_planned', details: 'Sunday service plan finalized for May 25', level: 'info' },
    { agentProfile: 'church', action: 'sermon_outline_done', details: 'Sermon outline completed: Faith in Action', level: 'info' },
  ]

  const frostLead = seededLeads.find(l => l.businessName === 'Frost Air Conditioning')
  const heroLead = seededLeads.find(l => l.businessName === 'Hero Plumbing Services')
  const greenLead = seededLeads.find(l => l.businessName === 'Greenleaf Landscaping')
  const aussieLead = seededLeads.find(l => l.businessName === 'Aussie Plumbing Pros')
  const sparkLead = seededLeads.find(l => l.businessName === 'Sparkrite Electrical')
  const allstarLead = seededLeads.find(l => l.businessName === 'AllStar HVAC Services')
  const brightLead = seededLeads.find(l => l.businessName === 'Bright Spark Electrical')

  for (let i = 0; i < logEntries.length; i++) {
    const log = logEntries[i]
    const agent = getAgent(log.agentProfile)
    if (!agent) continue

    let leadId: string | undefined
    if (log.details.includes('Frost Air')) leadId = frostLead?.id
    else if (log.details.includes('Hero Plumbing')) leadId = heroLead?.id
    else if (log.details.includes('Greenleaf')) leadId = greenLead?.id
    else if (log.details.includes('Aussie Plumbing')) leadId = aussieLead?.id
    else if (log.details.includes('Sparkrite')) leadId = sparkLead?.id
    else if (log.details.includes('AllStar')) leadId = allstarLead?.id
    else if (log.details.includes('Bright Spark')) leadId = brightLead?.id

    await db.agentLog.create({
      data: {
        agentId: agent.id,
        leadId: leadId || null,
        action: log.action,
        details: log.details,
        level: log.level,
        createdAt: new Date(Date.now() - (logEntries.length - i) * 2 * 3600000),
      }
    })
  }

  console.log('Seed complete!')
  console.log(`  Agents: ${agents.length}`)
  console.log(`  Leads: ${leads.length}`)
  console.log(`  Audits: ${auditData.length}`)
  console.log(`  Outreach: ${outreachData.length}`)
  console.log(`  QA Reports: ${qaData.length}`)
  console.log(`  Onboarding: ${onboardingData.length}`)
  console.log(`  Metrics: ${metricsData.length}`)
  console.log(`  Activity Logs: ${logEntries.length}`)
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())
