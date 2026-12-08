import { Check, Plug } from "lucide-react";
import type { IntegrationItem } from "../types/leanagents";
import { IntegrationIcon } from "./AgentIcon";

interface IntegrationsHubProps {
  integrations: IntegrationItem[];
  onToggleIntegration: (id: string) => void;
}

export function IntegrationsHub({
  integrations,
  onToggleIntegration,
}: IntegrationsHubProps) {
  const connectedCount = integrations.filter((i) => i.connected).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#14181C]">
            1-Click Tool Connections
          </h2>
          <p className="text-sm text-[#4B555E] mt-0.5">
            Link Gmail, GitHub, X/LinkedIn, Slack, Notion, and Stripe in one click without coding or API setup.
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-[#14181C] tabular-nums shrink-0">
          {connectedCount} of {integrations.length} connected
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {integrations.map((item) => {
          return (
            <article
              key={item.id}
              data-testid={`integration-card-${item.id}`}
              className={`rounded-xl bg-[#FFFFFF] p-5 flex flex-col justify-between transition-colors ${
                item.connected
                  ? "border border-[#E84525]"
                  : "border border-[#E2E6EA] hover:border-[#4B555E]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                        item.connected
                          ? "bg-[#FFF1EE] border-[#E84525]/35 text-[#E84525]"
                          : "bg-[#F7F8FA] border-[#E2E6EA] text-[#4B555E]"
                      }`}
                    >
                      <IntegrationIcon id={item.id} className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#14181C]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#4B555E]">{item.category}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.connected}
                    aria-label={`${
                      item.connected ? "Disconnect" : "Connect"
                    } ${item.name}`}
                    onClick={() => onToggleIntegration(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84525] ${
                      item.connected
                        ? "bg-[#E84525] text-[#FFFFFF] hover:bg-[#CF3719]"
                        : "bg-[#F7F8FA] text-[#14181C] border border-[#CBD2D9] hover:border-[#E84525]"
                    }`}
                  >
                    {item.connected ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Connected</span>
                      </>
                    ) : (
                      <>
                        <Plug className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Connect</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 space-y-1">
                  <p className="text-xs font-semibold text-[#14181C]">
                    Permission Scopes
                  </p>
                  <p className="text-xs text-[#4B555E] leading-relaxed">
                    {item.scopes}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#ECEFF2] flex items-center justify-between text-xs">
                <span className="text-[#4B555E] font-mono truncate">
                  {item.connected
                    ? item.connectedAccount || "OAuth Workspace Linked"
                    : "Not linked"}
                </span>
                <span
                  className={`font-semibold shrink-0 ml-2 ${
                    item.connected ? "text-[#E84525]" : "text-[#64707A]"
                  }`}
                >
                  {item.connected ? "Active" : "Ready"}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
