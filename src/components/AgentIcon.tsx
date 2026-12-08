import {
  Bug,
  CalendarCheck,
  CreditCard,
  FileText,
  GitBranch,
  Globe,
  Hash,
  Inbox,
  Linkedin,
  Mail,
  MessageSquare,
  Radar,
  Receipt,
  Send,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { AgentId } from "../types/leanagents";

export function AgentIcon({
  agentId,
  className = "w-5 h-5",
}: {
  agentId: AgentId;
  className?: string;
}) {
  switch (agentId) {
    case "inbox-support":
      return <Inbox className={className} aria-hidden="true" />;
    case "code-debugger":
      return <Bug className={className} aria-hidden="true" />;
    case "social-growth":
      return <MessageSquare className={className} aria-hidden="true" />;
    case "outbound-sdr":
      return <Send className={className} aria-hidden="true" />;
    case "content-seo":
      return <FileText className={className} aria-hidden="true" />;
    case "competitor-intel":
      return <Radar className={className} aria-hidden="true" />;
    case "meeting-ops":
      return <CalendarCheck className={className} aria-hidden="true" />;
    case "qa-monitor":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "bookkeeping-burn":
      return <Receipt className={className} aria-hidden="true" />;
    case "hiring-scout":
      return <UserCheck className={className} aria-hidden="true" />;
  }
}

export function IntegrationIcon({
  id,
  className = "w-5 h-5",
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case "gmail":
      return <Mail className={className} aria-hidden="true" />;
    case "github":
      return <GitBranch className={className} aria-hidden="true" />;
    case "twitter":
      return <Globe className={className} aria-hidden="true" />;
    case "linkedin":
      return <Linkedin className={className} aria-hidden="true" />;
    case "slack":
      return <Hash className={className} aria-hidden="true" />;
    case "stripe":
      return <CreditCard className={className} aria-hidden="true" />;
    case "notion":
      return <FileText className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
