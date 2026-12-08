import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  AudioLines,
  CheckCircle2,
  Code2,
  FileText,
  FolderPlus,
  Loader2,
  Mic,
  Paperclip,
  Square,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import type {
  AgentDefinition,
  AgentId,
  AgentModel,
  ApiRecommendation,
  ApprovalItem,
  IntegrationItem,
  LocalWorkspaceFile,
  PcFileOperation,
  SharedMemory,
} from "../types/leanagents";
import { findReferencedFiles } from "../utils/engine";
import {
  mountDirectoryWithPicker,
  readFileListToWorkspace,
  supportsDirectoryPicker,
} from "../utils/localFiles";

interface CommandBarProps {
  agents: AgentDefinition[];
  localFiles: LocalWorkspaceFile[];
  sharedMemory: SharedMemory;
  integrations: IntegrationItem[];
  attachedFileIds: string[];
  promptDraft: string;
  onPromptDraftChange: (next: string) => void;
  onToggleAttachFile: (fileId: string) => void;
  onAddLocalFiles: (files: LocalWorkspaceFile[]) => string[];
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
  canRunAction: () => { allowed: boolean; reason?: string };
  onBlockedAction: (reason?: string) => void;
  onNotify: (tone: "success" | "info" | "error", text: string) => void;
}

const EXAMPLE_COMMANDS = [
  {
    label: "Clean PC folder",
    prompt:
      "Open my Projects/pulseledger folder and delete the unwanted temporary or backup files.",
  },
  {
    label: "Debug my code",
    prompt:
      "Debug stripe.ts using stripe-webhook-error.log in my PC folder and write the fixed code.",
  },
  {
    label: "Ask APIs & code",
    prompt:
      "Which transactional email API should I use for SaaS alerts and write the complete TypeScript code file in Projects/pulseledger/src/lib/emailClient.ts?",
  },
  {
    label: "Email from PC file",
    prompt:
      "Take my client-handover.txt file and email Maya saying thank you for the onboarding feedback.",
  },
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read recorded audio."));
    reader.readAsDataURL(blob);
  });
}

