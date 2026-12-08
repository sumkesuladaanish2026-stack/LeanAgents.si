import { useEffect, useState } from "react";
import { Check, Code2, FilePlus2, Pencil, Save, Trash2, X } from "lucide-react";
import type { ApprovalItem, ApprovalStatus } from "../types/leanagents";

interface ApprovalQueueProps {
  items: ApprovalItem[];
  initialTab?: ApprovalStatus;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEditOutput: (id: string, nextOutput: string) => void;
  onJumpToDashboard: () => void;
}

export function ApprovalQueue({
  items,
  initialTab = "pending",
  onApprove,
  onReject,
  onEditOutput,
  onJumpToDashboard,
}: ApprovalQueueProps) {
  const [tab, setTab] = useState<ApprovalStatus>(initialTab);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftBuffer, setDraftBuffer] = useState("");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const pendingCount = items.filter((i) => i.status === "pending").length;
  const approvedCount = items.filter((i) => i.status === "approved").length;
  const rejectedCount = items.filter((i) => i.status === "rejected").length;

  const visibleItems = items.filter((item) => item.status === tab);

  function startEdit(item: ApprovalItem) {
    setEditingId(item.id);
    setDraftBuffer(item.draftOutput);
  }

  function saveEdit(id: string) {
    if (draftBuffer.trim()) {
      onEditOutput(id, draftBuffer);
    }
    setEditingId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#14181C]">
            1-Click Approval Queue
          </h2>
          <p className="text-sm text-[#4B555E] mt-0.5">
            Nothing deletes, writes code, or sends automatically. Inspect and approve every change in 1 click.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Approval queue status filter"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] border border-[#E2E6EA] self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "pending"}
            onClick={() => setTab("pending")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
              tab === "pending"
                ? "bg-[#E84525] text-[#FFFFFF]"
                : "text-[#4B555E] hover:text-[#14181C]"
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "approved"}
            onClick={() => setTab("approved")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
              tab === "approved"
                ? "bg-[#14181C] text-[#FFFFFF]"
                : "text-[#4B555E] hover:text-[#14181C]"
            }`}
          >
            Approved ({approvedCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "rejected"}
            onClick={() => setTab("rejected")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
              tab === "rejected"
                ? "bg-[#14181C] text-[#FFFFFF]"
                : "text-[#4B555E] hover:text-[#14181C]"
            }`}
          >
            Rejected ({rejectedCount})
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] p-10 text-center space-y-3">
          <p className="font-display text-base font-bold text-[#14181C]">
            No {tab} items in your queue
          </p>
          <p className="text-sm text-[#4B555E] max-w-md mx-auto">
            {tab === "pending"
              ? "All agent drafts have been reviewed. Speak or type a command from the Command Center to queue new tasks."
              : `Tasks you mark as ${tab} will appear here for auditability.`}
          </p>
          {tab === "pending" && (
            <button
              type="button"
              onClick={onJumpToDashboard}
              className="mt-2 px-4 py-2 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] transition-colors whitespace-nowrap"
            >
              Go to Command Center
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <article
                key={item.id}
                data-testid={`approval-item-${item.id}`}
                className="rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="font-bold text-[#E84525]">
                        {item.agentName}
                      </span>
                      <span className="text-[#CBD2D9]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#4B555E]">{item.targetChannel}</span>
                      <span className="text-[#CBD2D9]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-[#64707A] tabular-nums">
                        {item.createdAt}
                      </span>
                      {item.attachedFileNames && item.attachedFileNames.length > 0 && (
                        <>
                          <span className="text-[#CBD2D9]" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-[#14181C]">
                            Files: {item.attachedFileNames.join(", ")}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-extrabold text-[#14181C]">
                      {item.title}
                    </h3>
                  </div>

                  <span className="text-xs font-mono text-[#4B555E] tabular-nums shrink-0">
                    ~{item.estimatedMinutesSaved} min saved
                  </span>
                </div>

                {item.fileOperations && item.fileOperations.length > 0 && (
                  <div
                    data-testid={`file-ops-${item.id}`}
                    className="rounded-xl bg-[#F7F8FA] border border-[#E2E6EA] p-3.5 space-y-2"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B555E]">
                      PC File Operations ({item.fileOperations.length})
                    </p>
                    <ul className="space-y-2">
                      {item.fileOperations.map((op, idx) => (
                        <li
                          key={`${op.relativePath}-${idx}`}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs font-mono border-b border-[#E2E6EA] last:border-b-0 pb-1.5 last:pb-0"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {op.action === "delete" ? (
                              <Trash2
                                className="w-3.5 h-3.5 text-[#E84525] shrink-0"
                                aria-hidden="true"
                              />
                            ) : op.action === "create" ? (
                              <FilePlus2
                                className="w-3.5 h-3.5 text-[#10B981] shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Code2
                                className="w-3.5 h-3.5 text-[#14181C] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`font-bold uppercase shrink-0 ${
                                op.action === "delete"
                                  ? "text-[#E84525]"
                                  : op.action === "create"
                                    ? "text-[#059669]"
                                    : "text-[#14181C]"
                              }`}
                            >
                              {op.action}
                            </span>
                            <span className="text-[#14181C] truncate">
                              {op.relativePath}
                            </span>
                          </div>
                          <span className="font-sans text-[#4B555E] text-xs sm:text-right">
                            {op.reason}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.apiRecommendations && item.apiRecommendations.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {item.apiRecommendations.map((api) => (
                      <div
                        key={api.apiName}
                        className="rounded-lg bg-[#F7F8FA] border border-[#E2E6EA] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#14181C]">{api.apiName}</span>
                          <span className="font-mono text-[11px] text-[#4B555E]">
                            {api.authType}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-[#E84525]">
                          {api.endpointOrSdk}
                        </p>
                        <p className="text-[#4B555E]">{api.purpose}</p>
                      </div>
                    ))}
                  </div>
                )}

                {isEditing ? (
                  <div className="space-y-2.5">
                    <label
                      htmlFor={`edit-textarea-${item.id}`}
                      className="block text-xs font-bold text-[#14181C]"
                    >
                      Editing Draft Output
                    </label>
                    <textarea
                      id={`edit-textarea-${item.id}`}
                      rows={8}
                      value={draftBuffer}
                      onChange={(e) => setDraftBuffer(e.target.value)}
                      className="w-full rounded-xl bg-[#14181C] border border-[#E84525] px-4 py-3 text-xs font-mono text-[#F8FAFC] leading-relaxed focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4B555E] border border-[#CBD2D9] hover:text-[#14181C] whitespace-nowrap"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] whitespace-nowrap"
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap rounded-xl bg-[#14181C] border border-[#2A3138] p-4 text-xs font-mono text-[#F8FAFC] leading-relaxed overflow-x-auto max-h-80">
                    {item.draftOutput}
                  </pre>
                )}

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-3 border-t border-[#ECEFF2]">
                  <p className="text-xs text-[#4B555E] leading-relaxed">
                    <span className="font-bold text-[#14181C]">Agent note: </span>
                    {item.rationale}
                  </p>

                  {item.status === "pending" && !isEditing && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onApprove(item.id)}
                        aria-label={`Approve and execute ${item.title}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#10B981] hover:bg-[#059669] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#14181C]"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Approve & Execute</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit output for ${item.title}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#14181C] bg-[#F7F8FA] border border-[#CBD2D9] hover:border-[#14181C] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525]"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit Output</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onReject(item.id)}
                        aria-label={`Reject ${item.title}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#EF4444] hover:bg-[#DC2626] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#14181C]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  {item.status !== "pending" && (
                    <span
                      className={`text-xs font-bold whitespace-nowrap ${
                        item.status === "approved"
                          ? "text-[#059669]"
                          : "text-[#DC2626]"
                      }`}
                    >
                      {item.status === "approved"
                        ? item.fileOperations && item.fileOperations.length > 0
                          ? `Executed ${item.fileOperations.length} PC file ${
                              item.fileOperations.length === 1 ? "action" : "actions"
                            }`
                          : "Executed via connected channel"
                        : "Discarded by founder"}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
