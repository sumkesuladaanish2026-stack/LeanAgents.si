import { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { createInitialAppState, INITIAL_LOCAL_FILES } from "./data/seedData";
import {
  applyAgentRunResult,
  canExecuteAction,
  countActiveAgents,
  formatTimestampNow,
  getPlanById,
  hydrateAgents,
  removeLocalFile,
  resolveApprovalItem,
  switchPlanAndEnforceLimits,
  toggleAgentStatus,
  updateApprovalOutput,
  upsertLocalFiles,
} from "./utils/engine";
import { applyFileOperationsToDisk } from "./utils/localFiles";
import type {
  AgentDefinition,
  AgentId,
  AgentModel,
  ApiRecommendation,
  AppState,
  ApprovalItem,
  LocalWorkspaceFile,
  PcFileOperation,
  PlanId,
  SharedMemory,
  ViewId,
} from "./types/leanagents";
import { HomePage } from "./components/HomePage";
import { Sidebar } from "./components/Sidebar";
import { TopMetricsBar } from "./components/TopMetricsBar";
import { CommandBar } from "./components/CommandBar";
import { CommandCenter } from "./components/CommandCenter";
import { PcWorkspaceView } from "./components/PcWorkspaceView";
import { ApprovalQueue } from "./components/ApprovalQueue";
import { SharedMemoryView } from "./components/SharedMemoryView";
import { IntegrationsHub } from "./components/IntegrationsHub";
import { UsageAndPricingView } from "./components/UsageAndPricingView";
import { AgentRunnerModal } from "./components/AgentRunnerModal";
import { PlanModal } from "./components/PlanModal";
import { ToastContainer, type ToastMessage } from "./components/ToastContainer";

const STORAGE_KEY = "leanagents_workspace_v4";

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.agents) && parsed.agents.length === 10) {
        return {
          ...parsed,
          agents: hydrateAgents(parsed.agents),
          localFiles: Array.isArray(parsed.localFiles)
            ? parsed.localFiles
            : INITIAL_LOCAL_FILES,
        };
      }
    }
  } catch {
    // Fall back to clean seed state if storage is unreadable
  }
  return createInitialAppState();
}

