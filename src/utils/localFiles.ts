import type { LocalWorkspaceFile, PcFileOperation } from "../types/leanagents";
import { formatTimestampNow } from "./engine";

const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "markdown",
  "csv",
  "tsv",
  "json",
  "jsonl",
  "ts",
  "tsx",
  "js",
  "jsx",
  "mjs",
  "cjs",
  "py",
  "rb",
  "go",
  "rs",
  "java",
  "sql",
  "log",
  "html",
  "htm",
  "css",
  "scss",
  "xml",
  "yaml",
  "yml",
  "toml",
  "ini",
  "sh",
  "env",
  "eml",
  "tmp",
  "bak",
]);

const MAX_TEXT_CHARS = 32000;
const MAX_FILES_PER_MOUNT = 40;

interface WritableHandleLike {
  write: (data: string) => Promise<void>;
  close: () => Promise<void>;
}

interface FileHandleLike {
  kind: "file";
  name: string;
  getFile: () => Promise<File>;
  createWritable?: () => Promise<WritableHandleLike>;
}

interface DirectoryHandleLike {
  kind?: "directory";
  name: string;
  values: () => AsyncIterable<FileHandleLike | DirectoryHandleLike>;
  getDirectoryHandle?: (
    name: string,
    opts?: { create?: boolean }
  ) => Promise<DirectoryHandleLike>;
  getFileHandle?: (
    name: string,
    opts?: { create?: boolean }
  ) => Promise<FileHandleLike>;
  removeEntry?: (name: string) => Promise<void>;
}

// In-memory live File System Access handles for real PC folder read/write/delete
let mountedRootHandle: DirectoryHandleLike | null = null;
const fileHandleMap = new Map<
  string,
  { parent: DirectoryHandleLike; fileName: string; fileHandle: FileHandleLike }
>();

export function hasMountedDiskHandle(): boolean {
  return mountedRootHandle !== null;
}

