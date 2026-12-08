import { ArrowRight, Check, Play } from "lucide-react";
import { motion } from "motion/react";
import { INITIAL_AGENTS, PLAN_TIERS } from "../data/seedData";
import type { AgentDefinition, PlanId, ViewId } from "../types/leanagents";
import { AgentIcon } from "./AgentIcon";
import { BrandLogo } from "./BrandLogo";
import {
  HeroIsometricLogoStage,
  KineticCommandTheatre,
} from "./IsometricKineticStage";

interface HomePageProps {
  pendingCount: number;
  currentPlanId: PlanId;
  onEnterWorkspace: (view?: ViewId, presetPrompt?: string) => void;
  onSelectAgentFromHome: (agent: AgentDefinition) => void;
  onSelectPlan: (planId: PlanId) => void;
}

const BENTO_PILLARS = [
  {
    num: "01",
    title: "Connects Startup Tools in 1 Click",
    description:
      "Links Gmail, GitHub, X/LinkedIn, Slack, Notion, and Stripe with zero coding or API setup.",
    targetView: "integrations" as ViewId,
    featured: false,
  },
  {
    num: "02",
    title: "Learns Your Company Once",
    description:
      "Enter your pitch, ICP, pricing, and brand voice once in Shared Memory so all 10 agents think like your co-founder.",
    targetView: "shared-memory" as ViewId,
    featured: false,
  },
  {
    num: "03",
    title: "Voice & Direct PC Folder Control",
    description:
      "Speak or type a command to clean unwanted temporary files from a local folder, debug stack traces, or ask for APIs and generate full TypeScript code.",
    targetView: "pc-files" as ViewId,
    featured: true,
  },
  {
    num: "04",
    title: "1-Click Approval Queue",
    description:
      "Before any file deletes, code writes, email sends, or post publishes, it lands in your Approval Queue—you stay 100% in control.",
    targetView: "approval-queue" as ViewId,
    featured: false,
  },
];

