import { INITIAL_AGENTS, PLAN_TIERS } from "../data/seedData";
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
  PlanTier,
  SharedMemory,
  UsageLogEntry,
} from "../types/leanagents";

export function getPlanById(planId: PlanId): PlanTier {
  return PLAN_TIERS.find((p) => p.id === planId) ?? PLAN_TIERS[1];
}

export function countActiveAgents(agents: AgentDefinition[]): number {
  return agents.filter((a) => a.status === "active").length;
}

export function canActivateAgent(
  agents: AgentDefinition[],
  targetId: AgentId,
  planId: PlanId
): { allowed: boolean; reason?: string } {
  const target = agents.find((a) => a.id === targetId);
  if (!target) {
    return { allowed: false, reason: "Agent not found." };
  }
  if (target.status === "active") {
    return { allowed: true };
  }
  const plan = getPlanById(planId);
  if (plan.maxActiveAgents === -1) {
    return { allowed: true };
  }
  const activeCount = countActiveAgents(agents);
  if (activeCount >= plan.maxActiveAgents) {
    return {
      allowed: false,
      reason: `Your ${plan.name} plan allows up to ${plan.maxActiveAgents} active ${
        plan.maxActiveAgents === 1 ? "agent" : "agents"
      }. Pause an agent or upgrade to Pro to unlock all 10.`,
    };
  }
  return { allowed: true };
}

export function toggleAgentStatus(
  agents: AgentDefinition[],
  targetId: AgentId,
  planId: PlanId
): { agents: AgentDefinition[]; changed: boolean; error?: string } {
  const target = agents.find((a) => a.id === targetId);
  if (!target) {
    return { agents, changed: false, error: "Agent not found." };
  }

  if (target.status === "paused") {
    const check = canActivateAgent(agents, targetId, planId);
    if (!check.allowed) {
      return { agents, changed: false, error: check.reason };
    }
  }

  const nextStatus = target.status === "active" ? "paused" : "active";
  return {
    agents: agents.map((a) =>
      a.id === targetId ? { ...a, status: nextStatus } : a
    ),
    changed: true,
  };
}

export function canExecuteAction(
  actionsUsed: number,
  planId: PlanId
): { allowed: boolean; reason?: string } {
  const plan = getPlanById(planId);
  if (plan.monthlyActionLimit === -1) {
    return { allowed: true };
  }
  if (actionsUsed >= plan.monthlyActionLimit) {
    return {
      allowed: false,
      reason: `Monthly limit of ${plan.monthlyActionLimit.toLocaleString()} actions reached on the ${plan.name} plan. Upgrade your plan to continue running agents.`,
    };
  }
  return { allowed: true };
}

export function switchPlanAndEnforceLimits(
  state: AppState,
  newPlanId: PlanId
): AppState {
  const nextPlan = getPlanById(newPlanId);
  let remainingAllowed =
    nextPlan.maxActiveAgents === -1 ? Infinity : nextPlan.maxActiveAgents;

  const adjustedAgents = state.agents.map((agent) => {
    if (agent.status !== "active") {
      return agent;
    }
    if (remainingAllowed > 0) {
      remainingAllowed -= 1;
      return agent;
    }
    return { ...agent, status: "paused" as const };
  });

  return {
    ...state,
    planId: newPlanId,
    agents: adjustedAgents,
  };
}

export function upsertLocalFiles(
  existing: LocalWorkspaceFile[],
  incoming: LocalWorkspaceFile[]
): LocalWorkspaceFile[] {
  const map = new Map<string, LocalWorkspaceFile>();
  for (const file of existing) {
    map.set(file.relativePath, file);
  }
  for (const file of incoming) {
    map.set(file.relativePath, file);
  }
  return Array.from(map.values());
}

export function removeLocalFile(
  existing: LocalWorkspaceFile[],
  fileId: string
): LocalWorkspaceFile[] {
  return existing.filter((f) => f.id !== fileId);
}

const WORKSPACE_SCAN_PATTERN =
  /\b(folder|directory|unwanted|clean|cleanup|delete|remove|unused|debug|fix\s+my\s+code|scan|repo|project|workspace|codebase|api|apis|integrate)\b/i;

export function findReferencedFiles(
  prompt: string,
  explicitIds: string[],
  localFiles: LocalWorkspaceFile[]
): LocalWorkspaceFile[] {
  const lower = prompt.toLowerCase();
  const seen = new Set<string>();
  const matched: LocalWorkspaceFile[] = [];

  for (const file of localFiles) {
    const isExplicit = explicitIds.includes(file.id);
    const nameMatch =
      file.name.length > 2 && lower.includes(file.name.toLowerCase());
    const baseName = file.name.replace(/\.[^.]+$/, "").toLowerCase();
    const baseMatch = baseName.length > 3 && lower.includes(baseName);
    const pathParts = file.relativePath.toLowerCase().split("/");
    const folderMatch = pathParts
      .slice(0, -1)
      .some((seg) => seg.length > 3 && lower.includes(seg));

    if (isExplicit || nameMatch || baseMatch || folderMatch) {
      if (!seen.has(file.id)) {
        seen.add(file.id);
        matched.push(file);
      }
    }
  }

  // If the founder asks a folder/cleanup/debug/API coding prompt without naming a specific file,
  // include mounted workspace files automatically (prioritizing pc-local files first).
  if (matched.length === 0 && WORKSPACE_SCAN_PATTERN.test(prompt)) {
    const prioritized = [...localFiles].sort((a, b) => {
      if (a.source === "pc-local" && b.source !== "pc-local") return -1;
      if (a.source !== "pc-local" && b.source === "pc-local") return 1;
      return 0;
    });
    return prioritized.slice(0, 10);
  }

  return matched;
}

