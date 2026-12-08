import {
  Activity,
  Brain,
  CheckSquare,
  FolderOpen,
  Home,
  LayoutGrid,
  Plug,
  X,
} from "lucide-react";
import type { PlanTier, ViewId } from "../types/leanagents";
import { BrandLogo } from "./BrandLogo";

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  pendingCount: number;
  localFilesCount: number;
  activeAgentsCount: number;
  currentPlan: PlanTier;
  actionsUsed: number;
  onOpenPlanModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: ViewId;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "command-center", label: "Command Center", icon: LayoutGrid },
  { id: "pc-files", label: "PC Workspace", icon: FolderOpen },
  { id: "approval-queue", label: "Approval Queue", icon: CheckSquare },
  { id: "shared-memory", label: "Shared Memory", icon: Brain },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "usage-pricing", label: "Usage & Pricing", icon: Activity },
];

export function Sidebar({
  activeView,
  onSelectView,
  pendingCount,
  localFilesCount,
  activeAgentsCount,
  currentPlan,
  actionsUsed,
  onOpenPlanModal,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const maxAgentsLabel =
    currentPlan.maxActiveAgents === -1 ? "Unlimited" : String(currentPlan.maxActiveAgents);
  const maxActionsLabel =
    currentPlan.monthlyActionLimit === -1
      ? "Unlimited"
      : currentPlan.monthlyActionLimit.toLocaleString();

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#FFFFFF] border-r border-[#E2E6EA] w-64 shrink-0">
      <div>
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6EA]">
          <button
            type="button"
            onClick={() => {
              onSelectView("home");
              onCloseMobile();
            }}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#E84525]"
          >
            <BrandLogo size="sm" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-md text-[#4B555E] hover:text-[#14181C] hover:bg-[#F7F8FA] focus-visible:outline-2 focus-visible:outline-[#E84525]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Primary Navigation" className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                  isActive
                    ? "bg-[#14181C] text-[#FFFFFF] font-semibold"
                    : "text-[#4B555E] hover:text-[#14181C] hover:bg-[#F7F8FA]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#E84525]" : "text-[#4B555E]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === "approval-queue" && pendingCount > 0 && (
                  <span
                    data-testid="sidebar-pending-count"
                    className={`ml-2 px-1.5 py-0.5 text-xs font-mono font-bold tabular-nums rounded ${
                      isActive
                        ? "bg-[#E84525] text-[#FFFFFF]"
                        : "bg-[#FFF1EE] text-[#E84525] border border-[#E84525]/30"
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
                {item.id === "pc-files" && localFilesCount > 0 && (
                  <span
                    className={`ml-2 text-xs font-mono tabular-nums ${
                      isActive ? "text-[#CBD2D9]" : "text-[#64707A]"
                    }`}
                  >
                    {localFilesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#E2E6EA] space-y-3 bg-[#F7F8FA]">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#4B555E]">Current Plan</span>
            <span className="font-bold text-[#14181C]">{currentPlan.name}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#4B555E] tabular-nums font-mono">
            <span>
              {activeAgentsCount}/{maxAgentsLabel} roles
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {actionsUsed.toLocaleString()}/{maxActionsLabel}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenPlanModal}
          className="w-full py-2 px-3 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525]"
        >
          Manage Plan
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0">
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14181C]/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{content}</aside>
        </div>
      )}
    </>
  );
}