const VIEW_HEADERS: Record<ViewId, { title: string; subtitle: string }> = {
  home: {
    title: "Home",
    subtitle: "leanagents.si overview & kinetic architecture",
  },
  "command-center": {
    title: "Command Center",
    subtitle: "Prompt your PC files and run 10 specialized roles as a solo founder",
  },
  "pc-files": {
    title: "PC Workspace",
    subtitle: "Mount local files and folders for any agent prompt",
  },
  "approval-queue": {
    title: "Approval Queue",
    subtitle: "1-click review before anything ships",
  },
  "shared-memory": {
    title: "Shared Memory",
    subtitle: "Company Brain synced across all 10 roles",
  },
  integrations: {
    title: "Integrations",
    subtitle: "1-click startup tool connections with zero code",
  },
  "usage-pricing": {
    title: "Usage & Pricing",
    subtitle: "Action ledger & predictable plans ($0 / $20 / $35)",
  },
};

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeView, setActiveView] = useState<ViewId>("home");
  const [queueTab, setQueueTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [attachedFileIds, setAttachedFileIds] = useState<string[]>([]);
  const [commandPromptDraft, setCommandPromptDraft] = useState("");
  const [runnerAgent, setRunnerAgent] = useState<AgentDefinition | null>(null);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planModalNotice, setPlanModalNotice] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const pushToast = useCallback(
    (tone: ToastMessage["tone"], text: string) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const currentPlan = getPlanById(state.planId);
  const activeAgentsCount = countActiveAgents(state.agents);
  const pendingApprovalsCount = state.approvalQueue.filter(
    (item) => item.status === "pending"
  ).length;

  function handleEnterWorkspace(
    view: ViewId = "command-center",
    presetPrompt?: string
  ) {
    if (presetPrompt) {
      setCommandPromptDraft(presetPrompt);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function handleSelectAgentFromHome(agent: AgentDefinition) {
    setActiveView("command-center");
    window.scrollTo({ top: 0, behavior: "auto" });
    handleOpenRunner(agent);
  }

  function handleToggleAgent(id: AgentId) {
    const result = toggleAgentStatus(state.agents, id, state.planId);
    if (!result.changed && result.error) {
      setPlanModalNotice(result.error);
      setPlanModalOpen(true);
      return;
    }
    setState((prev) => ({ ...prev, agents: result.agents }));
    const updated = result.agents.find((a) => a.id === id);
    if (updated) {
      pushToast(
        "info",
        `${updated.name} is now ${updated.status === "active" ? "Active" : "Paused"}.`
      );
    }
  }

  function handleOpenRunner(agent: AgentDefinition) {
    const check = canExecuteAction(state.actionsUsed, state.planId);
    if (!check.allowed) {
      setPlanModalNotice(check.reason ?? null);
      setPlanModalOpen(true);
      return;
    }
    setRunnerAgent(agent);
  }

  function handleAddLocalFiles(incoming: LocalWorkspaceFile[]): string[] {
    setState((prev) => ({
      ...prev,
      localFiles: upsertLocalFiles(prev.localFiles, incoming),
    }));
    const addedIds = incoming.map((f) => f.id);
    setAttachedFileIds((prev) => Array.from(new Set([...prev, ...addedIds])));
    return addedIds;
  }

  function handleRemoveLocalFile(fileId: string) {
    setState((prev) => ({
      ...prev,
      localFiles: removeLocalFile(prev.localFiles, fileId),
    }));
    setAttachedFileIds((prev) => prev.filter((id) => id !== fileId));
    pushToast("info", "Removed file from PC Workspace.");
  }

  function handleToggleAttachFile(fileId: string) {
    setAttachedFileIds((prev) =>
      prev.includes(fileId)
        ? prev.filter((id) => id !== fileId)
        : [...prev, fileId]
    );
  }

  function handleUseFileInCommand(file: LocalWorkspaceFile) {
    setAttachedFileIds((prev) =>
      prev.includes(file.id) ? prev : [...prev, file.id]
    );
    setCommandPromptDraft(
      `Take my ${file.name} file and email ... saying thank you`
    );
    setActiveView("command-center");
    pushToast("info", `Attached ${file.name} to your Command Bar.`);
  }

  function handleAgentExecuteSuccess(payload: {
    agent: AgentDefinition;
    modelUsed: AgentModel;
    title: string;
    targetChannel: string;
    taskSummary: string;
    draftOutput: string;
    rationale: string;
    estimatedMinutesSaved: number;
    attachedFileNames?: string[];
    fileOperations?: PcFileOperation[];
    apiRecommendations?: ApiRecommendation[];
  }): ApprovalItem | null {
    const { nextState, approvalItem } = applyAgentRunResult(state, {
      ...payload,
      nowTimestamp: formatTimestampNow(),
    });
    setState(nextState);
    pushToast(
      "success",
      `${payload.agent.name} queued a draft for 1-click approval (-1 Action).`
    );
    return approvalItem;
  }

  async function handleApproveItem(id: string) {
    const target = state.approvalQueue.find((i) => i.id === id);
    setState((prev) => resolveApprovalItem(prev, id, "approved"));

    if (target?.fileOperations && target.fileOperations.length > 0) {
      const diskResult = await applyFileOperationsToDisk(target.fileOperations);
      if (diskResult.appliedToDisk > 0) {
        pushToast(
          "success",
          `Approved & applied ${diskResult.appliedToDisk} file ${
            diskResult.appliedToDisk === 1 ? "change" : "changes"
          } directly on your PC disk.`
        );
      } else {
        pushToast(
          "success",
          `Approved & executed ${target.fileOperations.length} PC workspace ${
            target.fileOperations.length === 1 ? "action" : "actions"
          }.`
        );
      }
      if (diskResult.errors.length > 0) {
        pushToast("error", diskResult.errors[0]);
      }
      return;
    }

    pushToast(
      "success",
      `Approved & executed: ${target?.title ?? "Agent task"} (${target?.targetChannel ?? "Channel"}).`
    );
  }

  function handleRejectItem(id: string) {
    const target = state.approvalQueue.find((i) => i.id === id);
    setState((prev) => resolveApprovalItem(prev, id, "rejected"));
    pushToast(
      "info",
      `Rejected draft: ${target?.title ?? "Agent task"}.`
    );
  }

  function handleEditOutput(id: string, nextOutput: string) {
    setState((prev) => updateApprovalOutput(prev, id, nextOutput));
    pushToast("info", "Updated draft output before approval.");
  }

  function handleSaveMemory(nextMemory: SharedMemory) {
    setState((prev) => ({ ...prev, sharedMemory: nextMemory }));
    pushToast(
      "success",
      `Saved Company Brain for ${nextMemory.startupName || "your startup"}.`
    );
  }

  function handleToggleIntegration(id: string) {
    setState((prev) => ({
      ...prev,
      integrations: prev.integrations.map((item) => {
        if (item.id !== id) return item;
        const nextConnected = !item.connected;
        return {
          ...item,
          connected: nextConnected,
          connectedAccount: nextConnected
            ? item.connectedAccount ||
              `${(prev.sharedMemory.startupName || "founder").toLowerCase().replace(/\s+/g, "")}@workspace`
            : item.connectedAccount,
        };
      }),
    }));
    const item = state.integrations.find((i) => i.id === id);
    if (item) {
      pushToast(
        item.connected ? "info" : "success",
        `${item.name} ${item.connected ? "disconnected" : "connected in 1 click"}.`
      );
    }
  }

  function handleSelectPlan(planId: PlanId) {
    const plan = getPlanById(planId);
    setState((prev) => switchPlanAndEnforceLimits(prev, planId));
    pushToast(
      "success",
      `Switched to ${plan.name} plan (${
        plan.maxActiveAgents === -1 ? "Unlimited" : plan.maxActiveAgents
      } active roles).`
    );
  }

  const headerMeta = VIEW_HEADERS[activeView];

  return (
    <>
      {activeView === "home" ? (
        <HomePage
          pendingCount={pendingApprovalsCount}
          currentPlanId={state.planId}
          onEnterWorkspace={handleEnterWorkspace}
          onSelectAgentFromHome={handleSelectAgentFromHome}
          onSelectPlan={handleSelectPlan}
        />
      ) : (
        <div className="min-h-screen bg-[#F7F8FA] text-[#14181C] flex">
          <Sidebar
            activeView={activeView}
            onSelectView={(view) => {
              setActiveView(view);
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            pendingCount={pendingApprovalsCount}
            localFilesCount={state.localFiles.length}
            activeAgentsCount={activeAgentsCount}
            currentPlan={currentPlan}
            actionsUsed={state.actionsUsed}
            onOpenPlanModal={() => {
              setPlanModalNotice(null);
              setPlanModalOpen(true);
            }}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />

          <div className="flex-1 min-w-0 flex flex-col">
            <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E6EA] px-5 sm:px-8 py-4">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(true)}
                    aria-label="Open navigation menu"
                    className="lg:hidden p-2 rounded-lg bg-[#F7F8FA] border border-[#E2E6EA] text-[#14181C] shrink-0"
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#14181C] truncate">
                      {headerMeta.title}
                    </h1>
                    <p className="text-xs text-[#4B555E] truncate">
                      {headerMeta.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveView("approval-queue")}
                    className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#F7F8FA] border border-[#E2E6EA] text-[#14181C] hover:border-[#14181C] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Approval Queue</span>
                    <span className="font-mono text-[#E84525] tabular-nums">
                      ({pendingApprovalsCount})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlanModalNotice(null);
                      setPlanModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] transition-colors whitespace-nowrap shrink-0"
                  >
                    {currentPlan.id === "pro" ? "Pro Plan" : "Upgrade Plan"}
                  </button>
                </div>
              </div>
            </header>

            <main className="flex-1 px-5 sm:px-8 py-6">
              <div className="max-w-7xl mx-auto space-y-8">
                {activeView === "command-center" && (
                  <>
                    <CommandBar
                      agents={state.agents}
                      localFiles={state.localFiles}
                      sharedMemory={state.sharedMemory}
                      integrations={state.integrations}
                      attachedFileIds={attachedFileIds}
                      promptDraft={commandPromptDraft}
                      onPromptDraftChange={setCommandPromptDraft}
                      onToggleAttachFile={handleToggleAttachFile}
                      onAddLocalFiles={handleAddLocalFiles}
                      onExecuteSuccess={handleAgentExecuteSuccess}
                      onGoToQueue={() => {
                        setQueueTab("pending");
                        setActiveView("approval-queue");
                      }}
                      canRunAction={() =>
                        canExecuteAction(state.actionsUsed, state.planId)
                      }
                      onBlockedAction={(reason) => {
                        setPlanModalNotice(reason ?? null);
                        setPlanModalOpen(true);
                      }}
                      onNotify={pushToast}
                    />
                    <TopMetricsBar
                      activeAgentsCount={activeAgentsCount}
                      currentPlan={currentPlan}
                      actionsUsed={state.actionsUsed}
                      pendingApprovalsCount={pendingApprovalsCount}
                      minutesSaved={state.minutesSaved}
                      onJumpToApprovals={() => setActiveView("approval-queue")}
                    />
                    <CommandCenter
                      agents={state.agents}
                      onToggleAgent={handleToggleAgent}
                      onRunAgent={handleOpenRunner}
                      onNavigateView={setActiveView}
                    />
                  </>
                )}

                {activeView === "pc-files" && (
                  <PcWorkspaceView
                    files={state.localFiles}
                    onAddFiles={handleAddLocalFiles}
                    onRemoveFile={handleRemoveLocalFile}
                    onUseFileInCommand={handleUseFileInCommand}
                    onNotify={pushToast}
                  />
                )}

                {activeView === "approval-queue" && (
                  <ApprovalQueue
                    items={state.approvalQueue}
                    initialTab={queueTab}
                    onApprove={handleApproveItem}
                    onReject={handleRejectItem}
                    onEditOutput={handleEditOutput}
                    onJumpToDashboard={() => setActiveView("command-center")}
                  />
                )}

                {activeView === "shared-memory" && (
                  <SharedMemoryView
                    memory={state.sharedMemory}
                    onSaveMemory={handleSaveMemory}
                  />
                )}

                {activeView === "integrations" && (
                  <IntegrationsHub
                    integrations={state.integrations}
                    onToggleIntegration={handleToggleIntegration}
                  />
                )}

                {activeView === "usage-pricing" && (
                  <UsageAndPricingView
                    logs={state.usageLogs}
                    currentPlanId={state.planId}
                    onSelectPlan={handleSelectPlan}
                    onRequestSales={() =>
                      pushToast(
                        "info",
                        "Enterprise Sandbox demo activated. Sales request logged for your workspace."
                      )
                    }
                  />
                )}
              </div>
            </main>
          </div>
        </div>
      )}

      {runnerAgent && (
        <AgentRunnerModal
          agent={state.agents.find((a) => a.id === runnerAgent.id) ?? runnerAgent}
          sharedMemory={state.sharedMemory}
          integrations={state.integrations}
          localFiles={state.localFiles}
          onAddLocalFiles={handleAddLocalFiles}
          onClose={() => setRunnerAgent(null)}
          onExecuteSuccess={handleAgentExecuteSuccess}
          onGoToQueue={() => {
            setRunnerAgent(null);
            setActiveView("approval-queue");
          }}
        />
      )}

      {planModalOpen && (
        <PlanModal
          currentPlanId={state.planId}
          notice={planModalNotice}
          onSelectPlan={handleSelectPlan}
          onClose={() => {
            setPlanModalOpen(false);
            setPlanModalNotice(null);
          }}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((toast) => toast.id !== id))
        }
      />
    </>
  );
}
