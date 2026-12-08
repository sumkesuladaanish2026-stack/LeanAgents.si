import { Check, X } from "lucide-react";
import { PLAN_TIERS } from "../data/seedData";
import type { PlanId } from "../types/leanagents";

interface PlanModalProps {
  currentPlanId: PlanId;
  notice?: string | null;
  onSelectPlan: (planId: PlanId) => void;
  onClose: () => void;
}

export function PlanModal({
  currentPlanId,
  notice,
  onSelectPlan,
  onClose,
}: PlanModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14181C]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] border border-[#E2E6EA] shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="plan-modal-title"
              className="font-display text-xl font-extrabold text-[#14181C]"
            >
              Plan & Agent Capacity
            </h2>
            <p className="text-sm text-[#4B555E] mt-0.5">
              Pay only for predictable Agent Actions. Switch tiers anytime to unlock all 10 roles.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plan modal"
            className="p-1.5 rounded-lg text-[#4B555E] hover:text-[#14181C] hover:bg-[#F7F8FA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {notice && (
          <div className="rounded-lg bg-[#FFF1EE] border border-[#E84525]/45 px-4 py-3 text-xs font-medium text-[#14181C]">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {PLAN_TIERS.map((tier) => {
            const isCurrent = tier.id === currentPlanId;
            return (
              <div
                key={tier.id}
                className={`rounded-xl p-4 flex flex-col justify-between ${
                  tier.popular
                    ? "bg-[#FFFFFF] border-2 border-[#E84525]"
                    : "bg-[#F7F8FA] border border-[#E2E6EA]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 min-h-[20px]">
                    <span className="font-display text-sm font-bold text-[#14181C]">
                      {tier.name}
                    </span>
                    {tier.popular && (
                      <span className="px-1.5 py-0.5 rounded text-[11px] font-bold bg-[#E84525] text-[#FFFFFF] whitespace-nowrap">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-display text-2xl font-extrabold text-[#14181C] tabular-nums">
                    {tier.priceLabel}
                    <span className="text-xs font-normal text-[#4B555E]">
                      {" "}
                      {tier.billingNote}
                    </span>
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[#ECEFF2] pt-3">
                    {tier.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-1.5 text-xs text-[#14181C]"
                      >
                        <Check
                          className="w-3.5 h-3.5 text-[#E84525] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => {
                    onSelectPlan(tier.id);
                    onClose();
                  }}
                  className={`mt-5 w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    isCurrent
                      ? "bg-[#FFFFFF] text-[#64707A] border border-[#E2E6EA]"
                      : tier.popular
                        ? "bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719]"
                        : "bg-[#FFFFFF] text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C]"
                  }`}
                >
                  {isCurrent
                    ? "Active Plan"
                    : tier.isEnterprise
                      ? "Select Scale Demo"
                      : `Switch to ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
