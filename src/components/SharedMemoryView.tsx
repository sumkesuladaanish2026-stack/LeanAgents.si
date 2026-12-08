import { useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { DEMO_SHARED_MEMORY } from "../data/seedData";
import type { SharedMemory } from "../types/leanagents";
import { formatTimestampNow } from "../utils/engine";

interface SharedMemoryViewProps {
  memory: SharedMemory;
  onSaveMemory: (next: SharedMemory) => void;
}

export function SharedMemoryView({
  memory,
  onSaveMemory,
}: SharedMemoryViewProps) {
  const [form, setForm] = useState<SharedMemory>(memory);

  useEffect(() => {
    setForm(memory);
  }, [memory]);

  function handleLoadDemo() {
    const demo: SharedMemory = {
      ...DEMO_SHARED_MEMORY,
      updatedAt: formatTimestampNow(),
    };
    setForm(demo);
    onSaveMemory(demo);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSaveMemory({
      ...form,
      updatedAt: formatTimestampNow(),
    });
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#14181C]">
            Shared Startup Memory (Company Brain)
          </h2>
          <p className="text-sm text-[#4B555E] mt-0.5">
            Enter your pitch, ICP, and brand voice once. All 10 specialized roles share the exact same company context.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadDemo}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#14181C] bg-[#FFFFFF] border border-[#CBD2D9] hover:border-[#E84525] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-[#E84525]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#E84525]" aria-hidden="true" />
          <span>Load Demo Startup</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-[#FFFFFF] border border-[#E2E6EA] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="memory-startup-name"
              className="block text-sm font-semibold text-[#14181C] mb-1.5"
            >
              Startup Name
            </label>
            <input
              id="memory-startup-name"
              type="text"
              value={form.startupName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, startupName: e.target.value }))
              }
              placeholder="e.g., PulseLedger"
              className="w-full rounded-lg bg-[#F7F8FA] border border-[#CBD2D9] px-3.5 py-2.5 text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none focus:border-[#E84525] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="memory-brand-voice"
              className="block text-sm font-semibold text-[#14181C] mb-1.5"
            >
              Brand Voice & Tone
            </label>
            <input
              id="memory-brand-voice"
              type="text"
              value={form.brandVoice}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, brandVoice: e.target.value }))
              }
              placeholder="e.g., Direct, founder-led, concise, no buzzwords"
              className="w-full rounded-lg bg-[#F7F8FA] border border-[#CBD2D9] px-3.5 py-2.5 text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none focus:border-[#E84525] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="memory-one-liner"
            className="block text-sm font-semibold text-[#14181C] mb-1.5"
          >
            One-Liner Pitch
          </label>
          <input
            id="memory-one-liner"
            type="text"
            value={form.oneLiner}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, oneLiner: e.target.value }))
            }
            placeholder="What does your startup do in one clear sentence?"
            className="w-full rounded-lg bg-[#F7F8FA] border border-[#CBD2D9] px-3.5 py-2.5 text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none focus:border-[#E84525] focus:bg-[#FFFFFF]"
          />
        </div>

        <div>
          <label
            htmlFor="memory-icp"
            className="block text-sm font-semibold text-[#14181C] mb-1.5"
          >
            Target Audience / Ideal Customer Profile (ICP)
          </label>
          <textarea
            id="memory-icp"
            rows={3}
            value={form.icp}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, icp: e.target.value }))
            }
            placeholder="Who buys your product, what stage are they at, and what pain do they feel?"
            className="w-full rounded-lg bg-[#F7F8FA] border border-[#CBD2D9] px-3.5 py-2.5 text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none focus:border-[#E84525] focus:bg-[#FFFFFF] leading-relaxed"
          />
        </div>

        <div>
          <label
            htmlFor="memory-features-pricing"
            className="block text-sm font-semibold text-[#14181C] mb-1.5"
          >
            Key Product Features & Pricing Info
          </label>
          <textarea
            id="memory-features-pricing"
            rows={4}
            value={form.featuresAndPricing}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                featuresAndPricing: e.target.value,
              }))
            }
            placeholder="List core capabilities, tier prices, trial terms, and key differentiators."
            className="w-full rounded-lg bg-[#F7F8FA] border border-[#CBD2D9] px-3.5 py-2.5 text-sm text-[#14181C] placeholder:text-[#64707A] focus:outline-none focus:border-[#E84525] focus:bg-[#FFFFFF] leading-relaxed"
          />
        </div>

        <div className="pt-4 border-t border-[#ECEFF2] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xs font-mono text-[#64707A] tabular-nums">
            Last synced: {form.updatedAt}
          </span>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-[#FFFFFF] bg-[#E84525] hover:bg-[#CF3719] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E84525]"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Save Company Brain</span>
          </button>
        </div>
      </form>
    </div>
  );
}
