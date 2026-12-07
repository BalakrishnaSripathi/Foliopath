import { AlertCircle, Check, Copy, RefreshCw } from "lucide-react";
import { FoliopathAiOrb } from "./ChatbotAvatar";
import MarkdownMessage from "./MarkdownMessage";
import { cn } from "@/lib/utils";

const formatTime = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
};

export function ChatbotMessage({ message, copied, onCopy }) {
  const isUser = message.role === "USER";
  const isFailed = message.status === "failed";

  return (
    <div
      className={cn(
        "fp-chat-message group flex w-full gap-2",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <FoliopathAiOrb className="mt-0.5 h-7 w-7 rounded-xl" iconSize={12} showOrbit={false} />
      )}

      <div className={cn("flex max-w-[86%] flex-col", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "px-3.5 py-2.5",
            isUser
              ? "rounded-2xl rounded-br-md bg-gradient-to-br from-[#00C07A] via-[#00A86B] to-[#008F5A] text-white shadow-[0_10px_24px_rgba(0,168,107,0.22)]"
              : "rounded-2xl rounded-tl-md border border-slate-200/90 bg-white text-[#1E293B] shadow-[0_6px_18px_rgba(15,23,42,0.045)]",
            isFailed && "opacity-60"
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed">
              {message.content}
            </p>
          ) : (
            <MarkdownMessage content={message.content} />
          )}
        </div>

        <div
          className={cn(
            "mt-1 flex min-h-4 items-center gap-2 px-1",
            isUser ? "justify-end" : "justify-start"
          )}
        >
          <span className="text-[9.5px] font-medium text-slate-400">
            {formatTime(message.createdAt)}
          </span>
          {isFailed && (
            <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-rose-500">
              <AlertCircle size={10} />
              Not sent
            </span>
          )}
          {!isUser && (
            <button
              type="button"
              onClick={() => onCopy(message)}
              className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[9.5px] font-semibold text-slate-400 opacity-100 transition-all hover:bg-slate-100 hover:text-[#00A86B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] focus-visible:ring-offset-1 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              aria-label={copied ? "Response copied" : "Copy response"}
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              {copied ? "Copied" : "Copy"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChatbotTyping() {
  return (
    <div className="fp-chat-message flex items-end gap-2" role="status" aria-live="polite">
      <FoliopathAiOrb className="h-7 w-7 rounded-xl" iconSize={12} showOrbit={false} />
      <div className="rounded-2xl rounded-tl-md border border-slate-200/90 bg-white px-4 py-3 shadow-[0_6px_18px_rgba(15,23,42,0.045)]">
        <span className="sr-only">Foliopath AI is typing</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="fp-chat-typing-dot" />
          <span className="fp-chat-typing-dot" />
          <span className="fp-chat-typing-dot" />
        </span>
      </div>
    </div>
  );
}

export function ChatbotSkeleton() {
  return (
    <div className="fp-chat-message space-y-4" role="status" aria-live="polite">
      <span className="sr-only">Loading conversation</span>
      <div className="ml-auto h-14 w-[62%] rounded-2xl rounded-br-md bg-slate-100" />
      <div className="flex items-start gap-2">
        <div className="h-7 w-7 shrink-0 rounded-xl bg-slate-100" />
        <div className="w-[78%] space-y-2 rounded-2xl rounded-tl-md border border-slate-100 bg-white p-3">
          <div className="h-2.5 w-11/12 rounded-full bg-slate-100" />
          <div className="h-2.5 w-9/12 rounded-full bg-slate-100" />
          <div className="h-2.5 w-7/12 rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="ml-auto h-14 w-[54%] rounded-2xl rounded-br-md bg-slate-100" />
      <div className="flex items-start gap-2">
        <div className="h-7 w-7 shrink-0 rounded-xl bg-slate-100" />
        <div className="w-[84%] space-y-2 rounded-2xl rounded-tl-md border border-slate-100 bg-white p-3">
          <div className="h-2.5 w-10/12 rounded-full bg-slate-100" />
          <div className="h-2.5 w-8/12 rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

export function ChatbotErrorCard({ error, disabled, onRetry, onNewChat }) {
  if (!error) return null;

  return (
    <div
      className="fp-chat-message rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.05)]"
      role="alert"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0B2545]">
          <AlertCircle size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold text-[#0B2545]">I couldn&apos;t complete that</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">{error.message}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {error.retryText ? (
              <button
                type="button"
                onClick={onRetry}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A86B] px-3 py-1.5 text-[10.5px] font-bold text-white transition-colors hover:bg-[#008F5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw size={11} className={disabled ? "animate-spin" : ""} />
                Try again
              </button>
            ) : (
              <button
                type="button"
                onClick={onNewChat}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A86B] px-3 py-1.5 text-[10.5px] font-bold text-white transition-colors hover:bg-[#008F5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] focus-visible:ring-offset-2"
              >
                Start a new chat
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
