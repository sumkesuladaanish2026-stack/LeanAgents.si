import test from "node:test";
import assert from "node:assert/strict";
import { createInitialAppState } from "../data/seedData";
import {
  applyAgentRunResult,
  canExecuteAction,
  countActiveAgents,
  findReferencedFiles,
  formatHoursSaved,
  removeLocalFile,
  resolveApprovalItem,
  switchPlanAndEnforceLimits,
  toggleAgentStatus,
  updateApprovalOutput,
  upsertLocalFiles,
} from "./engine";

test("starter plan starts with 5 active agents out of 10 and enforces max 5 cap", () => {
  const state = createInitialAppState();
  assert.equal(state.planId, "starter");
  assert.equal(countActiveAgents(state.agents), 5);

  const pausedAgent = state.agents.find((a) => a.status === "paused");
  assert.ok(pausedAgent);
  const blocked = toggleAgentStatus(state.agents, pausedAgent.id, state.planId);
  assert.equal(blocked.changed, false);
  assert.ok(blocked.error?.includes("Starter"));

  const activeAgent = state.agents.find((a) => a.status === "active");
  assert.ok(activeAgent);
  const afterPause = toggleAgentStatus(state.agents, activeAgent.id, state.planId);
  assert.equal(afterPause.changed, true);
  assert.equal(countActiveAgents(afterPause.agents), 4);

  const afterEnable = toggleAgentStatus(
    afterPause.agents,
    pausedAgent.id,
    state.planId
  );
  assert.equal(afterEnable.changed, true);
  assert.equal(countActiveAgents(afterEnable.agents), 5);
});

test("upgrading to Pro unlocks all 10 agents and downgrading to Free trims active agents to 1", () => {
  const state = createInitialAppState();
  const proState = switchPlanAndEnforceLimits(state, "pro");
  assert.equal(proState.planId, "pro");

  let agents = proState.agents;
  for (const agent of agents) {
    if (agent.status === "paused") {
      const res = toggleAgentStatus(agents, agent.id, proState.planId);
      assert.equal(res.changed, true);
      agents = res.agents;
    }
  }
  assert.equal(countActiveAgents(agents), 10);

  const freeState = switchPlanAndEnforceLimits(
    { ...proState, agents },
    "free"
  );
  assert.equal(freeState.planId, "free");
  assert.equal(countActiveAgents(freeState.agents), 1);
});

test("canExecuteAction blocks when monthly limit is reached and allows Scale unlimited", () => {
  assert.equal(canExecuteAction(49, "free").allowed, true);
  assert.equal(canExecuteAction(50, "free").allowed, false);
  assert.equal(canExecuteAction(999, "starter").allowed, true);
  assert.equal(canExecuteAction(1000, "starter").allowed, false);
  assert.equal(canExecuteAction(25000, "scale").allowed, true);
});

test("upsertLocalFiles, removeLocalFile, and findReferencedFiles resolve PC files and folder scans", () => {
  const state = createInitialAppState();
  const merged = upsertLocalFiles(state.localFiles, [
    {
      id: "pc-xyz",
      name: "xyz-notes.txt",
      relativePath: "Desktop/xyz-notes.txt",
      sizeBytes: 120,
      mimeType: "text/plain",
      content: "Send thank you to Alex.",
      source: "pc-local",
      addedAt: "2026-12-08 02:20",
    },
  ]);

  assert.equal(merged.length, state.localFiles.length + 1);

  const matched = findReferencedFiles(
    "Take my xyz-notes.txt file and email Alex saying thank you",
    [],
    merged
  );
  assert.equal(matched.length, 1);
  assert.equal(matched[0].name, "xyz-notes.txt");

  const folderScan = findReferencedFiles(
    "Open my folder and delete the unwanted files",
    [],
    merged
  );
  assert.ok(folderScan.length >= 2);
  assert.equal(folderScan[0].source, "pc-local");

  const afterDelete = removeLocalFile(merged, "pc-xyz");
  assert.equal(afterDelete.length, state.localFiles.length);
});

