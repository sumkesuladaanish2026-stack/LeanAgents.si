import { useRef, useState } from "react";
import {
  FileText,
  FolderPlus,
  HardDrive,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import type { LocalWorkspaceFile } from "../types/leanagents";
import {
  formatBytes,
  mountDirectoryWithPicker,
  readFileListToWorkspace,
  supportsDirectoryPicker,
} from "../utils/localFiles";

interface PcWorkspaceViewProps {
  files: LocalWorkspaceFile[];
  onAddFiles: (incoming: LocalWorkspaceFile[]) => void;
  onRemoveFile: (fileId: string) => void;
  onUseFileInCommand: (file: LocalWorkspaceFile) => void;
  onNotify: (tone: "success" | "info" | "error", text: string) => void;
}

export function PcWorkspaceView({
  files,
  onAddFiles,
  onRemoveFile,
  onUseFileInCommand,
  onNotify,
}: PcWorkspaceViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>(files[0]?.id ?? "");
  const [isDragging, setIsDragging] = useState(false);

  const selectedFile = files.find((f) => f.id === selectedId) ?? files[0] ?? null;

  async function handlePickedFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const loaded = await readFileListToWorkspace(fileList);
    if (loaded.length > 0) {
      onAddFiles(loaded);
      setSelectedId(loaded[0].id);
      onNotify(
        "success",
        `Mounted ${loaded.length} ${loaded.length === 1 ? "file" : "files"} from your PC.`
      );
    }
  }

  async function handleMountFolder() {
    if (supportsDirectoryPicker()) {
      try {
        const loaded = await mountDirectoryWithPicker();
        if (loaded.length > 0) {
          onAddFiles(loaded);
          setSelectedId(loaded[0].id);
          onNotify(
            "success",
            `Mounted ${loaded.length} files from your local PC folder.`
          );
        } else {
          onNotify("info", "No readable files found in the selected folder.");
        }
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }
    folderInputRef.current?.click();
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handlePickedFiles(e.dataTransfer.files);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm text-[#4B555E]">
            Mount files or folders directly from your PC so any voice or text prompt can inspect, delete unwanted files, or write patched code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719] transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pick Files from PC</span>
          </button>

          <button
            type="button"
            onClick={handleMountFolder}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#FFFFFF] text-[#14181C] border border-[#CBD2D9] hover:border-[#E84525] transition-colors whitespace-nowrap"
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mount PC Folder</span>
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
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => void handleDrop(e)}
        className={`rounded-xl border border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "bg-[#FFF1EE] border-[#E84525]"
            : "bg-[#FFFFFF] border-[#CBD2D9]"
        }`}
      >
        <HardDrive className="w-6 h-6 text-[#E84525] mx-auto mb-2" aria-hidden="true" />
        <p className="text-sm font-bold text-[#14181C]">
          Drop any file from your computer here
        </p>
        <p className="text-xs text-[#4B555E] mt-1">
          Supports notes (.txt, .md), spreadsheets (.csv), logs (.log), code (.ts, .json), and temp files. Files sync cleanly with Read/Write approval control.
        </p>
      </div>

      {files.length === 0 ? (
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] p-10 text-center space-y-3">
          <p className="font-display text-base font-bold text-[#14181C]">
            No PC files mounted yet
          </p>
          <p className="text-xs text-[#4B555E] max-w-md mx-auto">
            Pick any file or folder from your computer to prompt tasks like cleaning unwanted files, debugging code, or emailing notes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
          <div className="lg:col-span-2 space-y-2">
            {files.map((file) => {
              const isSelected = selectedFile?.id === file.id;
              return (
                <div
                  key={file.id}
                  data-testid={`pc-file-item-${file.id}`}
                  className={`rounded-xl border p-3.5 transition-colors flex items-start justify-between gap-3 ${
                    isSelected
                      ? "bg-[#FFFFFF] border-[#E84525] shadow-xs"
                      : "bg-[#FFFFFF] border-[#E2E6EA] hover:border-[#4B555E]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(file.id)}
                    className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                  >
                    <FileText
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected ? "text-[#E84525]" : "text-[#4B555E]"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#14181C] truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-[#4B555E] font-mono truncate mt-0.5">
                        {file.relativePath} · {formatBytes(file.sizeBytes)}
                      </p>
                      <p className="text-[11px] text-[#64707A] mt-0.5">
                        {file.hasDiskHandle
                          ? "Mounted PC Folder (Read/Write)"
                          : file.source === "pc-local"
                            ? "Mounted from PC"
                            : "Sample PC File"}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveFile(file.id)}
                    aria-label={`Remove ${file.name} from workspace`}
                    className="p-1.5 rounded-md text-[#64707A] hover:text-[#E84525] hover:bg-[#FFF1EE] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-3 rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] p-5 space-y-4">
            {selectedFile && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E6EA] pb-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#14181C] truncate">
                      {selectedFile.name}
                    </h3>
                    <p className="text-xs font-mono text-[#4B555E] truncate mt-0.5">
                      {selectedFile.relativePath} · {formatBytes(selectedFile.sizeBytes)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUseFileInCommand(selectedFile)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prompt with this File</span>
                  </button>
                </div>

                <pre className="whitespace-pre-wrap rounded-lg bg-[#14181C] border border-[#2A3138] p-4 text-xs font-mono text-[#F8FAFC] leading-relaxed max-h-96 overflow-y-auto">
                  {selectedFile.content}
                </pre>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