export function CommandBar({
  agents,
  localFiles,
  sharedMemory,
  integrations,
  attachedFileIds,
  promptDraft,
  onPromptDraftChange,
  onToggleAttachFile,
  onAddLocalFiles,
  onExecuteSuccess,
  onGoToQueue,
  canRunAction,
  onBlockedAction,
  onNotify,
}: CommandBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const voiceFileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const speechRecRef = useRef<SpeechRecognitionLike | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [selectedRole, setSelectedRole] = useState<"auto" | AgentId>("auto");
  const [isRunning, setIsRunning] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ApprovalItem | null>(null);

  const referencedFiles = findReferencedFiles(
    promptDraft,
    attachedFileIds,
    localFiles
  );

  useEffect(() => {
    if (!isRecording) {
      setRecordingSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      speechRecRef.current?.stop();
    };
  }, []);

  async function transcribeAudioBlob(blob: Blob, mimeType: string) {
    setIsTranscribing(true);
    setErrorMsg(null);
    try {
      const audioBase64 = await blobToBase64(blob);
      const response = await fetch("/api/voice/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioBase64, mimeType }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "Could not transcribe voice audio.");
        return;
      }
      if (data.transcript) {
        onPromptDraftChange(
          promptDraft.trim()
            ? `${promptDraft.trim()} ${data.transcript}`
            : data.transcript
        );
        onNotify("success", "Voice captured and transcribed into command.");
      }
    } catch {
      setErrorMsg("Network error while transcribing voice command.");
    } finally {
      setIsTranscribing(false);
    }
  }

  async function startVoiceCapture() {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        "Microphone capture is unavailable in this browser context. You can upload a voice clip or type your command."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        if (blob.size > 0) {
          void transcribeAudioBlob(blob, mimeType);
        }
      };

      const SpeechCtor =
        (
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionLike;
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
          }
        ).webkitSpeechRecognition;

      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = "en-US";
          rec.onresult = (event) => {
            const texts: string[] = [];
            for (let i = 0; i < event.results.length; i++) {
              texts.push(event.results[i][0].transcript);
            }
            const combined = texts.join(" ").trim();
            if (combined) {
              onPromptDraftChange(combined);
            }
          };
          rec.onerror = () => {};
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // Ignore if blocked in sandbox
        }
      }

      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg(
        "Microphone permission was denied or no mic was detected. Allow mic access or upload a voice note."
      );
    }
  }

  function stopVoiceCapture() {
    setIsRecording(false);
    try {
      speechRecRef.current?.stop();
    } catch {
      // Ignore
    }
    speechRecRef.current = null;
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  }

  async function handlePickedVoiceFile(list: FileList | null) {
    if (!list || list.length === 0) return;
    const audioFile = list[0];
    await transcribeAudioBlob(audioFile, audioFile.type || "audio/webm");
  }

  async function handlePickedFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const loaded = await readFileListToWorkspace(list);
    if (loaded.length > 0) {
      const addedIds = onAddLocalFiles(loaded);
      onNotify(
        "success",
        `Attached ${loaded.map((f) => f.name).join(", ")} from your PC.`
      );
      if (addedIds.length > 0 && !promptDraft.trim()) {
        onPromptDraftChange(
          `Inspect ${loaded[0].name} and execute what's needed`
        );
      }
    }
  }

  async function handleMountFolder() {
    if (supportsDirectoryPicker()) {
      try {
        const loaded = await mountDirectoryWithPicker();
        if (loaded.length > 0) {
          onAddLocalFiles(loaded);
          onNotify(
            "success",
            `Mounted ${loaded.length} PC files with Read/Write folder access.`
          );
        }
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    folderInputRef.current?.click();
  }

  async function handleExecute(e: React.FormEvent) {
    e.preventDefault();
    const check = canRunAction();
    if (!check.allowed) {
      onBlockedAction(check.reason);
      return;
    }
    if (!promptDraft.trim()) {
      setErrorMsg(
        "Type or speak a command — e.g. clean unwanted files in a PC folder, debug code, or ask APIs."
      );
      return;
    }

    setErrorMsg(null);
    setIsRunning(true);

    const chosenAgent =
      selectedRole === "auto"
        ? null
        : agents.find((a) => a.id === selectedRole) ?? null;

    const filesPayload = referencedFiles.map((f) => ({
      name: f.name,
      relativePath: f.relativePath,
      content: f.content,
    }));

    try {
      const response = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: selectedRole,
          agentName: chosenAgent?.name,
          agentRole: chosenAgent?.shortRole,
          reasoningMode: chosenAgent?.reasoningMode ?? "deep",
          systemDirective: chosenAgent?.systemDirective,
          taskInput: promptDraft.trim(),
          attachedFiles: filesPayload,
          connectedIntegrations: integrations
            .filter((i) => i.connected)
            .map((i) => i.id),
          sharedMemory,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "Failed to run command.");
        return;
      }

      const routedAgent =
        agents.find((a) => a.id === data.routedAgentId) ??
        chosenAgent ??
        agents[0];

      const queued = onExecuteSuccess({
        agent: routedAgent,
        modelUsed: data.modelUsed || routedAgent.model,
        title: data.result.title,
        targetChannel: data.result.targetChannel,
        taskSummary: data.result.taskSummary,
        draftOutput: data.result.draftOutput,
        rationale: data.result.rationale,
        estimatedMinutesSaved: data.result.estimatedMinutesSaved,
        attachedFileNames: referencedFiles.map((f) => f.name),
        fileOperations: data.result.fileOperations,
        apiRecommendations: data.result.apiRecommendations,
      });

      if (queued) {
        setLastResult(queued);
      }
    } catch {
      setErrorMsg("Network error while contacting leanagents.si.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <section
      aria-labelledby="command-bar-heading"
      className="rounded-2xl bg-[#FFFFFF] border border-[#E2E6EA] p-5 sm:p-6 space-y-4 shadow-[0_8px_30px_-18px_rgba(20,24,28,0.12)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2
            id="command-bar-heading"
            className="font-display text-lg sm:text-xl font-extrabold text-[#14181C] flex items-center gap-2"
          >
            <Terminal className="w-5 h-5 text-[#E84525]" aria-hidden="true" />
            <span>Voice & Text Command Center</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#4B555E] mt-0.5">
            Speak or type any command: clean unwanted PC files, debug code, or ask for APIs and write working code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {EXAMPLE_COMMANDS.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                onPromptDraftChange(ex.prompt);
                setErrorMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#F7F8FA] border border-[#E2E6EA] text-[#4B555E] hover:border-[#E84525] hover:text-[#14181C] transition-colors whitespace-nowrap"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleExecute} className="space-y-3">
        <div className="rounded-xl bg-[#F7F8FA] border border-[#CBD2D9] focus-within:border-[#E84525] focus-within:bg-[#FFFFFF] transition-colors p-3 space-y-3">
          <div className="flex items-start gap-2">
            <label htmlFor="founder-command-input" className="sr-only">
              Voice or text command for your PC files and code
            </label>
            <textarea
              id="founder-command-input"
              rows={2}
              value={promptDraft}
              onChange={(e) => onPromptDraftChange(e.target.value)}
              placeholder='Type or tap Mic: "Open my folder and delete unwanted files", "Debug stripe.ts", or "Which API for SMS & write the code"'
              className="flex-1 bg-transparent text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none resize-none leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E6EA]">
            <div className="flex flex-wrap items-center gap-1.5">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={() => void startVoiceCapture()}
                  disabled={isTranscribing}
                  aria-label="Capture voice command"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-[#14181C] text-[#FFFFFF] hover:bg-[#2A3138] disabled:opacity-60 whitespace-nowrap"
                >
                  {isTranscribing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Transcribing...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#E84525]" aria-hidden="true" />
                      <span>Voice Prompt</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopVoiceCapture}
                  aria-label="Stop recording voice command"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719] whitespace-nowrap"
                >
                  <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span className="tabular-nums">Stop ({recordingSeconds}s)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => voiceFileInputRef.current?.click()}
                disabled={isTranscribing}
                aria-label="Upload audio clip to transcribe"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#FFFFFF] border border-[#CBD2D9] text-[#4B555E] hover:border-[#14181C] hover:text-[#14181C] whitespace-nowrap"
              >
                <AudioLines className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Voice Clip</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#FFFFFF] border border-[#CBD2D9] text-[#14181C] hover:border-[#E84525] whitespace-nowrap"
              >
                <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pick File</span>
              </button>

              <button
                type="button"
                onClick={handleMountFolder}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#FFFFFF] border border-[#CBD2D9] text-[#4B555E] hover:border-[#E84525] hover:text-[#14181C] whitespace-nowrap"
              >
                <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open PC Folder</span>
              </button>

              {[...localFiles]
                .sort((a, b) => {
                  const aAtt = referencedFiles.some((r) => r.id === a.id) ? 0 : 1;
                  const bAtt = referencedFiles.some((r) => r.id === b.id) ? 0 : 1;
                  if (aAtt !== bAtt) return aAtt - bAtt;
                  return a.source === "pc-local" && b.source !== "pc-local" ? -1 : 0;
                })
                .slice(0, 4)
                .map((file) => {
                  const isAttached = referencedFiles.some((r) => r.id === file.id);
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => onToggleAttachFile(file.id)}
                      aria-pressed={isAttached}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors whitespace-nowrap max-w-full ${
                        isAttached
                          ? "bg-[#E84525] text-[#FFFFFF] font-semibold"
                          : "bg-[#FFFFFF] border border-[#E2E6EA] text-[#4B555E] hover:text-[#14181C] hover:border-[#4B555E]"
                      }`}
                    >
                      <FileText className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{file.name}</span>
                      {isAttached && <X className="w-3 h-3 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}

              <input
                ref={voiceFileInputRef}
                type="file"
                accept="audio/*"
                data-testid="voice-file-input"
                className="hidden"
                onChange={(e) => {
                  void handlePickedVoiceFile(e.target.files);
                  e.target.value = "";
                }}
              />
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
              <input
                ref={folderInputRef}
                type="file"
                multiple
                webkitdirectory=""
                className="hidden"
                onChange={(e) => {
                  void handlePickedFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
              <label htmlFor="command-role-select" className="sr-only">
                Route to role
              </label>
              <select
                id="command-role-select"
                value={selectedRole}
                onChange={(e) =>
                  setSelectedRole(e.target.value as "auto" | AgentId)
                }
                className="w-full sm:w-auto rounded-lg bg-[#FFFFFF] border border-[#CBD2D9] px-3 py-2 text-xs font-semibold text-[#14181C] focus:outline-none focus:border-[#E84525]"
              >
                <option value="auto">Auto-Route (Best of 10)</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isRunning}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Running...</span>
                  </>
                ) : (
                  <span>Run Command (1 Action)</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg bg-[#FFF1EE] border border-[#E84525]/40 px-3.5 py-2.5 text-xs text-[#B92B11]"
          >
            <AlertCircle className="w-4 h-4 text-[#E84525] shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </form>

      {lastResult && (
        <div
          data-testid="command-bar-result"
          className="rounded-xl bg-[#F7F8FA] border border-[#E2E6EA] p-4 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#14181C]">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
              <span>
                Queued by {lastResult.agentName} · {lastResult.title}
              </span>
            </div>
            <button
              type="button"
              onClick={onGoToQueue}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E84525] hover:text-[#CF3719] underline underline-offset-4 whitespace-nowrap self-start sm:self-auto"
            >
              <span>1-Click Approve & Execute in Queue</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {lastResult.fileOperations && lastResult.fileOperations.length > 0 && (
            <div className="rounded-lg bg-[#FFFFFF] border border-[#E2E6EA] p-3 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B555E]">
                PC File Actions Pending Approval ({lastResult.fileOperations.length})
              </p>
              <ul className="space-y-1">
                {lastResult.fileOperations.map((op, i) => (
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

          {lastResult.apiRecommendations && lastResult.apiRecommendations.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {lastResult.apiRecommendations.map((api) => (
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

          <pre className="whitespace-pre-wrap font-mono text-xs text-[#F8FAFC] bg-[#14181C] border border-[#2A3138] rounded-lg p-3 max-h-44 overflow-y-auto leading-relaxed">
            {lastResult.draftOutput}
          </pre>
        </div>
      )}
    </section>
  );
}
