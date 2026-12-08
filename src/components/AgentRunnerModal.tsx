import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  Loader2,
  Paperclip,
  Play,
  Trash2,
  X,
} from "lucide-react";
import type {
  AgentDefinition,
  AgentModel,
  ApiRecommendation,
  ApprovalItem,
  IntegrationItem,
  LocalWorkspaceFile,
  PcFileOperation,
  SharedMemory,
} from "../types/leanagents";
import { findReferencedFiles, summarizeSharedMemory } from "../utils/engine";
import { readFileListToWorkspace } from "../utils/localFiles";
import { AgentIcon } from "./AgentIcon";

interface AgentRunnerModalProps {
  agent: AgentDefinition;
  sharedMemory: SharedMemory;
  integrations: IntegrationItem[];
  localFiles: LocalWorkspaceFile[];
  onAddLocalFiles: (files: LocalWorkspaceFile[]) => string[];
  onClose: () => void;
  onExecuteSuccess: (payload: {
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
  }) => ApprovalItem | null;
  onGoToQueue: () => void;
}

export function AgentRunnerModal({
  agent,
  sharedMemory,
  integrations,
  localFiles,
  onAddLocalFiles,
  onClose,
  onExecuteSuccess,
  onGoToQueue,
}: AgentRunnerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [taskInput, setTaskInput] = useState("");
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdItem, setCreatedItem] = useState<ApprovalItem | null>(null);

  const connectedIntegrations = integrations
    .filter((i) => i.connected)
    .map((i) => i.id);

  const attachedFiles = findReferencedFiles(taskInput, selectedFileIds, localFiles);

  function toggleFile(id: string) {
    setSelectedFileIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handlePickedFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const loaded = await readFileListToWorkspace(list);
    if (loaded.length > 0) {
      const addedIds = onAddLocalFiles(loaded);
      setSelectedFileIds((prev) => Array.from(new Set([...prev, ...addedIds])));
    }
  }

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    if (!taskInput.trim()) {
      setErrorMsg("Enter a task input or load the sample before running.");
      return;
    }

    setErrorMsg(null);
    setIsRunning(true);

    try {
      const response = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: agent.id,
          agentName: agent.name,
          agentRole: agent.shortRole,
          reasoningMode: agent.reasoningMode,
          systemDirective: agent.systemDirective,
          taskInput: taskInput.trim(),
          attachedFiles: attachedFiles.map((f) => ({
            name: f.name,
            relativePath: f.relativePath,
            content: f.content,
          })),
          connectedIntegrations,
          sharedMemory,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "Failed to execute agent task.");
        return;
      }

      const queued = onExecuteSuccess({
        agent,
        modelUsed: data.modelUsed || agent.model,
        title: data.result.title,
        targetChannel: data.result.targetChannel,
        taskSummary: data.result.taskSummary,
        draftOutput: data.result.draftOutput,
        rationale: data.result.rationale,
        estimatedMinutesSaved: data.result.estimatedMinutesSaved,
        attachedFileNames: attachedFiles.map((f) => f.name),
        fileOperations: data.result.fileOperations,
        apiRecommendations: data.result.apiRecommendations,
      });

      if (queued) {
        setCreatedItem(queued);
      }
    } catch {
      setErrorMsg("Network error while contacting leanagents.si.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14181C]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="runner-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] border border-[#E2E6EA] shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E2E6EA]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#FFF1EE] border border-[#E84525]/35 flex items-center justify-center text-[#E84525] shrink-0">
              <AgentIcon agentId={agent.id} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="runner-modal-title"
                className="font-display text-lg font-extrabold text-[#14181C]"
              >
                {agent.name}
              </h2>
              <p className="text-xs text-[#4B555E] mt-0.5">
                {agent.shortRole}
                <span aria-hidden="true"> · </span>
                <span>{agent.defaultChannel}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono text-[#E84525]">
                  {agent.reasoningMode === "deep" ? "Deep Reasoning" : "Fast Mode"}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close agent runner"
            className="p-1.5 rounded-lg text-[#4B555E] hover:text-[#14181C] hover:bg-[#F7F8FA] focus-visible:outline-2 focus-visible:outline-[#E84525]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-lg bg-[#F7F8FA] border border-[#E2E6EA] px-4 py-3 space-y-1">
            <p className="text-xs font-semibold text-[#14181C]">
              Shared Startup Memory Active
            </p>
            <p className="text-xs text-[#4B555E] leading-relaxed">
              {summarizeSharedMemory(sharedMemory)}
            </p>
          </div>

          {!createdItem ? (
            <form onSubmit={handleRun} className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="agent-task-input"
                    className="text-sm font-semibold text-[#14181C]"
                  >
                    Task Prompt
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setTaskInput(agent.sampleInput);
                      setErrorMsg(null);
                    }}
                    className="text-xs font-semibold text-[#E84525] hover:text-[#CF3719] underline underline-offset-4 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525]"
                  >
                    {agent.sampleLabel}
                  </button>
                </div>
                <textarea
                  id="agent-task-input"
                  rows={5}
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder={agent.inputPlaceholder}
                  className="w-full rounded-xl bg-[#F7F8FA] border border-[#CBD2D9] px-4 py-3 text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none focus:border-[#E84525] focus:bg-[#FFFFFF] font-sans leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4B555E]">
                    Attach PC Files (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E84525] hover:text-[#CF3719] underline underline-offset-4"
                  >
                    <Paperclip className="w-3 h-3" aria-hidden="true" />
                    <span>Pick from PC</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void handlePickedFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {localFiles.map((file) => {
                    const active = attachedFiles.some((f) => f.id === file.id);
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => toggleFile(file.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
                          active
                            ? "bg-[#E84525] text-[#FFFFFF] font-semibold"
                            : "bg-[#F7F8FA] border border-[#E2E6EA] text-[#4B555E] hover:text-[#14181C] hover:border-[#4B555E]"
                        }`}
                      >
                        <FileText className="w-3 h-3" aria-hidden="true" />
                        <span>{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg bg-[#FFF1EE] border border-[#E84525]/40 px-3.5 py-2.5 text-xs text-[#B92B11]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E84525]" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg text-xs font-semibold text-[#4B555E] hover:text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C] transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRunning}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] disabled:opacity-60 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525]"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Execute Task (1 Action)</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#059669]">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                <span>Generated & Sent to Approval Queue (-1 Action)</span>
              </div>

              <div className="rounded-xl bg-[#F7F8FA] border border-[#E2E6EA] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#14181C]">
                    {createdItem.title}
                  </h3>
                  <span className="text-xs font-mono text-[#4B555E]">
                    {createdItem.targetChannel}
                  </span>
                </div>

                {createdItem.fileOperations && createdItem.fileOperations.length > 0 && (
                  <div className="rounded-lg bg-[#FFFFFF] border border-[#E2E6EA] p-3 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B555E]">
                      PC File Actions Pending Approval ({createdItem.fileOperations.length})
                    </p>
                    <ul className="space-y-1">
                      {createdItem.fileOperations.map((op, i) => (
                        <li
                          key={`${op.relativePath}-${i}`}
                          className="flex items-center gap-2 text-xs font-mono"
                        >
                          {op.action === "delete" ? (
                            <Trash2 className="w-3.5 h-3.5 text-[#E84525] shrink-0" aria-hidden="true" />
                          ) : (
                            <Code2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
                          )}
                          <span
                            className={`font-bold uppercase ${
                              op.action === "delete"
                                ? "text-[#E84525]"
                                : op.action === "create"
                                  ? "text-[#059669]"
                                  : "text-[#14181C]"
                            }`}
                          >
                            {op.action}
                          </span>
                          <span className="text-[#14181C] truncate">{op.relativePath}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {createdItem.apiRecommendations && createdItem.apiRecommendations.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {createdItem.apiRecommendations.map((api) => (
                      <div
                        key={api.apiName}
                        className="rounded-lg bg-[#FFFFFF] border border-[#E2E6EA] p-2.5 text-xs space-y-0.5"
                      >
                        <p className="font-bold text-[#14181C]">{api.apiName}</p>
                        <p className="font-mono text-[11px] text-[#E84525]">
                          {api.endpointOrSdk} · {api.authType}
                        </p>
                        <p className="text-[#4B555E]">{api.purpose}</p>
                      </div>
                    ))}
                  </div>
                )}

                <pre className="whitespace-pre-wrap font-mono text-xs text-[#F8FAFC] leading-relaxed bg-[#14181C] rounded-lg p-3 border border-[#2A3138] max-h-60 overflow-y-auto">
                  {createdItem.draftOutput}
                </pre>
                <p className="text-xs text-[#4B555E]">{createdItem.rationale}</p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setCreatedItem(null);
                    setTaskInput("");
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-[#4B555E] hover:text-[#14181C] border border-[#CBD2D9] hover:border-[#14181C] transition-colors whitespace-nowrap"
                >
                  Run Another Task
                </button>
                <button
                  type="button"
                  onClick={onGoToQueue}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] transition-colors whitespace-nowrap"
                >
                  <span>Review in Approval Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