function isReadableTextFile(fileName: string, mimeType: string): boolean {
  if (mimeType.startsWith("text/")) return true;
  if (
    mimeType === "application/json" ||
    mimeType === "application/xml" ||
    mimeType === "application/javascript"
  ) {
    return true;
  }
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return TEXT_EXTENSIONS.has(ext);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function readFileToWorkspaceEntry(
  file: File,
  relativePath?: string,
  hasDiskHandle = false
): Promise<LocalWorkspaceFile> {
  const path = relativePath || file.webkitRelativePath || file.name;
  let content = "";

  if (isReadableTextFile(file.name, file.type)) {
    const raw = await file.text();
    content =
      raw.length > MAX_TEXT_CHARS
        ? `${raw.slice(0, MAX_TEXT_CHARS)}\n\n[Truncated after ${MAX_TEXT_CHARS.toLocaleString()} characters]`
        : raw;
  } else {
    content = `[Binary / Document File from PC]\nFilename: ${file.name}\nPath: ${path}\nMIME Type: ${
      file.type || "application/octet-stream"
    }\nSize: ${formatBytes(file.size)}\nNote: Reference this file in prompts or clean it up if unwanted.`;
  }

  return {
    id: `pc-${path}-${file.size}-${file.lastModified}`.replace(/[^a-zA-Z0-9_-]/g, "_"),
    name: file.name,
    relativePath: path,
    sizeBytes: file.size,
    mimeType: file.type || "text/plain",
    content,
    source: "pc-local",
    addedAt: formatTimestampNow(),
    hasDiskHandle,
  };
}

export async function readFileListToWorkspace(
  files: FileList | File[]
): Promise<LocalWorkspaceFile[]> {
  const arr = Array.from(files).slice(0, MAX_FILES_PER_MOUNT);
  const results: LocalWorkspaceFile[] = [];
  for (const file of arr) {
    if (file.name === ".DS_Store") {
      // Allow .DS_Store to be visible so unwanted-file cleanup can flag it if mounted
    } else if (file.name.startsWith(".git")) {
      continue;
    }
    results.push(await readFileToWorkspaceEntry(file));
  }
  return results;
}

export function supportsDirectoryPicker(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function mountDirectoryWithPicker(): Promise<LocalWorkspaceFile[]> {
  const picker = (
    window as unknown as {
      showDirectoryPicker?: (opts?: { mode?: "read" | "readwrite" }) => Promise<DirectoryHandleLike>;
    }
  ).showDirectoryPicker;

  if (!picker) {
    throw new Error("Directory picker is not supported in this browser.");
  }

  let dirHandle: DirectoryHandleLike;
  try {
    dirHandle = await picker({ mode: "readwrite" });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") throw err;
    dirHandle = await picker({ mode: "read" });
  }

  mountedRootHandle = dirHandle;
  fileHandleMap.clear();

  const collected: LocalWorkspaceFile[] = [];

  async function walk(handle: DirectoryHandleLike, prefix: string) {
    for await (const entry of handle.values()) {
      if (collected.length >= MAX_FILES_PER_MOUNT) break;
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const nextPath = `${prefix}/${entry.name}`;
      if (entry.kind === "file") {
        const fh = entry as FileHandleLike;
        const file = await fh.getFile();
        fileHandleMap.set(nextPath, {
          parent: handle,
          fileName: entry.name,
          fileHandle: fh,
        });
        collected.push(await readFileToWorkspaceEntry(file, nextPath, true));
      } else if (entry.kind === "directory") {
        await walk(entry as DirectoryHandleLike, nextPath);
      }
    }
  }

  await walk(dirHandle, dirHandle.name);
  return collected;
}

async function resolveDirectoryForRelativePath(
  root: DirectoryHandleLike,
  relativePath: string,
  createMissing: boolean
): Promise<{ parent: DirectoryHandleLike; fileName: string } | null> {
  const parts = relativePath.split("/").filter(Boolean);
  if (parts.length === 0) return null;

  // Strip mounted root folder prefix if present
  const cleanParts = parts[0] === root.name && parts.length > 1 ? parts.slice(1) : parts;
  const fileName = cleanParts[cleanParts.length - 1];
  let current = root;

  for (let i = 0; i < cleanParts.length - 1; i++) {
    if (!current.getDirectoryHandle) return null;
    current = await current.getDirectoryHandle(cleanParts[i], { create: createMissing });
  }

  return { parent: current, fileName };
}

export async function applyFileOperationsToDisk(
  operations: PcFileOperation[]
): Promise<{ appliedToDisk: number; errors: string[] }> {
  if (operations.length === 0) {
    return { appliedToDisk: 0, errors: [] };
  }

  let appliedToDisk = 0;
  const errors: string[] = [];

  for (const op of operations) {
    try {
      if (op.action === "delete") {
        const direct = fileHandleMap.get(op.relativePath);
        if (direct?.parent.removeEntry) {
          await direct.parent.removeEntry(direct.fileName);
          fileHandleMap.delete(op.relativePath);
          appliedToDisk += 1;
          continue;
        }
        if (mountedRootHandle) {
          const resolved = await resolveDirectoryForRelativePath(
            mountedRootHandle,
            op.relativePath,
            false
          );
          if (resolved?.parent.removeEntry) {
            await resolved.parent.removeEntry(resolved.fileName);
            appliedToDisk += 1;
          }
        }
      } else if (op.action === "modify" && typeof op.newContent === "string") {
        const direct = fileHandleMap.get(op.relativePath);
        if (direct?.fileHandle.createWritable) {
          const writable = await direct.fileHandle.createWritable();
          await writable.write(op.newContent);
          await writable.close();
          appliedToDisk += 1;
          continue;
        }
        if (mountedRootHandle) {
          const resolved = await resolveDirectoryForRelativePath(
            mountedRootHandle,
            op.relativePath,
            true
          );
          if (resolved?.parent.getFileHandle) {
            const fh = await resolved.parent.getFileHandle(resolved.fileName, { create: true });
            if (fh.createWritable) {
              const writable = await fh.createWritable();
              await writable.write(op.newContent);
              await writable.close();
              fileHandleMap.set(op.relativePath, {
                parent: resolved.parent,
                fileName: resolved.fileName,
                fileHandle: fh,
              });
              appliedToDisk += 1;
            }
          }
        }
      } else if (op.action === "create" && typeof op.newContent === "string") {
        if (mountedRootHandle) {
          const resolved = await resolveDirectoryForRelativePath(
            mountedRootHandle,
            op.relativePath,
            true
          );
          if (resolved?.parent.getFileHandle) {
            const fh = await resolved.parent.getFileHandle(resolved.fileName, { create: true });
            if (fh.createWritable) {
              const writable = await fh.createWritable();
              await writable.write(op.newContent);
              await writable.close();
              fileHandleMap.set(op.relativePath, {
                parent: resolved.parent,
                fileName: resolved.fileName,
                fileHandle: fh,
              });
              appliedToDisk += 1;
            }
          }
        }
      }
    } catch (err) {
      errors.push(
        `${op.relativePath}: ${err instanceof Error ? err.message : "Disk write denied"}`
      );
    }
  }

  return { appliedToDisk, errors };
}
