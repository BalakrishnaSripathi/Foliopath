import { useEffect } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ChatbotComposer({
  value,
  onChange,
  onSend,
  isSending,
  isRestoring,
  textareaRef,
}) {
  const trimmedValue = value.trim();
  const isDisabled = !trimmedValue || isSending || isRestoring;

  useEffect(() => {
    const element = textareaRef?.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 112)}px`;
  }, [value, textareaRef]);

  const handleKeyDown = (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!isDisabled) onSend();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isDisabled) onSend();
  };

  return (
    <div className="fp-chat-composer shrink-0 border-t border-slate-100 bg-white/95 px-3 pb-2 pt-2.5 backdrop-blur-sm sm:px-4">
      <form onSubmit={handleSubmit}>
        <div
          className={cn(
            "rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-all",
            "focus-within:border-[#00A86B]/55 focus-within:shadow-[0_10px_34px_rgba(0,168,107,0.12)] focus-within:ring-4 focus-within:ring-emerald-500/10"
          )}
        >
          <div className="flex items-end gap-1.5">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              maxLength={2000}
              disabled={isRestoring}
              placeholder="Ask me anything about your learning..."
              aria-label="Message Foliopath AI"
              className="max-h-[112px] min-h-[38px] flex-1 resize-none bg-transparent px-2 py-2 text-[13px] leading-relaxed text-[#1E293B] placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isDisabled}
              aria-label={isSending ? "Sending message" : "Send message"}
              className={cn(
                "mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] focus-visible:ring-offset-2",
                isDisabled
                  ? "cursor-not-allowed bg-slate-100 text-slate-400"
                  : "bg-gradient-to-br from-[#00C07A] via-[#00A86B] to-[#008F5A] text-white shadow-[0_8px_18px_rgba(0,168,107,0.28)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(0,168,107,0.32)] active:translate-y-0"
              )}
            >
              {isSending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} strokeWidth={2.2} />
              )}
            </button>
          </div>
        </div>
      </form>

      <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1 text-[9px] font-semibold tracking-wide text-slate-400">
          <Sparkles size={9} className="text-[#00A86B]" />
          Powered by Foliopath 360 AI
        </span>
        <span className="hidden items-center gap-1.5 text-[9px] font-medium text-slate-400 sm:flex">
          {value.length > 1700 && (
            <span className={cn(value.length >= 2000 ? "text-rose-500" : "text-[#00A86B]")}>
              {value.length}/2000
            </span>
          )}
          <span>Enter to send</span>
          <span className="text-slate-300">•</span>
          <span>Shift + Enter for a new line</span>
        </span>
      </div>
    </div>
  );
}