test("applyAgentRunResult and resolveApprovalItem execute delete, modify, and create PC file operations", () => {
  const state = createInitialAppState();
  const codeAgent = state.agents.find((a) => a.id === "code-debugger") ?? state.agents[0];

  const { nextState, approvalItem } = applyAgentRunResult(state, {
    agent: codeAgent,
    modelUsed: "gemini-4-hydrogen",
    title: "Clean unwanted files, fix stripe.ts, and add Resend email client",
    targetChannel: "PC Folder + GitHub PR",
    taskSummary: "Deleted 2 temp files, patched stripe.ts, created resend.ts",
    draftOutput: "Patched stripe.ts and added Resend email helper.",
    rationale: "Removed temp/bak files and fixed null check.",
    estimatedMinutesSaved: 35,
    attachedFileNames: ["stripe.ts", "temp-backup-2025.bak"],
    fileOperations: [
      {
        action: "delete",
        relativePath: "Projects/pulseledger/temp-backup-2025.bak",
        reason: "Temporary backup file safe to delete",
      },
      {
        action: "modify",
        relativePath: "Projects/pulseledger/src/webhooks/stripe.ts",
        reason: "Guard null org lookup",
        newContent: "// fixed stripe webhook\nexport const fixed = true;\n",
      },
      {
        action: "create",
        relativePath: "Projects/pulseledger/src/lib/resend.ts",
        reason: "Added Resend API client per founder prompt",
        newContent: "export async function sendEmail() {}\n",
      },
    ],
    apiRecommendations: [
      {
        apiName: "Resend API",
        purpose: "Transactional emails",
        endpointOrSdk: "npm i resend",
        authType: "Bearer API Key",
      },
    ],
    nowTimestamp: "2026-12-08 02:40",
  });

  assert.equal(nextState.actionsUsed, state.actionsUsed + 1);
  assert.equal(approvalItem.fileOperations?.length, 3);
  assert.equal(approvalItem.apiRecommendations?.length, 1);

  // Before approval, backup file still exists in localFiles
  assert.ok(
    nextState.localFiles.some(
      (f) => f.relativePath === "Projects/pulseledger/temp-backup-2025.bak"
    )
  );

  // Upon approval, delete + modify + create execute immediately
  const approvedState = resolveApprovalItem(nextState, approvalItem.id, "approved");
  assert.equal(
    approvedState.localFiles.some(
      (f) => f.relativePath === "Projects/pulseledger/temp-backup-2025.bak"
    ),
    false
  );
  const patchedFile = approvedState.localFiles.find(
    (f) => f.relativePath === "Projects/pulseledger/src/webhooks/stripe.ts"
  );
  assert.ok(patchedFile?.content.includes("fixed stripe webhook"));
  const createdFile = approvedState.localFiles.find(
    (f) => f.relativePath === "Projects/pulseledger/src/lib/resend.ts"
  );
  assert.ok(createdFile?.content.includes("sendEmail"));
});

test("editing, approving, and rejecting approval items updates queue and usage log status", () => {
  const state = createInitialAppState();
  const item = state.approvalQueue[0];

  const edited = updateApprovalOutput(state, item.id, "Updated draft copy");
  assert.equal(edited.approvalQueue[0].draftOutput, "Updated draft copy");

  const approved = resolveApprovalItem(edited, item.id, "approved");
  assert.equal(approved.approvalQueue[0].status, "approved");
  const linkedLog = approved.usageLogs.find(
    (l) => l.approvalItemId === item.id
  );
  assert.equal(linkedLog?.status, "Approved");

  const secondItem = approved.approvalQueue[1];
  const rejected = resolveApprovalItem(approved, secondItem.id, "rejected");
  assert.equal(rejected.approvalQueue[1].status, "rejected");
});

test("formatHoursSaved formats minutes to 1 decimal hour string", () => {
  assert.equal(formatHoursSaved(2130), "35.5 hrs");
  assert.equal(formatHoursSaved(90), "1.5 hrs");
});
