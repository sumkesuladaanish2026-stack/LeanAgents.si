import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  CheckCircle2,
  Code2,
  FolderOpen,
  Mic,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BRAND_LOGO_URL } from "./BrandLogo";

const SATELLITE_ROLES = [
  { id: "inbox", label: "Inbox", angle: -90, tone: "vermilion" as const },
  { id: "debug", label: "Debugger", angle: -54, tone: "slate" as const },
  { id: "social", label: "Social", angle: -18, tone: "vermilion" as const },
  { id: "sales", label: "Sales", angle: 18, tone: "slate" as const },
  { id: "seo", label: "SEO", angle: 54, tone: "vermilion" as const },
  { id: "intel", label: "Intel", angle: 90, tone: "slate" as const },
  { id: "ops", label: "Ops", angle: 126, tone: "vermilion" as const },
  { id: "qa", label: "QA", angle: 162, tone: "slate" as const },
  { id: "burn", label: "Burn", angle: 198, tone: "vermilion" as const },
  { id: "hiring", label: "Hiring", angle: 234, tone: "slate" as const },
];

export function HeroIsometricLogoStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hoveredRole, setHoveredRole] = useState<string>("debug");

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 18 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 18 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const shiftX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const shiftY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    interface PulsePacket {
      rayIdx: number;
      progress: number;
      speed: number;
      isVermilion: boolean;
    }

    const packets: PulsePacket[] = Array.from({ length: 18 }, (_, i) => ({
      rayIdx: i % 10,
      progress: (i * 0.17) % 1,
      speed: 0.005 + (i % 4) * 0.0018,
      isVermilion: i % 2 === 0,
    }));

    function drawFrame() {
      if (!canvas || !ctx) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.42;

      ctx.clearRect(0, 0, width, height);

      // Subtle isometric diamond rings
      for (let ring = 1; ring <= 3; ring++) {
        const r = (radius * ring) / 3;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r * 0.88;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle =
          ring === 2 ? "rgba(232, 69, 37, 0.16)" : "rgba(75, 85, 94, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 10 agent radial isometric conduits
      for (let i = 0; i < SATELLITE_ROLES.length; i++) {
        const angleRad = (SATELLITE_ROLES[i].angle * Math.PI) / 180;
        const tx = cx + Math.cos(angleRad) * radius;
        const ty = cy + Math.sin(angleRad) * radius * 0.88;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle =
          SATELLITE_ROLES[i].tone === "vermilion"
            ? "rgba(232, 69, 37, 0.18)"
            : "rgba(75, 85, 94, 0.16)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      if (!shouldReduceMotion) {
        for (const pkt of packets) {
          pkt.progress += pkt.speed;
          if (pkt.progress > 1) pkt.progress = 0;

          const angleRad = (SATELLITE_ROLES[pkt.rayIdx].angle * Math.PI) / 180;
          const dist = radius * (1 - pkt.progress);
          const px = cx + Math.cos(angleRad) * dist;
          const py = cy + Math.sin(angleRad) * dist * 0.88;

          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = pkt.isVermilion ? "#E84525" : "#4B555E";
          ctx.fill();
        }
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full aspect-square max-w-[490px] mx-auto select-none"
      style={{ perspective: 1000 }}
      aria-label="Interactive isometric 10-agent puzzle assembly"
    >
      {/* Animated isometric canvas conduits & kinetic sparks */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      <motion.div
        style={{ rotateX, rotateY, x: shiftX, y: shiftY }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Outer rotating isometric hex ring */}
        <motion.svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none"
          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 54, repeat: Infinity, ease: "linear" }}
        >
          <polygon
            points="200,24 352,112 352,288 200,376 48,288 48,112"
            fill="none"
            stroke="#E84525"
            strokeWidth="1.25"
            strokeDasharray="8 10"
            strokeOpacity="0.45"
          />
        </motion.svg>

        {/* Counter-rotating slate precision ring */}
        <motion.svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none"
          animate={shouldReduceMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
        >
          <polygon
            points="200,66 316,133 316,267 200,334 84,267 84,133"
            fill="none"
            stroke="#4B555E"
            strokeWidth="1.1"
            strokeDasharray="4 8"
            strokeOpacity="0.35"
          />
        </motion.svg>

        {/* 10 Floating Puzzle Satellite Nodes */}
        {SATELLITE_ROLES.map((role, idx) => {
          const rad = (role.angle * Math.PI) / 180;
          const xPct = 50 + Math.cos(rad) * 41;
          const yPct = 50 + Math.sin(rad) * 36;
          const isVermilion = role.tone === "vermilion";
          const isHovered = hoveredRole === role.id;

          return (
            <div
              key={role.id}
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
              }}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <motion.button
                type="button"
                onMouseEnter={() => setHoveredRole(role.id)}
                onFocus={() => setHoveredRole(role.id)}
                initial={{ opacity: 0.9, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  scale: isHovered ? 1.08 : 1,
                  y: shouldReduceMotion ? 0 : [0, idx % 2 === 0 ? -5 : 5, 0],
                }}
                transition={{
                  opacity: { duration: 0.2 },
                  scale: { type: "spring", stiffness: 280, damping: 18 },
                  y: {
                    duration: 3.4 + (idx % 3) * 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: idx * 0.15,
                  },
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shadow-xs ${
                  isHovered
                    ? "bg-[#E84525] border-[#E84525] text-[#FFFFFF]"
                    : isVermilion
                      ? "bg-[#FFFFFF] border-[#E84525]/45 text-[#14181C] hover:border-[#E84525]"
                      : "bg-[#FFFFFF] border-[#CBD2D9] text-[#4B555E] hover:border-[#14181C] hover:text-[#14181C]"
                }`}
              >
                {role.label}
              </motion.button>
            </div>
          );
        })}

        {/* Central Real Isometric Logo Core */}
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  y: [0, -7, 0],
                }
          }
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10 w-44 h-44 sm:w-52 sm:h-52 rounded-3xl bg-[#FFFFFF] border border-[#E2E6EA] shadow-[0_24px_60px_-16px_rgba(232,69,37,0.28)] flex items-center justify-center p-4"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="leanagents.si isometric puzzle emblem"
            className="w-full h-full object-contain scale-125 mix-blend-multiply"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

interface KineticScenario {
  id: string;
  tab: string;
  inputMode: string;
  prompt: string;
  agent: string;
  cubeState: string;
  steps: string[];
  terminalLines: { kind: "info" | "del" | "add" | "ok"; text: string }[];
  actionLabel: string;
}

const SCENARIOS: KineticScenario[] = [
  {
    id: "cleanup",
    tab: "01. Voice -> Delete PC Files",
    inputMode: "Captured via Voice Mic",
    prompt:
      "“Open my Projects/pulseledger folder and delete the unwanted temporary or backup files.”",
    agent: "Code Debugger + PC Folder Engine",
    cubeState: "Scanning 7 mounted local files...",
    steps: [
      "Mic transcribed spoken command in 0.4s",
      "Scanned Projects/pulseledger read/write handles",
      "Isolated .bak and .tmp artifacts (protected core .ts)",
      "1-Click Approved -> Deleted 2 files from PC disk",
    ],
    terminalLines: [
      { kind: "info", text: "$ scan Projects/pulseledger (readwrite)" },
      { kind: "del", text: "DELETE  Projects/pulseledger/temp-backup-2025.bak" },
      { kind: "del", text: "DELETE  Projects/pulseledger/unused-export-draft.tmp" },
      { kind: "ok", text: "KEEP    src/webhooks/stripe.ts · Approved & removed 2 files" },
    ],
    actionLabel: "Try Folder Cleanup Live",
  },
  {
    id: "debug",
    tab: "02. Error Log -> Code Patch",
    inputMode: "Local File + Stack Trace",
    prompt:
      "“Debug Projects/pulseledger/src/webhooks/stripe.ts using the error log and patch the file.”",
    agent: "Code Debugger (Deep Reasoning)",
    cubeState: "Synthesizing null-safe TypeScript patch...",
    steps: [
      "Cross-referenced stripe-webhook-error.log line 7",
      "Detected null org lookup on one-time Stripe invoices",
      "Generated customerId fallback & early guard",
      "1-Click Approved -> Patched stripe.ts on PC",
    ],
    terminalLines: [
      { kind: "info", text: "$ diagnose src/webhooks/stripe.ts:7" },
      { kind: "del", text: "- const org = await db.orgs.findFirst({ where: { stripeSubId } });" },
      { kind: "add", text: "+ if (!org) return { skipped: true, reason: 'org_not_found' };" },
      { kind: "ok", text: "PATCHED Projects/pulseledger/src/webhooks/stripe.ts" },
    ],
    actionLabel: "Run Debugger on Your Code",
  },
  {
    id: "api-code",
    tab: "03. Ask APIs -> Write Code",
    inputMode: "Architecture + Implementation",
    prompt:
      "“Which transactional email API should I use for SaaS alerts and write emailClient.ts?”",
    agent: "Code Debugger + API Architect",
    cubeState: "Selecting Resend SDK + generating TypeScript client...",
    steps: [
      "Evaluated Resend, Postmark & SES for TypeScript SaaS",
      "Selected Resend (POST /emails + idempotency key)",
      "Generated typed AlertPayload + retry wrapper",
      "1-Click Approved -> Created src/lib/emailClient.ts",
    ],
    terminalLines: [
      { kind: "info", text: "API Pick: Resend (npm i resend · Bearer RESEND_API_KEY)" },
      { kind: "add", text: "CREATE  Projects/pulseledger/src/lib/emailClient.ts (3.2 KB)" },
      { kind: "add", text: "+ export async function sendBurnAlert(payload: BurnAlertPayload)" },
      { kind: "ok", text: "CREATED & Ready in PC Workspace" },
    ],
    actionLabel: "Ask APIs & Generate Code",
  },
];

export function KineticCommandTheatre({
  onLaunchAction,
}: {
  onLaunchAction: (presetPrompt: string) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [userPinned, setUserPinned] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (userPinned || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % SCENARIOS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [userPinned, shouldReduceMotion]);

  const active = SCENARIOS[activeIdx];

  return (
    <div className="rounded-3xl bg-[#FFFFFF] border border-[#E2E6EA] shadow-[0_24px_60px_-24px_rgba(20,24,28,0.12)] overflow-hidden">
      {/* Interactive Scenario Tabs with Framer Motion spring pill */}
      <div className="border-b border-[#E2E6EA] px-4 sm:px-6 py-3.5 bg-[#F7F8FA] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {SCENARIOS.map((sc, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setUserPinned(true);
                  setActiveIdx(idx);
                }}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-[#FFFFFF]"
                    : "text-[#4B555E] hover:text-[#14181C]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="kinetic-scenario-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-[#E84525]"
                  />
                )}
                <span className="relative z-10">{sc.tab}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-mono text-[#4B555E] hidden sm:inline">
          {active.cubeState}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Kinetic Pipeline & Puzzle Snap Sequence */}
        <div className="lg:col-span-6 p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-[#E2E6EA]">
          <motion.div
            key={`prompt-${active.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-2"
          >
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#E84525]">
              {active.id === "cleanup" ? (
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              ) : active.id === "debug" ? (
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{active.inputMode}</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-bold text-[#14181C] leading-snug">
              {active.prompt}
            </p>
            <p className="text-xs text-[#4B555E]">
              Routed automatically to <strong className="text-[#14181C]">{active.agent}</strong>
            </p>
          </motion.div>

          {/* Animated Isometric Snap Steps */}
          <div className="space-y-2.5">
            {active.steps.map((step, i) => (
              <motion.div
                key={`${active.id}-step-${i}`}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: i * 0.12 }}
                className="flex items-center gap-3 rounded-xl bg-[#F7F8FA] border border-[#E2E6EA] px-3.5 py-2.5"
              >
                <span className="w-6 h-6 rounded-md bg-[#E84525] text-[#FFFFFF] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#14181C]">
                  {step}
                </span>
                {i === active.steps.length - 1 && (
                  <CheckCircle2
                    className="w-4 h-4 text-[#10B981] ml-auto shrink-0"
                    aria-hidden="true"
                  />
                )}
              </motion.div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onLaunchAction(active.prompt.replace(/[“”]/g, ""))
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold bg-[#14181C] text-[#FFFFFF] hover:bg-[#E84525] transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{active.actionLabel}</span>
          </button>
        </div>

        {/* Right: Deep Slate Charcoal Live Execution Monitor */}
        <div className="lg:col-span-6 bg-[#14181C] p-6 sm:p-8 flex flex-col justify-between space-y-5 relative overflow-hidden">
          {/* Subtle animated vermilion beam */}
          {!shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
              className="absolute top-0 left-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#E84525] to-transparent"
            />
          )}

          <div className="flex items-center justify-between border-b border-[#2A3138] pb-3">
            <span className="text-xs font-mono text-[#9AA4AE]">
              leanagents.si // 1-click execution output
            </span>
            <span className="text-xs font-mono font-semibold text-[#E84525]">
              APPROVAL GUARDED
            </span>
          </div>

          <div className="space-y-3 my-auto">
            {active.terminalLines.map((line, i) => {
              const color =
                line.kind === "del"
                  ? "text-[#FF7A63] bg-[#E84525]/15 border-[#E84525]/35"
                  : line.kind === "add"
                    ? "text-[#6EE7B7] bg-[#10B981]/10 border-[#10B981]/30"
                    : line.kind === "ok"
                      ? "text-[#FFFFFF] bg-[#242B33] border-[#4B555E]"
                      : "text-[#CBD2D9] bg-[#1C2127] border-[#2A3138]";

              return (
                <motion.div
                  key={`${active.id}-line-${i}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 + i * 0.14 }}
                  className={`rounded-lg border px-3.5 py-2.5 font-mono text-xs flex items-center gap-2 ${color}`}
                >
                  {line.kind === "del" && (
                    <Trash2 className="w-3.5 h-3.5 shrink-0 text-[#E84525]" aria-hidden="true" />
                  )}
                  <span className="break-all">{line.text}</span>
                </motion.div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#2A3138] flex items-center justify-between text-xs text-[#9AA4AE]">
            <span>Zero node wiring required</span>
            <span className="font-mono text-[#FFFFFF]">
              $0 Free · $20 Starter · $35 Pro
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
