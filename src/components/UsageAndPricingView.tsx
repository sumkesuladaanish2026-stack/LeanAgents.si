import { Check } from "lucide-react";
import { PLAN_TIERS } from "../data/seedData";
import type { PlanId, UsageLogEntry } from "../types/leanagents";

interface UsageAndPricingViewProps {
  logs: UsageLogEntry[];
  currentPlanId: PlanId;
  onSelectPlan: (planId: PlanId) => void;
  onRequestSales: () => void;
}

export function UsageAndPricingView({
  logs,
  currentPlanId,
  onSelectPlan,
  onRequestSales,
}: UsageAndPricingViewProps) {
  return (
    <div className="space-y-10">
      <section aria-labelledby="pricing-heading" className="space-y-4">
        <div>
          <h2
            id="pricing-heading"
            className="font-display text-xl font-extrabold text-[#14181C]"
          >
            Predictable Agent Actions ($0 / $20 / $35)
          </h2>
          <p className="text-sm text-[#4B555E] mt-0.5">
            Pay only for predictable Agent Actions. Switch plans instantly to unlock more active roles or monthly actions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {PLAN_TIERS.map((tier) => {
            const isCurrent = currentPlanId === tier.id;
            const isPopular = Boolean(tier.popular);
            return (
              <article
                key={tier.id}
                data-testid={`plan-card-${tier.id}`}
                className={`rounded-xl bg-[#FFFFFF] p-5 flex flex-col justify-between transition-colors ${
                  isPopular
                    ? "border-2 border-[#E84525]"
                    : isCurrent
                      ? "border border-[#14181C]"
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

                  <ul className="mt-5 space-y-2.5 border-t border-[#ECEFF2] pt-4">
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

                <div className="mt-6">
                  {tier.isEnterprise ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlan(tier.id);
                        onRequestSales();
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                        isCurrent
                          ? "bg-[#14181C] text-[#FFFFFF] border border-[#14181C]"
                          : "bg-[#F7F8FA] text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C]"
                      }`}
                    >
                      {isCurrent ? "Current Plan (Demo)" : "Talk to Sales"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectPlan(tier.id)}
                      disabled={isCurrent}
                      className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                        isCurrent
                          ? "bg-[#F7F8FA] text-[#64707A] border border-[#E2E6EA] cursor-default"
                          : isPopular
                            ? "bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719]"
                            : "bg-[#F7F8FA] text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C]"
                      }`}
                    >
                      {isCurrent ? "Active Plan" : `Switch to ${tier.name}`}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="ledger-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="ledger-heading"
              className="font-display text-xl font-extrabold text-[#14181C]"
            >
              Usage Ledger
            </h2>
            <p className="text-sm text-[#4B555E] mt-0.5">
              Immutable audit log of every agent run, attached PC files, and deducted action credit.
            </p>
          </div>
          <span className="text-xs font-mono text-[#4B555E] tabular-nums">
            {logs.length} recorded runs
          </span>
        </div>

        <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E6EA] bg-[#F7F8FA] text-xs font-semibold text-[#4B555E]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Task Summary</th>
                <th className="py-3 px-4">Model</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFF2] text-xs">
              {logs.map((entry) => {
                const statusColor =
                  entry.status === "Approved" || entry.status === "Completed"
                    ? "text-[#059669]"
                    : entry.status === "Rejected"
                      ? "text-[#DC2626]"
                      : "text-[#E84525]";

                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#F7F8FA] transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-[#64707A] tabular-nums whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#14181C] whitespace-nowrap">
                      {entry.agentName}
                    </td>
                    <td className="py-3 px-4 text-[#4B555E]">
                      <span>{entry.taskSummary}</span>
                      {entry.attachedFileNames &&
                        entry.attachedFileNames.length > 0 && (
                          <span className="block text-[11px] font-mono text-[#64707A] mt-0.5">
                            Files: {entry.attachedFileNames.join(", ")}
                          </span>
                        )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#64707A] whitespace-nowrap">
                      {entry.model}
                    </td>
                    <td
                      className={`py-3 px-4 font-bold whitespace-nowrap ${statusColor}`}
                    >
                      {entry.status}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#14181C] tabular-nums whitespace-nowrap">
                      -{entry.actionsDeducted}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