export function applyFileOperationsToStateFiles(
  localFiles: LocalWorkspaceFile[],
  operations: PcFileOperation[],
  nowTimestamp: string
): LocalWorkspaceFile[] {
  if (!operations || operations.length === 0) return localFiles;

  let next = [...localFiles];

  for (const op of operations) {
    const targetPathLower = op.relativePath.toLowerCase();
    if (op.action === "delete") {
      next = next.filter(
        (f) =>
          f.relativePath.toLowerCase() !== targetPathLower &&
          f.name.toLowerCase() !== targetPathLower
      );
    } else if (op.action === "modify" && typeof op.newContent === "string") {
      const idx = next.findIndex(
        (f) =>
          f.relativePath.toLowerCase() === targetPathLower ||
          f.name.toLowerCase() === targetPathLower
      );
      if (idx >= 0) {
        next[idx] = {
          ...next[idx],
          content: op.newContent,
          sizeBytes: op.newContent.length,
          addedAt: nowTimestamp,
        };
      }
    } else if (op.action === "create" && typeof op.newContent === "string") {
      const existingIdx = next.findIndex(
        (f) => f.relativePath.toLowerCase() === targetPathLower
      );
      const fileName = op.relativePath.split("/").pop() || op.relativePath;
      const newEntry: LocalWorkspaceFile = {
        id: `pc-gen-${op.relativePath}-${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, "_"),
        name: fileName,
        relativePath: op.relativePath,
        sizeBytes: op.newContent.length,
        mimeType: fileName.endsWith(".json")
          ? "application/json"
          : fileName.endsWith(".ts") || fileName.endsWith(".tsx")
            ? "text/typescript"
            : "text/plain",
        content: op.newContent,
        source: "pc-local",
        addedAt: nowTimestamp,
      };
      if (existingIdx >= 0) {
        next[existingIdx] = newEntry;
      } else {
        next = [newEntry, ...next];
      }
    }
  }

  return next;
}

export function hydrateAgents(
  savedAgents: Partial<AgentDefinition>[]
): AgentDefinition[] {
  return INITIAL_AGENTS.map((seed) => {
    const match = savedAgents.find((s) => s.id === seed.id);
    if (!match) return seed;
    return {
      ...seed,
      status: match.status ?? seed.status,
      actionsUsed:
        typeof match.actionsUsed === "number" ? match.actionsUsed : seed.actionsUsed,
    };
  });
}

export interface AgentExecutionPayload {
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
  nowTimestamp: string;
}

export function applyAgentRunResult(
  state: AppState,
  payload: AgentExecutionPayload
): { nextState: AppState; approvalItem: ApprovalItem } {
  const approvalId = `appr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const logId = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const approvalItem: ApprovalItem = {
    id: approvalId,
    agentId: payload.agent.id,
    agentName: payload.agent.name,
    modelUsed: payload.modelUsed,
    title: payload.title,
    targetChannel: payload.targetChannel,
    draftOutput: payload.draftOutput,
    rationale: payload.rationale,
    status: "pending",
    createdAt: "Just now",
    estimatedMinutesSaved: payload.estimatedMinutesSaved,
    attachedFileNames: payload.attachedFileNames,
    fileOperations: payload.fileOperations,
    apiRecommendations: payload.apiRecommendations,
  };

  const logEntry: UsageLogEntry = {
    id: logId,
    timestamp: payload.nowTimestamp,
    agentId: payload.agent.id,
    agentName: payload.agent.name,
    taskSummary: payload.taskSummary,
    model: payload.modelUsed,
    status: "Queued",
    actionsDeducted: 1,
    approvalItemId: approvalId,
    attachedFileNames: payload.attachedFileNames,
  };

  const nextState: AppState = {
    ...state,
    actionsUsed: state.actionsUsed + 1,
    minutesSaved: state.minutesSaved + payload.estimatedMinutesSaved,
    agents: state.agents.map((a) =>
      a.id === payload.agent.id ? { ...a, actionsUsed: a.actionsUsed + 1 } : a
    ),
    approvalQueue: [approvalItem, ...state.approvalQueue],
    usageLogs: [logEntry, ...state.usageLogs],
  };

  return { nextState, approvalItem };
}

export function resolveApprovalItem(
  state: AppState,
  itemId: string,
  resolution: "approved" | "rejected"
): AppState {
  const nextStatus = resolution === "approved" ? "Approved" : "Rejected";
  const target = state.approvalQueue.find((item) => item.id === itemId);

  const nextLocalFiles =
    resolution === "approved" && target?.fileOperations && target.fileOperations.length > 0
      ? applyFileOperationsToStateFiles(
          state.localFiles,
          target.fileOperations,
          formatTimestampNow()
        )
      : state.localFiles;

  return {
    ...state,
    localFiles: nextLocalFiles,
    approvalQueue: state.approvalQueue.map((item) =>
      item.id === itemId ? { ...item, status: resolution } : item
    ),
    usageLogs: state.usageLogs.map((log) =>
      log.approvalItemId === itemId ? { ...log, status: nextStatus } : log
    ),
  };
}

export function updateApprovalOutput(
  state: AppState,
  itemId: string,
  draftOutput: string
): AppState {
  return {
    ...state,
    approvalQueue: state.approvalQueue.map((item) =>
      item.id === itemId ? { ...item, draftOutput } : item
    ),
  };
}

export function formatHoursSaved(minutesSaved: number): string {
  const hours = minutesSaved / 60;
  return `${hours.toFixed(1)} hrs`;
}

export function formatTimestampNow(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function summarizeSharedMemory(memory: SharedMemory): string {
  if (!memory.startupName.trim()) {
    return "No Shared Memory configured yet.";
  }
  return `${memory.startupName.trim()} — ${memory.oneLiner.trim()}`;
}
