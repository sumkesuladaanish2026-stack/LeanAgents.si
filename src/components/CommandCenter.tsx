import { useState } from "react";
import { ArrowUpRight, Play, Power } from "lucide-react";
import type { AgentDefinition, AgentId, ViewId } from "../types/leanagents";
import { AgentIcon } from "./AgentIcon";

interface CommandCenterProps {
  agents: AgentDefinition[];
  onToggleAgent: (id: AgentId) => void;
  onRunAgent: (agent: AgentDefinition) => void;
  onNavigateView: (view: ViewId) => void;
}

const HOW_IT_WORKS_STEPS: {
  step: string;
  title: string;
  description: string;
  targetView: ViewId;
  cta: string;
}[] = [
  {
    step: "01",
    title: "Connect Startup Tools",
    description:
      "Link Gmail, GitHub, X/LinkedIn, Slack, Notion, and Stripe in one click with zero coding.",
    targetView: "integrations",
    cta: "Integrations",
  },
  {
    step: "02",
    title: "Learn Once (Shared Memory)",
    description:
      "Set your pitch, ICP, pricing, and brand voice once so every agent shares the same brain.",
    targetView: "shared-memory",
    cta: "Company Brain",
  },
  {
    step: "03",
    title: "Run 10 Roles + PC Files",
    description:
      "Speak or prompt using files from your computer to delete junk, debug code, or generate API code.",
    targetView: "pc-files",
    cta: "PC Workspace",
  },
  {
    step: "04",
    title: "1-Click Approval Queue",
    description:
      "Every email, file delete, code patch, or PR lands in your Approval Queue first. Pay only per Action.",
    targetView: "approval-queue",
    cta: "Review Queue",
  },
];

export function CommandCenter({
  agents,
  onToggleAgent,
  onRunAgent,
  onNavigateView,
}: CommandCenterProps) {
  const [filter, setFilter] = useState<"all" | "active" | "paused">("all");

  const filteredAgents = agents.filter((agent) => {
    if (filter === "all") return true;
    return agent.status === filter;
  });

  const activeCount = agents.filter((a) => a.status === "active").length;
  const pausedCount = agents.length - activeCount;

  return (
    <div className="space-y-8">
      <section aria-labelledby="roster-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2
              id="roster-heading"
              className="font-display text-xl font-extrabold text-[#14181C]"
            >
              10 Specialized Team Roles
            </h2>
            <p className="text-sm text-[#4B555E] mt-0.5">
              Toggle active roles on your plan or launch any specialist directly with files from your PC.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter agents by status"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] border border-[#E2E6EA] self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                filter === "all"
                  ? "bg-[#14181C] text-[#FFFFFF]"
                  : "text-[#4B555E] hover:text-[#14181C]"
              }`}
            >
              All ({agents.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("active")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                filter === "active"
                  ? "bg-[#E84525] text-[#FFFFFF]"
                  : "text-[#4B555E] hover:text-[#14181C]"
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("paused")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                filter === "paused"
                  ? "bg-[#14181C] text-[#FFFFFF]"
                  : "text-[#4B555E] hover:text-[#14181C]"
              }`}
            >
              Paused ({pausedCount})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAgents.map((agent) => {
            const isActive = agent.status === "active";
            return (
              <article
                key={agent.id}
                data-testid={`agent-card-${agent.id}`}
                className={`flex flex-col justify-between rounded-xl bg-[#FFFFFF] p-5 transition-colors duration-150 ${
                  isActive
                    ? "border border-[#E84525]/45 hover:border-[#E84525]"
                    : "border border-[#E2E6EA] hover:border-[#4B555E] opacity-90"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                        isActive
                          ? "bg-[#FFF1EE] border-[#E84525]/30 text-[#E84525]"
                          : "bg-[#F7F8FA] border-[#E2E6EA] text-[#4B555E]"
                      }`}
                    >
                      <AgentIcon agentId={agent.id} className="w-5 h-5" />
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isActive}
                      aria-label={`Toggle ${agent.name} status (currently ${
                        isActive ? "Active" : "Paused"
                      })`}
                      onClick={() => onToggleAgent(agent.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                        isActive
                          ? "bg-[#E84525] border-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719]"
                          : "bg-[#F7F8FA] border-[#E2E6EA] text-[#4B555E] hover:text-[#14181C] hover:border-[#4B555E]"
                      }`}
                    >
                      <Power className="w-3 h-3" aria-hidden="true" />
                      <span>{isActive ? "Active" : "Paused"}</span>
                    </button>
                  </div>

                  <div className="mt-3.5">
                    <h3 className="font-display text-base font-bold text-[#14181C] leading-snug">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-[#4B555E] mt-0.5 truncate">
                      {agent.shortRole}
                      <span aria-hidden="true"> · </span>
                      <span>{agent.defaultChannel}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono text-[#E84525]">
                        {agent.reasoningMode === "deep" ? "Deep" : "Fast"}
                      </span>
                    </p>
                  </div>

                  <p className="mt-2.5 text-sm text-[#4B555E] leading-relaxed">
                    {agent.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#ECEFF2] flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#64707A] tabular-nums">
                    {agent.actionsUsed} runs
                  </span>

                  <button
                    type="button"
                    onClick={() => onRunAgent(agent)}
                    aria-label={`Configure and run ${agent.name}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#14181C] hover:bg-[#E84525] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525]"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Configure & Run</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="how-it-works-heading" className="space-y-4">
        <div>
          <h2
            id="how-it-works-heading"
            className="font-display text-lg font-extrabold text-[#14181C]"
          >
            How leanagents.si Works — Built for Solo Founders & Bootstrappers
          </h2>
          <p className="text-xs sm:text-sm text-[#4B555E] mt-0.5">
            Zero node graphs or API boilerplate. Connect tools once, read any PC file, and stay 100% in control.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => onNavigateView(item.targetView)}
              className="text-left rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] hover:border-[#E84525] p-4 flex flex-col justify-between gap-3 transition-colors group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#E84525] tracking-widest">
                    {item.step}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#64707A] group-hover:text-[#E84525] transition-colors"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display text-sm font-bold text-[#14181C]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#4B555E] leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span className="text-xs font-bold text-[#14181C] group-hover:text-[#E84525] underline underline-offset-4">
                Open {item.cta}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
