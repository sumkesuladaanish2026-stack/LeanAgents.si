import type { PlanTier } from "../types/leanagents";
import { formatHoursSaved } from "../utils/engine";

interface TopMetricsBarProps {
  activeAgentsCount: number;
  currentPlan: PlanTier;
  actionsUsed: number;
  pendingApprovalsCount: number;
  minutesSaved: number;
  onJumpToApprovals: () => void;
}

export function TopMetricsBar({
  activeAgentsCount,
  currentPlan,
  actionsUsed,
  pendingApprovalsCount,
  minutesSaved,
  onJumpToApprovals,
}: TopMetricsBarProps) {
  const maxAgents =
    currentPlan.maxActiveAgents === -1 ? 10 : currentPlan.maxActiveAgents;
  const actionLimit =
    currentPlan.monthlyActionLimit === -1 ? null : currentPlan.monthlyActionLimit;
  const usagePercent = actionLimit
    ? Math.min(100, Math.round((actionsUsed / actionLimit) * 100))
    : 12;

  return (
    <section
      aria-label="Workspace Key Metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      <div className="bg-[#FFFFFF] border border-[#E2E6EA] rounded-xl p-4 flex flex-col justify-between">
        <span className="text-xs font-medium text-[#4B555E]">Active Team Roles</span>
        <div className="mt-2 flex items-baseline justify-between">
          <p
            data-testid="metric-active-agents"
            className="font-display text-2xl font-extrabold text-[#14181C] tabular-nums"
          >
            {activeAgentsCount}
            <span className="text-sm font-normal text-[#64707A] ml-1.5">
              / {currentPlan.maxActiveAgents === -1 ? "10" : maxAgents}
            </span>
          </p>
          <span className="text-xs text-[#E84525] font-semibold">
            {currentPlan.name} Tier
          </span>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E2E6EA] rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#4B555E]">
            Agent Actions Used
          </span>
          <span className="text-xs font-mono font-semibold text-[#E84525] tabular-nums">
            {actionLimit ? `${usagePercent}%` : "Unlimited"}
          </span>
        </div>
        <div className="mt-2">
          <p
            data-testid="metric-actions-used"
            className="font-display text-2xl font-extrabold text-[#14181C] tabular-nums"
          >
            {actionsUsed.toLocaleString()}
            <span className="text-sm font-normal text-[#64707A] ml-1.5">
              / {actionLimit ? actionLimit.toLocaleString() : "Custom"}
            </span>
          </p>
          <div
            className="mt-2.5 h-1.5 w-full rounded-full bg-[#ECEFF2] overflow-hidden"
            role="progressbar"
            aria-valuenow={actionsUsed}
            aria-valuemin={0}
            aria-valuemax={actionLimit ?? 5000}
            aria-label="Monthly agent actions used"
          >
            <div
              className="h-full rounded-full bg-[#E84525] transition-all duration-300"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E2E6EA] rounded-xl p-4 flex flex-col justify-between">
        <span className="text-xs font-medium text-[#4B555E]">
          Awaiting 1-Click Approval
        </span>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <p
            data-testid="metric-pending-approvals"
            className="font-display text-2xl font-extrabold text-[#14181C] tabular-nums"
          >
            {pendingApprovalsCount}
            <span className="text-sm font-normal text-[#64707A] ml-1.5">
              {pendingApprovalsCount === 1 ? "task" : "tasks"}
            </span>
          </p>
          <button
            type="button"
            onClick={onJumpToApprovals}
            className="text-xs font-bold text-[#E84525] hover:text-[#CF3719] underline underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525]"
          >
            Review Queue
          </button>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E2E6EA] rounded-xl p-4 flex flex-col justify-between">
        <span className="text-xs font-medium text-[#4B555E]">
          Founder Hours Saved
        </span>
        <div className="mt-2 flex items-baseline justify-between">
          <p
            data-testid="metric-hours-saved"
            className="font-display text-2xl font-extrabold text-[#14181C] tabular-nums"
          >
            {formatHoursSaved(minutesSaved)}
          </p>
          <span className="text-xs text-[#64707A]">This month</span>
        </div>
      </div>
    </section>
  );
}