export function HomePage({
  pendingCount,
  currentPlanId,
  onEnterWorkspace,
  onSelectAgentFromHome,
  onSelectPlan,
}: HomePageProps) {
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#14181C] flex flex-col">
      {/* Sticky Minimal Top Nav */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#E2E6EA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#E84525]"
          >
            <BrandLogo size="md" />
          </button>

          <nav
            aria-label="Home Page Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B555E]"
          >
            <a href="#motion-stage" className="hover:text-[#14181C] transition-colors">
              Kinetic Engine
            </a>
            <a href="#how-it-works" className="hover:text-[#14181C] transition-colors">
              How It Works
            </a>
            <a href="#roles" className="hover:text-[#14181C] transition-colors">
              10 Roles
            </a>
            <a href="#pricing" className="hover:text-[#14181C] transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace("approval-queue")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#14181C] bg-[#F7F8FA] border border-[#E2E6EA] hover:border-[#14181C] transition-colors whitespace-nowrap"
            >
              <span>Queue</span>
              <span className="font-mono text-[#E84525] tabular-nums">
                ({pendingCount})
              </span>
            </button>
            <button
              type="button"
              data-testid="home-launch-workspace-btn"
              onClick={() => onEnterWorkspace("command-center")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719] transition-colors whitespace-nowrap shadow-[0_6px_20px_-6px_rgba(232,69,37,0.55)]"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#E2E6EA] bg-[#FFFFFF] iso-grid-bg">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#E84525]">
                Built for Solo Founders & Bootstrappers
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#14181C] leading-[1.06] tracking-tight">
                Run a 10-Person Startup Team From One Prompt.
              </h1>

              <p className="text-base sm:text-lg text-[#4B555E] leading-relaxed max-w-xl">
                Speak or type what you need: open a folder on your PC and delete unwanted files, debug stack traces with patches, or ask for APIs and generate working code—all gated by 1-click approval.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace("command-center")}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719] transition-colors shadow-[0_12px_28px_-8px_rgba(232,69,37,0.6)]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Launch Command Center</span>
                </button>

                <a
                  href="#motion-stage"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold bg-[#FFFFFF] text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C] transition-colors"
                >
                  <span>Explore Kinetic Engine</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#E2E6EA] grid grid-cols-3 gap-3 sm:gap-4 max-w-lg">
                <div>
                  <p className="font-display text-base sm:text-xl font-extrabold text-[#14181C] tabular-nums whitespace-nowrap">
                    10 Roles
                  </p>
                  <p className="text-xs text-[#4B555E]">Ready specialists</p>
                </div>
                <div>
                  <p className="font-display text-base sm:text-xl font-extrabold text-[#E84525] tabular-nums whitespace-nowrap">
                    Voice + PC
                  </p>
                  <p className="text-xs text-[#4B555E]">Read/write local folders</p>
                </div>
                <div>
                  <p className="font-display text-base sm:text-xl font-extrabold text-[#14181C] tabular-nums whitespace-nowrap">
                    $0 / $20 / $35
                  </p>
                  <p className="text-xs text-[#4B555E]">Predictable actions</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <HeroIsometricLogoStage />
            </motion.div>
          </div>
        </section>

        {/* Dedicated Kinetic Command Theatre */}
        <section
          id="motion-stage"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col md:flex-row md:items-end md:justify-between gap-4"
          >
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#E84525]">
                Interactive Motion Architecture
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14181C]">
                See Every Command Snap Into Action
              </h2>
            </div>
            <p className="text-sm text-[#4B555E] max-w-md">
              Switch between live execution modes below, or click directly into the workspace to run any scenario on your own computer.
            </p>
          </motion.div>

          <KineticCommandTheatre
            onLaunchAction={(preset) =>
              onEnterWorkspace("command-center", preset)
            }
          />
        </section>

        {/* How It Works Asymmetric Bento Grid */}
        <section
          id="how-it-works"
          className="bg-[#FFFFFF] border-y border-[#E2E6EA] py-14 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
            <div className="space-y-1.5 max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#E84525]">
                How leanagents.si Works
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14181C]">
                One Workspace Instead of Ten Disconnected Tools
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {BENTO_PILLARS.map((item, idx) => (
                <motion.button
                  key={item.num}
                  type="button"
                  onClick={() => onEnterWorkspace(item.targetView)}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  whileHover={{ y: -3 }}
                  className={`text-left rounded-2xl p-6 flex flex-col justify-between gap-6 border transition-colors ${
                    item.featured
                      ? "md:col-span-2 bg-[#14181C] border-[#14181C] text-[#FFFFFF]"
                      : "bg-[#F7F8FA] border-[#E2E6EA] hover:border-[#E84525] text-[#14181C]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <span className="font-mono text-xs font-bold text-[#E84525]">
                      {item.num}
                    </span>
                    <h3 className="font-display text-lg font-extrabold">
                      {item.title}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        item.featured ? "text-[#CBD2D9]" : "text-[#4B555E]"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      item.featured ? "text-[#E84525]" : "text-[#14181C]"
                    }`}
                  >
                    <span>Open inside workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* 10 Specialized Team Roles */}
        <section
          id="roles"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#E84525]">
                10 Specialized Team Roles
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14181C]">
                Click Any Specialist to Launch Immediately
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterWorkspace("command-center")}
              className="text-xs font-bold text-[#E84525] hover:underline underline-offset-4 self-start sm:self-auto"
            >
              View Full Roster & Controls
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {INITIAL_AGENTS.map((agent, idx) => (
              <motion.button
                key={agent.id}
                type="button"
                onClick={() => onSelectAgentFromHome(agent)}
                initial={{ y: 8 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.25, delay: Math.min(idx, 4) * 0.025 }}
                whileHover={{ y: -3 }}
                className="text-left rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] hover:border-[#E84525] p-4 flex flex-col justify-between gap-3 transition-colors group"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#F7F8FA] border border-[#E2E6EA] group-hover:bg-[#E84525] group-hover:border-[#E84525] group-hover:text-[#FFFFFF] text-[#14181C] flex items-center justify-center transition-colors">
                    <AgentIcon agentId={agent.id} className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#14181C]">
                      {agent.name}
                    </h3>
                    <p className="text-[11px] font-mono text-[#E84525] mt-0.5">
                      {agent.shortRole}
                    </p>
                  </div>
                  <p className="text-xs text-[#4B555E] leading-relaxed">
                    {agent.description}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#14181C] group-hover:text-[#E84525] inline-flex items-center gap-1">
                  <span>Run role</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Predictable Pricing */}
        <section
          id="pricing"
          className="bg-[#FFFFFF] border-t border-[#E2E6EA] py-14 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#E84525]">
                Simple Action Pricing
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14181C]">
                Start Free, Scale to All 10 Agents for $35/mo
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
              {PLAN_TIERS.map((tier) => {
                const isPopular = Boolean(tier.popular);
                const isCurrent = tier.id === currentPlanId;
                return (
                  <article
                    key={tier.id}
                    className={`rounded-2xl p-5 flex flex-col justify-between bg-[#F7F8FA] ${
                      isPopular
                        ? "border-2 border-[#E84525] bg-[#FFFFFF]"
                        : "border border-[#E2E6EA]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 min-h-[24px]">
                        <span className="text-xs font-medium text-[#4B555E]">
                          {tier.audience}
                        </span>
                        {isPopular && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#E84525] text-[#FFFFFF] whitespace-nowrap">
                            Most Popular
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-extrabold text-[#14181C] mt-2">
                        {tier.name}
                      </h3>
                      <div className="mt-2 flex items-baseline gap-1.5">
                        <span className="font-display text-3xl font-extrabold text-[#14181C] tabular-nums">
                          {tier.priceLabel}
                        </span>
                        <span className="text-xs text-[#4B555E]">
                          {tier.billingNote}
                        </span>
                      </div>

                      <ul className="mt-5 space-y-2.5 border-t border-[#E2E6EA] pt-4">
                        {tier.highlights.map((line) => (
                          <li
                            key={line}
                            className="flex items-start gap-2 text-xs text-[#14181C] leading-relaxed"
                          >
                            <Check
                              className="w-3.5 h-3.5 text-[#E84525] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlan(tier.id);
                        onEnterWorkspace("command-center");
                      }}
                      className={`mt-6 w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                        isPopular
                          ? "bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719]"
                          : "bg-[#FFFFFF] text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C]"
                      }`}
                    >
                      {isCurrent ? `Continue on ${tier.name}` : `Start with ${tier.name}`}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#14181C] text-[#FFFFFF] py-10 px-5 sm:px-8 border-t border-[#2A3138]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#FFFFFF] flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/assets/aistudio/download_feb7d1e7.jpg"
                alt="leanagents.si logo"
                className="w-full h-full object-cover scale-150"
              />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold text-[#FFFFFF]">
                leanagents<span className="text-[#E84525]">.si</span>
              </p>
              <p className="text-xs text-[#9AA4AE]">
                One tool for your whole startup.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#CBD2D9]">
            <button
              type="button"
              onClick={() => onEnterWorkspace("command-center")}
              className="hover:text-[#FFFFFF]"
            >
              Command Center
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("pc-files")}
              className="hover:text-[#FFFFFF]"
            >
              PC Workspace
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("approval-queue")}
              className="hover:text-[#FFFFFF]"
            >
              Approval Queue
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("shared-memory")}
              className="hover:text-[#FFFFFF]"
            >
              Shared Memory
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
