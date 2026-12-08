import type {
  AgentDefinition,
  AppState,
  ApprovalItem,
  IntegrationItem,
  LocalWorkspaceFile,
  PlanTier,
  SharedMemory,
  UsageLogEntry,
} from "../types/leanagents";

export const PLAN_TIERS: PlanTier[] = [
  {
    id: "free",
    name: "Free",
    audience: "For weekend validation",
    priceLabel: "$0",
    billingNote: "per month",
    maxActiveAgents: 1,
    monthlyActionLimit: 50,
    highlights: [
      "1 Active Agent slot",
      "50 Agent Actions / month",
      "Local PC file & folder attachment",
      "1-Click Approval Queue",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    audience: "For early solo founders",
    priceLabel: "$20",
    billingNote: "per month",
    maxActiveAgents: 5,
    monthlyActionLimit: 1000,
    highlights: [
      "Up to 5 Active Agents",
      "1,000 Agent Actions / month",
      "Auto-routing across all 10 roles",
      "All 7 OAuth integrations",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    audience: "For solo operators",
    priceLabel: "$35",
    billingNote: "per month",
    maxActiveAgents: 10,
    monthlyActionLimit: 3000,
    popular: true,
    highlights: [
      "All 10 Active Agents unlocked",
      "3,000 Agent Actions / month",
      "Unlimited PC workspace files",
      "Shared Startup Memory across team",
    ],
  },
  {
    id: "scale",
    name: "Scale / Enterprise",
    audience: "For venture teams",
    priceLabel: "Custom",
    billingNote: "Talk to Sales",
    maxActiveAgents: -1,
    monthlyActionLimit: -1,
    isEnterprise: true,
    highlights: [
      "Unlimited Active Agents",
      "Custom Action Volume & SLA",
      "Dedicated Execution Sandbox",
      "SOC2 & Custom Access Controls",
    ],
  },
];

export const DEMO_SHARED_MEMORY: SharedMemory = {
  startupName: "PulseLedger",
  oneLiner:
    "Automated revenue recognition and real-time SaaS burn intelligence for bootstrapped B2B teams.",
  icp: "Bootstrapped and seed-stage SaaS founders ($10K–$250K MRR) using Stripe + QuickBooks who waste 6+ hours/month reconciling deferred revenue.",
  brandVoice:
    "Direct, founder-led, concise, numbers-first, zero buzzwords or corporate fluff.",
  featuresAndPricing:
    "1-click Stripe sync, automated ASC 606 deferred revenue schedules, Slack burn alerts, SaaS zombie-spend detector. Pricing: Launch ($49/mo up to $25K MRR), Growth ($149/mo up to $150K MRR), 14-day free trial.",
  updatedAt: "2026-12-07 09:15",
};

export const INITIAL_LOCAL_FILES: LocalWorkspaceFile[] = [
  {
    id: "demo-file-stripe-ts",
    name: "stripe.ts",
    relativePath: "Projects/pulseledger/src/webhooks/stripe.ts",
    sizeBytes: 386,
    mimeType: "text/typescript",
    source: "demo",
    addedAt: "2026-12-08 01:45",
    content:
      "import Stripe from \"stripe\";\nimport { db } from \"../db\";\n\nexport async function handleInvoicePaid(event: Stripe.Event) {\n  const invoice = event.data.object as Stripe.Invoice;\n  const subId = invoice.subscription;\n  const org = await db.orgs.findFirst({ where: { stripeSubId: subId } });\n  await db.invoices.create({\n    data: { orgId: org.id, amount: invoice.amount_paid },\n  });\n}\n",
  },
  {
    id: "demo-file-unwanted-bak",
    name: "temp-backup-2025.bak",
    relativePath: "Projects/pulseledger/temp-backup-2025.bak",
    sizeBytes: 128,
    mimeType: "text/plain",
    source: "demo",
    addedAt: "2026-12-08 01:42",
    content:
      "# Temporary backup created during local migration\nOLD_DEBUG_DUMP=true\nSAFE_TO_DELETE=yes",
  },
  {
    id: "demo-file-unwanted-tmp",
    name: "unused-export-draft.tmp",
    relativePath: "Projects/pulseledger/unused-export-draft.tmp",
    sizeBytes: 94,
    mimeType: "text/plain",
    source: "demo",
    addedAt: "2026-12-08 01:41",
    content: "scratch temporary export buffer — superseded by production build",
  },
  {
    id: "demo-file-handover",
    name: "client-handover.txt",
    relativePath: "Desktop/client-handover.txt",
    sizeBytes: 428,
    mimeType: "text/plain",
    source: "demo",
    addedAt: "2026-12-08 01:40",
    content:
      "Client: Maya Lin (maya@northstarlabs.io)\nAccount: Northstar Labs — Growth Plan ($149/mo)\nNotes: Onboarding completed in 18 minutes. Maya shared 3 workflow suggestions for CSV cohort exports and praised the instant Stripe burn alert.\nFollow-up requested: Send a warm thank-you email referencing her CSV export request and confirming Friday release.",
  },
  {
    id: "demo-file-expenses",
    name: "nov-saas-expenses.csv",
    relativePath: "Documents/Finance/nov-saas-expenses.csv",
    sizeBytes: 312,
    mimeType: "text/csv",
    source: "demo",
    addedAt: "2026-12-08 01:35",
    content:
      "Vendor,Category,MonthlyUSD,LastActive\nAWS Cloud,Infrastructure,312.40,Today\nVercel Pro,Hosting,40.00,Today\nMetricStack Analytics,Analytics,189.00,45 days ago (0 logins)\nFigma Org,Design,90.00,Yesterday\nLoom Duplicate Workspace,Video,48.00,32 days ago\nLinear,Product,32.00,Today",
  },
  {
    id: "demo-file-webhook-log",
    name: "stripe-webhook-error.log",
    relativePath: "Projects/pulseledger/logs/stripe-webhook-error.log",
    sizeBytes: 510,
    mimeType: "text/plain",
    source: "demo",
    addedAt: "2026-12-08 01:20",
    content:
      "[2026-12-08T00:52:14Z] ERROR src/webhooks/stripe.ts:7\nTypeError: Cannot read properties of undefined (reading 'id')\n\nStack:\n  at handleInvoicePaid (src/webhooks/stripe.ts:7:22)\n  at processWebhook (src/server.ts:44:11)",
  },
  {
    id: "demo-file-resume",
    name: "elena-rostova-resume.md",
    relativePath: "Downloads/Hiring/elena-rostova-resume.md",
    sizeBytes: 390,
    mimeType: "text/markdown",
    source: "demo",
    addedAt: "2026-12-08 01:10",
    content:
      "# Elena Rostova — Senior Full-Stack Engineer\n- 5 years at B2B fintech startup (TypeScript, React, Postgres, Stripe Billing APIs)\n- Built idempotent Stripe webhook ledger handling $40M+ ARR\n- Led React dashboard performance rewrite (-62% bundle size)\n- Maintainer of 2 open-source TypeScript schema packages",
  },
];

export const INITIAL_AGENTS: AgentDefinition[] = [
  {
    id: "inbox-support",
    name: "Inbox Support",
    shortRole: "Customer Triage",
    description: "Reads email threads or attached PC files and drafts clear founder replies.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "active",
    actionsUsed: 34,
    defaultChannel: "Gmail Reply",
    inputPlaceholder: "Paste a customer email or prompt using a file from your PC...",
    sampleLabel: "Load Billing Email",
    sampleInput:
      "From: maya@northstarlabs.io\nSubject: Charged twice after upgrading?!\n\nHey — we upgraded from Launch to Growth yesterday and I just saw two charges ($49 and $149) on our corporate card. Can you fix this immediately?",
    systemDirective:
      "Triage customer tone, reference any attached PC file accurately, acknowledge frustration clearly without excuses, and draft a concise founder reply.",
  },
  {
    id: "code-debugger",
    name: "Code Debugger",
    shortRole: "Engineering & PRs",
    description: "Inspects stack traces or local log files and drafts clean PR patches.",
    model: "gemini-4-hydrogen",
    reasoningMode: "deep",
    status: "active",
    actionsUsed: 28,
    defaultChannel: "GitHub PR Patch",
    inputPlaceholder: "Paste an error log, stack trace, or attach a local log file...",
    sampleLabel: "Load Webhook Bug",
    sampleInput:
      "Error in Stripe webhook handler (src/webhooks/stripe.ts):\nTypeError: Cannot read properties of undefined (reading 'id')\n\nCode:\nexport async function handleInvoicePaid(event: any) {\n  const subId = event.data.object.subscription;\n  const org = await db.orgs.findFirst({ where: { stripeSubId: subId } });\n  await db.invoices.create({ data: { orgId: org.id, amount: event.data.object.amount_paid } });\n}",
    systemDirective:
      "Diagnose the root cause thoroughly, identify edge cases (e.g., one-time invoices without subscription IDs), and propose a clean TypeScript patch.",
  },
  {
    id: "social-growth",
    name: "Social Growth",
    shortRole: "X & LinkedIn",
    description: "Turns milestones or local notes into sharp X threads and LinkedIn updates.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "active",
    actionsUsed: 22,
    defaultChannel: "X / LinkedIn Draft",
    inputPlaceholder: "Paste a product milestone, customer insight, or attach notes...",
    sampleLabel: "Load Launch Story",
    sampleInput:
      "We just shipped automatic zombie-SaaS detection inside PulseLedger. Last week it caught $410/mo in unused staging tools for a 4-person SaaS team within 90 seconds of connecting Stripe & Mercury.",
    systemDirective:
      "Write a high-signal X post and concise LinkedIn variation using concrete numbers, sharp hooks, and zero hashtag spam.",
  },
  {
    id: "outbound-sdr",
    name: "Outbound Sales",
    shortRole: "Pipeline & Cold Email",
    description: "Turns prospect notes or local files into personalized cold outreach.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "active",
    actionsUsed: 19,
    defaultChannel: "Gmail Outbound Sequence",
    inputPlaceholder: "Enter lead details, company signal, or attach a prospect sheet...",
    sampleLabel: "Load Seed Lead",
    sampleInput:
      "Lead: Devon Park, Co-founder & CEO at RelayMetric (12 employees, raised $1.8M seed 4 months ago). Posted on LinkedIn yesterday about spending Sunday night fixing deferred revenue spreadsheets.",
    systemDirective:
      "Draft a short (<90 words) cold email referencing their exact pain point and connecting it naturally to the startup's value prop.",
  },
  {
    id: "content-seo",
    name: "SEO Writer",
    shortRole: "Blogs & Changelogs",
    description: "Drafts technical blog outlines, release changelogs, and newsletters.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "paused",
    actionsUsed: 12,
    defaultChannel: "Notion Content Draft",
    inputPlaceholder: "Enter target keyword, changelog bullets, or attach release notes...",
    sampleLabel: "Load Changelog",
    sampleInput:
      "Topic: December Product Changelog. Shipped: 1) Multi-currency EUR/GBP Stripe reconciliation, 2) Instant Slack alerts for failed renewals over $500, 3) 40% faster QuickBooks export.",
    systemDirective:
      "Structure a crisp, readable changelog or SEO outline with clear headers, concrete user benefits, and zero filler.",
  },
  {
    id: "competitor-intel",
    name: "Competitor Intel",
    shortRole: "Market Strategy",
    description: "Analyzes rival pricing, positioning gaps, and summarizes market shifts.",
    model: "gemini-4-hydrogen",
    reasoningMode: "deep",
    status: "paused",
    actionsUsed: 8,
    defaultChannel: "Slack #strategy Brief",
    inputPlaceholder: "Paste competitor pricing text or attach a research doc...",
    sampleLabel: "Load Rival Pricing",
    sampleInput:
      "Competitor 'MetricFlow' raised their starter plan from $79/mo to $199/mo and moved Slack alerts to their $499/mo Enterprise tier. Complaints on X mention complex 3-week onboarding.",
    systemDirective:
      "Produce a structured competitive battlecard: what changed, where the competitor is vulnerable, and 3 concrete plays we can ship this week.",
  },
  {
    id: "meeting-ops",
    name: "Meeting Ops",
    shortRole: "Notes & Follow-Ups",
    description: "Converts messy call notes or transcripts into owners and follow-up emails.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "active",
    actionsUsed: 7,
    defaultChannel: "Notion + Follow-up Email",
    inputPlaceholder: "Paste call notes or attach a local meeting transcript...",
    sampleLabel: "Load Call Notes",
    sampleInput:
      "Call with Clara (CFO @ Dockbase): loves the Stripe burn chart, needs CSV export of monthly cohorts by Friday. Promised to send onboarding link + sample ASC 606 sheet tomorrow morning.",
    systemDirective:
      "Extract numbered action items with deadlines, key product feedback, and draft the immediate follow-up email.",
  },
  {
    id: "qa-monitor",
    name: "Website QA",
    shortRole: "Conversion & Copy",
    description: "Audits landing page copy, pricing clarity, and conversion blockers.",
    model: "gemini-4-hydrogen",
    reasoningMode: "deep",
    status: "paused",
    actionsUsed: 5,
    defaultChannel: "GitHub Issue + Copy Patch",
    inputPlaceholder: "Paste landing copy or attach an HTML/TSX file from your PC...",
    sampleLabel: "Load Hero Copy",
    sampleInput:
      "Hero Headline: 'Next-Gen Financial Synergy Platform for Modern Businesses'\nSubheadline: 'Leverage AI-driven paradigms to optimize your holistic ledger workflows today.'\nPrimary CTA: 'Submit Request'",
    systemDirective:
      "Audit the copy rigorously against the startup's ICP and Brand Voice, flag conversion friction, and provide rewritten high-converting copy.",
  },
  {
    id: "bookkeeping-burn",
    name: "Bookkeeping",
    shortRole: "Burn & SaaS Waste",
    description: "Categorizes CSV statements, computes runway impact, and flags SaaS waste.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "paused",
    actionsUsed: 4,
    defaultChannel: "Slack #finance Digest",
    inputPlaceholder: "Paste expense lines or attach a CSV statement from your PC...",
    sampleLabel: "Load Card Statement",
    sampleInput:
      "Nov Statement:\n- AWS Cloud: $312.40\n- Vercel Pro: $40.00\n- Unused Analytics Tool X: $189.00 (0 logins in 45d)\n- Figma Org: $90.00\n- Duplicate Loom Workspace: $48.00\n- Linear: $32.00",
    systemDirective:
      "Categorize each expense, total the burn, explicitly flag duplicate or unused SaaS waste with annualized savings, and recommend cancellations.",
  },
  {
    id: "hiring-scout",
    name: "Hiring Scout",
    shortRole: "Resumes & Outreach",
    description: "Scores candidate resumes from your PC and drafts tailored founder outreach.",
    model: "gemini-4-hydrogen",
    reasoningMode: "fast",
    status: "paused",
    actionsUsed: 3,
    defaultChannel: "Gmail Candidate Outreach",
    inputPlaceholder: "Paste role specs or attach a candidate resume from your PC...",
    sampleLabel: "Load Candidate Bio",
    sampleInput:
      "Role: Founding Full-Stack Engineer (TypeScript, React, Postgres, Stripe APIs).\nCandidate: Elena Rostova — 5 yrs at fintech startup, built idempotent Stripe webhook billing engine, maintains 2 open-source TypeScript libraries.",
    systemDirective:
      "Score role alignment objectively against requirements and draft a concise founder outreach email.",
  },
];

export const INITIAL_APPROVAL_QUEUE: ApprovalItem[] = [
  {
    id: "appr-101",
    agentId: "inbox-support",
    agentName: "Inbox Support",
    modelUsed: "gemini-4-hydrogen",
    title: "Thank-You Follow-Up & Onboarding Confirmation for Maya",
    targetChannel: "Gmail Reply · maya@northstarlabs.io",
    attachedFileNames: ["client-handover.txt"],
    draftOutput:
      "Hi Maya,\n\nThank you so much for jumping on onboarding with PulseLedger today and sharing those three workflow ideas.\n\nI've already queued the CSV cohort export improvement for Friday's release based on your notes. Appreciate you trusting us with Northstar Labs' burn tracking.\n\nBest,\nFounder, PulseLedger",
    rationale:
      "Read Desktop/client-handover.txt, extracted Maya's email and feedback, and wrote a direct founder thank-you note.",
    status: "pending",
    createdAt: "12 mins ago",
    estimatedMinutesSaved: 18,
  },
  {
    id: "appr-102",
    agentId: "code-debugger",
    agentName: "Code Debugger",
    modelUsed: "gemini-4-hydrogen",
    title: "Fix Null Dereference on One-Time Stripe Invoices",
    targetChannel: "GitHub PR #48 · src/webhooks/stripe.ts",
    attachedFileNames: ["stripe-webhook-error.log"],
    draftOutput:
      "diff --git a/src/webhooks/stripe.ts b/src/webhooks/stripe.ts\n@@ -12,6 +12,11 @@ export async function handleInvoicePaid(event: Stripe.Event) {\n   const invoice = event.data.object as Stripe.Invoice;\n-  const subId = invoice.subscription;\n-  const org = await db.orgs.findFirst({ where: { stripeSubId: subId } });\n+  const subId = typeof invoice.subscription === 'string' ? invoice.subscription : null;\n+  const customerId = typeof invoice.customer === 'string' ? invoice.customer : null;\n+  const org = subId\n+    ? await db.orgs.findFirst({ where: { stripeSubId: subId } })\n+    : customerId\n+      ? await db.orgs.findFirst({ where: { stripeCustomerId: customerId } })\n+      : null;\n+  if (!org) return { skipped: true, reason: 'org_not_found' };\n   await db.invoices.create({ data: { orgId: org.id, amount: invoice.amount_paid } });\n }",
    rationale:
      "One-time setup invoices omit `subscription`, causing `org` lookup to fail. Falling back to `stripeCustomerId` prevents webhook 500 retries.",
    status: "pending",
    createdAt: "34 mins ago",
    estimatedMinutesSaved: 45,
  },
  {
    id: "appr-103",
    agentId: "social-growth",
    agentName: "Social Growth",
    modelUsed: "gemini-4-hydrogen",
    title: "Zombie-SaaS Detection Case Study Post",
    targetChannel: "X (Twitter) Draft · @pulseledger",
    draftOutput:
      "A 4-person SaaS team connected Stripe + Mercury to PulseLedger yesterday.\n\n90 seconds later we flagged $410/mo in zombie spend:\n- 2 forgotten staging analytics seats ($189/mo)\n- A duplicate Loom workspace ($48/mo)\n- Legacy CI runners still billing ($173/mo)\n\nThat's $4,920/yr saved before they even looked at their revenue dashboard.\n\nMost burn leaks aren't big hires — they're forgotten $49 subscriptions.",
    rationale:
      "Leads with a concrete 90-second outcome and itemized numbers, reinforcing PulseLedger's burn intelligence positioning.",
    status: "pending",
    createdAt: "1 hr ago",
    estimatedMinutesSaved: 25,
  },
];

export const INITIAL_USAGE_LOGS: UsageLogEntry[] = [
  {
    id: "log-905",
    timestamp: "2026-12-07 10:48",
    agentId: "inbox-support",
    agentName: "Inbox Support",
    taskSummary: "Drafted thank-you email from client-handover.txt",
    model: "gemini-4-hydrogen",
    status: "Queued",
    actionsDeducted: 1,
    approvalItemId: "appr-101",
    attachedFileNames: ["client-handover.txt"],
  },
  {
    id: "log-904",
    timestamp: "2026-12-07 10:26",
    agentId: "code-debugger",
    agentName: "Code Debugger",
    taskSummary: "Patched null subscription lookup from stripe-webhook-error.log",
    model: "gemini-4-hydrogen",
    status: "Queued",
    actionsDeducted: 1,
    approvalItemId: "appr-102",
    attachedFileNames: ["stripe-webhook-error.log"],
  },
  {
    id: "log-903",
    timestamp: "2026-12-07 09:54",
    agentId: "social-growth",
    agentName: "Social Growth",
    taskSummary: "Wrote zombie-SaaS $410/mo case study thread",
    model: "gemini-4-hydrogen",
    status: "Queued",
    actionsDeducted: 1,
    approvalItemId: "appr-103",
  },
  {
    id: "log-902",
    timestamp: "2026-12-07 08:40",
    agentId: "outbound-sdr",
    agentName: "Outbound Sales",
    taskSummary: "Personalized outreach to VP Finance at Kestrel Cloud",
    model: "gemini-4-hydrogen",
    status: "Approved",
    actionsDeducted: 1,
  },
  {
    id: "log-901",
    timestamp: "2026-12-06 18:15",
    agentId: "meeting-ops",
    agentName: "Meeting Ops",
    taskSummary: "Converted design partner notes into 4 action items",
    model: "gemini-4-hydrogen",
    status: "Approved",
    actionsDeducted: 1,
  },
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "gmail",
    name: "Gmail",
    category: "Email & Inbox",
    scopes: "Read support threads, Create & send approved drafts",
    connected: true,
    connectedAccount: "founder@pulseledger.io",
  },
  {
    id: "github",
    name: "GitHub",
    category: "Code & Repositories",
    scopes: "Read error issues, Open pull requests & code patches",
    connected: true,
    connectedAccount: "pulseledger/core-app",
  },
  {
    id: "twitter",
    name: "X / Twitter",
    category: "Social Listening",
    scopes: "Monitor mentions, Publish approved posts & replies",
    connected: true,
    connectedAccount: "@pulseledger",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    category: "B2B Distribution",
    scopes: "Publish founder updates, Read lead profile signals",
    connected: false,
  },
  {
    id: "slack",
    name: "Slack",
    category: "Ops Alerts",
    scopes: "Post daily burn digests & approval notifications to #ops",
    connected: false,
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "Billing & Revenue",
    scopes: "Read invoices, MRR events, & refund status (read-only)",
    connected: true,
    connectedAccount: "acct_pulseledger_live",
  },
  {
    id: "notion",
    name: "Notion",
    category: "Knowledge & Docs",
    scopes: "Sync meeting notes, changelogs, & SEO drafts",
    connected: false,
  },
];

export function createInitialAppState(): AppState {
  return {
    planId: "starter",
    actionsUsed: 142,
    minutesSaved: 2130, // 35.5 hrs
    agents: INITIAL_AGENTS,
    sharedMemory: DEMO_SHARED_MEMORY,
    approvalQueue: INITIAL_APPROVAL_QUEUE,
    usageLogs: INITIAL_USAGE_LOGS,
    integrations: INITIAL_INTEGRATIONS,
    localFiles: INITIAL_LOCAL_FILES,
  };
}
