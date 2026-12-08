import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const VALID_AGENT_IDS = [
  "inbox-support",
  "code-debugger",
  "social-growth",
  "outbound-sdr",
  "content-seo",
  "competitor-intel",
  "meeting-ops",
  "qa-monitor",
  "bookkeeping-burn",
  "hiring-scout",
] as const;

interface AttachedFilePayload {
  name: string;
  relativePath: string;
  content: string;
}

interface SharedMemoryInput {
  startupName: string;
  oneLiner: string;
  icp: string;
  brandVoice: string;
  featuresAndPricing: string;
}

interface AgentRunBody {
  agentId: string; // "auto" or specific AgentId
  agentName?: string;
  agentRole?: string;
  reasoningMode?: "fast" | "deep";
  systemDirective?: string;
  taskInput: string;
  attachedFiles?: AttachedFilePayload[];
  connectedIntegrations?: string[];
  sharedMemory: SharedMemoryInput;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildSystemInstruction(body: AgentRunBody): string {
  const mem = body.sharedMemory;
  const companyBlock = mem.startupName
    ? [
        `Startup Name: ${mem.startupName}`,
        `One-Liner Pitch: ${mem.oneLiner}`,
        `Target Audience / ICP: ${mem.icp}`,
        `Brand Voice & Tone: ${mem.brandVoice}`,
        `Key Product Features & Pricing: ${mem.featuresAndPricing}`,
      ].join("\n")
    : "No company context configured yet. Write clean, direct, founder-led SaaS communication.";

  const connectedBlock =
    body.connectedIntegrations && body.connectedIntegrations.length > 0
      ? `Connected 1-Click Tools: ${body.connectedIntegrations.join(", ")}`
      : "Connected 1-Click Tools: none currently linked";

  const roleHeader =
    body.agentId === "auto"
      ? `You are the Command Router & Execution Engine for leanagents.si. Route the founder's text or voice command to the best specialist among: ${VALID_AGENT_IDS.join(", ")}.`
      : `You are "${body.agentName || body.agentId}" (${body.agentRole || "Startup Specialist"}) inside leanagents.si.`;

  return [
    roleHeader,
    body.systemDirective ? `Role Directive: ${body.systemDirective}` : "",
    connectedBlock,
    "",
    "--- SHARED STARTUP MEMORY (COMPANY BRAIN) ---",
    companyBlock,
    "---------------------------------------------",
    "",
    "Capabilities & Output Rules:",
    "1. Read all attached files from the founder's PC carefully and reference exact paths, names, emails, figures, or code from those files.",
    "2. FOLDER CLEANUP / UNWANTED FILE DELETION: If the founder asks to open a folder and delete unwanted, temporary, backup, duplicate, or unused files (e.g. .tmp, .bak, .DS_Store, old drafts), list each exact file's relativePath in `fileOperations` with `action: \"delete\"` and explain clearly why it is safe to remove. Never delete core source code unless explicitly told.",
    "3. CODE DEBUGGING & PATCHING: If the founder asks to debug or fix code, identify the exact root cause, provide the clean explanation + diff in `draftOutput`, AND return `fileOperations` with `action: \"modify\"`, exact `relativePath`, and the complete fixed source code in `newContent`.",
    "4. API DISCOVERY & CODING: If the founder asks which APIs to use or asks you to build/code an integration (e.g., Resend, Stripe, Twilio, Slack, OpenAI/Gemini, etc.), populate `apiRecommendations` with concrete real-world APIs/SDKs/auth details, write complete working TypeScript/React/Express code in `draftOutput`, AND return `fileOperations` (`action: \"create\"` or `\"modify\"`) with full production-ready `newContent` ready to write into their PC folder.",
    "5. For emails, social posts, outreach, or finance digests with no disk changes, return `fileOperations: []` and `apiRecommendations: []`.",
  ]
    .filter(Boolean)
    .join("\n");
}

function buildUserContents(body: AgentRunBody): string {
  const files = body.attachedFiles ?? [];
  if (files.length === 0) {
    return body.taskInput;
  }

  const fileSections = files.map((file, idx) =>
    [
      `[PC File ${idx + 1} | relativePath: ${file.relativePath || file.name}]`,
      file.content,
      `[End of ${file.relativePath || file.name}]`,
    ].join("\n")
  );

  return [
    `Founder Prompt:\n${body.taskInput}`,
    "",
    "--- ATTACHED FILES / MOUNTED FOLDER FROM FOUNDER PC ---",
    ...fileSections,
  ].join("\n\n");
}

function cleanJsonResponse(rawText: string) {
  return rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractFriendlyError(err: unknown): { status: number; message: string } {
  const rawMsg = err instanceof Error ? err.message : "Failed to run Gemini agent.";
  let friendlyMsg = rawMsg;
  try {
    const parsedErr = JSON.parse(rawMsg);
    if (parsedErr?.error?.message) {
      friendlyMsg = parsedErr.error.message;
    }
  } catch {
    // Keep raw message
  }
  const status =
    rawMsg.includes("503") || rawMsg.includes("UNAVAILABLE") ? 503 : 500;
  return { status, message: friendlyMsg };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(getGeminiClient()) });
  });

  app.post("/api/voice/transcribe", async (req, res) => {
    const { audioBase64, mimeType } = req.body as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (!audioBase64 || typeof audioBase64 !== "string") {
      res.status(400).json({ error: "Missing recorded audio payload." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to transcribe voice commands.",
      });
      return;
    }

    const safeMime = (mimeType || "audio/webm").split(";")[0].trim();
    const audioPart = {
      inlineData: {
        mimeType: safeMime,
        data: audioBase64,
      },
    };
    const promptPart = {
      text: "Transcribe this spoken founder command accurately into plain English text. Preserve filenames, folders, API names, and instructions exactly. Output only the transcribed text.",
    };

    try {
      let response;
      let modelUsed = "gemini-3.5-transcribe";
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-transcribe",
          contents: { parts: [audioPart, promptPart] },
        });
      } catch {
        modelUsed = "gemini-4-hydrogen";
        response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: { parts: [audioPart, promptPart] },
          config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
        });
      }

      const transcript = (response.text ?? "").trim();
      if (!transcript) {
        res.status(422).json({ error: "Could not detect speech in the recording. Please try again." });
        return;
      }

      res.json({ transcript, modelUsed });
    } catch (err: unknown) {
      const { status, message } = extractFriendlyError(err);
      console.error("Voice transcribe error:", err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/agents/run", async (req, res) => {
    const body = req.body as Partial<AgentRunBody>;
    if (!body.agentId || !body.taskInput || !body.taskInput.trim()) {
      res.status(400).json({ error: "Enter or speak a command before running." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to execute live agents.",
      });
      return;
    }

    const reasoningMode = body.reasoningMode === "deep" ? "deep" : "fast";
    const fullBody: AgentRunBody = {
      agentId: body.agentId,
      agentName: body.agentName,
      agentRole: body.agentRole,
      reasoningMode,
      systemDirective: body.systemDirective,
      taskInput: body.taskInput.trim(),
      attachedFiles: Array.isArray(body.attachedFiles) ? body.attachedFiles.slice(0, 12) : [],
      connectedIntegrations: body.connectedIntegrations || [],
      sharedMemory: body.sharedMemory || {
        startupName: "",
        oneLiner: "",
        icp: "",
        brandVoice: "",
        featuresAndPricing: "",
      },
    };

    const schema = {
      type: Type.OBJECT,
      properties: {
        routedAgentId: {
          type: Type.STRING,
          description: `Best specialist agent ID from: ${VALID_AGENT_IDS.join(", ")}.`,
        },
        title: {
          type: Type.STRING,
          description: "Short headline summarizing the proposed deliverable or file/code changes (max 12 words).",
        },
        targetChannel: {
          type: Type.STRING,
          description:
            "Where this executes upon 1-click approval (e.g., PC Folder Cleanup, PC Code Patch + GitHub PR, API Implementation + New File, Gmail Reply).",
        },
        taskSummary: {
          type: Type.STRING,
          description: "One-line summary for the usage ledger (max 14 words).",
        },
        draftOutput: {
          type: Type.STRING,
          description:
            "Complete deliverable: deleted files summary, bug diagnosis + code patch, full API integration code, or ready-to-send email/post.",
        },
        rationale: {
          type: Type.STRING,
          description:
            "1-2 sentences explaining how the PC files, Shared Memory, or requested APIs shaped this action.",
        },
        estimatedMinutesSaved: {
          type: Type.INTEGER,
          description: "Realistic founder time saved in minutes (between 10 and 90).",
        },
        fileOperations: {
          type: Type.ARRAY,
          description:
            "Concrete PC file operations to execute upon 1-click approval (delete unwanted files, modify debugged code, or create new API code files).",
          items: {
            type: Type.OBJECT,
            properties: {
              action: {
                type: Type.STRING,
                description: "Must be one of: delete, modify, create",
              },
              relativePath: {
                type: Type.STRING,
                description: "Exact relativePath from attached files (or clean new file path for create).",
              },
              reason: {
                type: Type.STRING,
                description: "Why this file is being deleted, modified, or created.",
              },
              newContent: {
                type: Type.STRING,
                description: "Full replacement or new file contents when action is modify or create.",
              },
            },
            required: ["action", "relativePath", "reason"],
          },
        },
        apiRecommendations: {
          type: Type.ARRAY,
          description:
            "Recommended APIs / SDKs when the user asks about APIs or building an integration.",
          items: {
            type: Type.OBJECT,
            properties: {
              apiName: { type: Type.STRING, description: "Official API or service name" },
              purpose: { type: Type.STRING, description: "What it solves for the user" },
              endpointOrSdk: { type: Type.STRING, description: "Primary SDK package or REST endpoint" },
              authType: { type: Type.STRING, description: "Auth mechanism (e.g. Bearer Key, OAuth 2.0)" },
            },
            required: ["apiName", "purpose", "endpointOrSdk", "authType"],
          },
        },
      },
      required: [
        "routedAgentId",
        "title",
        "targetChannel",
        "taskSummary",
        "draftOutput",
        "rationale",
        "estimatedMinutesSaved",
        "fileOperations",
        "apiRecommendations",
      ],
    };

    const runWithModel = (modelName: string, includeThinking: boolean) =>
      ai.models.generateContent({
        model: modelName,
        contents: buildUserContents(fullBody),
        config: {
          systemInstruction: buildSystemInstruction(fullBody),
          ...(includeThinking
            ? {
                thinkingConfig: {
                  thinkingLevel:
                    reasoningMode === "deep"
                      ? ThinkingLevel.HIGH
                      : ThinkingLevel.LOW,
                },
              }
            : {}),
          responseMimeType: "application/json",
          responseSchema: schema,
        },
      });

    try {
      let response;
      let modelUsed: "gemini-4-hydrogen" | "gemini-3.1-flash-lite" =
        "gemini-4-hydrogen";
      let lastErr: unknown;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          response = await runWithModel("gemini-4-hydrogen", true);
          break;
        } catch (err: unknown) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isTransient =
            msg.includes("503") ||
            msg.includes("UNAVAILABLE") ||
            msg.includes("429") ||
            msg.includes("RESOURCE_EXHAUSTED");
          if (!isTransient) {
            throw err;
          }
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 700));
          }
        }
      }

      if (!response) {
        try {
          modelUsed = "gemini-3.1-flash-lite";
          response = await runWithModel("gemini-3.1-flash-lite", false);
        } catch (fallbackErr: unknown) {
          throw fallbackErr || lastErr;
        }
      }

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({ error: "Gemini returned an empty response. Please try again." });
        return;
      }

      const parsed = JSON.parse(cleanJsonResponse(rawText));
      const candidateId = String(parsed.routedAgentId || "");
      const routedAgentId =
        fullBody.agentId !== "auto"
          ? fullBody.agentId
          : VALID_AGENT_IDS.includes(candidateId as (typeof VALID_AGENT_IDS)[number])
            ? candidateId
            : "code-debugger";

      const rawOps = Array.isArray(parsed.fileOperations) ? parsed.fileOperations : [];
      const fileOperations = rawOps
        .filter(
          (op: Record<string, unknown>) =>
            op &&
            typeof op.relativePath === "string" &&
            (op.action === "delete" || op.action === "modify" || op.action === "create")
        )
        .map((op: Record<string, unknown>) => ({
          action: op.action as "delete" | "modify" | "create",
          relativePath: String(op.relativePath),
          reason: String(op.reason || "Requested by prompt"),
          ...(typeof op.newContent === "string" ? { newContent: op.newContent } : {}),
        }));

      const rawApis = Array.isArray(parsed.apiRecommendations) ? parsed.apiRecommendations : [];
      const apiRecommendations = rawApis
        .filter((a: Record<string, unknown>) => a && typeof a.apiName === "string")
        .map((a: Record<string, unknown>) => ({
          apiName: String(a.apiName),
          purpose: String(a.purpose || ""),
          endpointOrSdk: String(a.endpointOrSdk || ""),
          authType: String(a.authType || "API Key"),
        }));

      res.json({
        modelUsed,
        routedAgentId,
        result: {
          title: String(parsed.title || `${fullBody.agentName || "Agent"} Output`),
          targetChannel: String(parsed.targetChannel || "Approval Queue"),
          taskSummary: String(parsed.taskSummary || "Executed prompt via Gemini"),
          draftOutput: String(parsed.draftOutput || rawText),
          rationale: String(parsed.rationale || "Aligned with Shared Startup Memory."),
          estimatedMinutesSaved: Math.max(
            5,
            Math.min(120, Number(parsed.estimatedMinutesSaved) || 20)
          ),
          fileOperations,
          apiRecommendations,
        },
      });
    } catch (err: unknown) {
      const { status, message } = extractFriendlyError(err);
      console.error("Gemini agent run error:", err);
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`leanagents.si server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
