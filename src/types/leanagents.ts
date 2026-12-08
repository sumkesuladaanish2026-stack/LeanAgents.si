export type AgentId =
  | "inbox-support"
  | "code-debugger"
  | "social-growth"
  | "outbound-sdr"
  | "content-seo"
  | "competitor-intel"
  | "meeting-ops"
  | "qa-monitor"
  | "bookkeeping-burn"
  | "hiring-scout";

export type AgentModel = "gemini-4-hydrogen" | "gemini-3.1-flash-lite";
export type ReasoningMode = "fast" | "deep";

export type AgentStatus = "active" | "paused";

export type PlanId = "free" | "starter" | "pro" | "scale";

export type ViewId =
  | "home"
  | "command-center"
  | "pc-files"
  | "approval-queue"
  | "shared-memory"
  | "integrations"
  | "usage-pricing";

export interface LocalWorkspaceFile {
  id: string;
  name: string;
  relativePath: string;
  sizeBytes: number;
  mimeType: string;
  content: string;
  source: "pc-local" | "demo";
  addedAt: string;
  hasDiskHandle?: boolean;
}

export type PcFileOperationAction = "delete" | "modify" | "create";

export interface PcFileOperation {
  action: PcFileOperationAction;
  relativePath: string;
  reason: string;
  newContent?: string;
}

export interface ApiRecommendation {
  apiName: string;
  purpose: string;
  endpointOrSdk: string;
  authType: string;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  shortRole: string;
  description: string;
  model: AgentModel;
  reasoningMode: ReasoningMode;
  status: AgentStatus;
  actionsUsed: number;
  defaultChannel: string;
  inputPlaceholder: string;
  sampleLabel: string;
  sampleInput: string;
  systemDirective: string;
}

export interface SharedMemory {
  startupName: string;
  oneLiner: string;
  icp: string;
  brandVoice: string;
  featuresAndPricing: string;
  updatedAt: string;
}

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalItem {
  id: string;
  agentId: AgentId;
  agentName: string;
  modelUsed: AgentModel;
  title: string;
  targetChannel: string;
  draftOutput: string;
  rationale: string;
  status: ApprovalStatus;
  createdAt: string;
  estimatedMinutesSaved: number;
  attachedFileNames?: string[];
  fileOperations?: PcFileOperation[];
  apiRecommendations?: ApiRecommendation[];
}

export type UsageStatus = "Queued" | "Approved" | "Rejected" | "Completed";

export interface UsageLogEntry {
  id: string;
  timestamp: string;
  agentId: AgentId;
  agentName: string;
  taskSummary: string;
  model: AgentModel;
  status: UsageStatus;
  actionsDeducted: number;
  approvalItemId?: string;
  attachedFileNames?: string[];
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  scopes: string;
  connected: boolean;
  connectedAccount?: string;
}

export interface PlanTier {
  id: PlanId;
  name: string;
  audience: string;
  priceLabel: string;
  billingNote: string;
  maxActiveAgents: number; // -1 for unlimited
  monthlyActionLimit: number; // -1 for custom/unlimited
  highlights: string[];
  popular?: boolean;
  isEnterprise?: boolean;
}

export interface AppState {
  planId: PlanId;
  actionsUsed: number;
  minutesSaved: number;
  agents: AgentDefinition[];
  sharedMemory: SharedMemory;
  approvalQueue: ApprovalItem[];
  usageLogs: UsageLogEntry[];
  integrations: IntegrationItem[];
  localFiles: LocalWorkspaceFile[];
}
