import { Sparkles, WandSparkles } from "lucide-react";
import { QUICK_ACTIONS } from "./chatbotPrompts";
import { cn } from "@/lib/utils";

export default function ChatbotWelcome({ onSelect, disabled = false }) {
  return (
    <div className="fp-chat-welcome px-4 pb-6 pt-5 sm:px-5">
      <div className="flex flex-col items-center text-center">
        <div className="fp-chat-hero-visual" aria-hidden="true">
          <span className="fp-chat-hero-halo" />
          <span className="fp-chat-hero-ring fp-chat-hero-ring-one" />
          <span className="fp-chat-hero-ring fp-chat-hero-ring-two" />
          <span className="fp-chat-hero-core">
            <Sparkles size={26} strokeWidth={2} />
          </span>
          <span className="fp-chat-hero-spark fp-chat-hero-spark-one">
            <WandSparkles size={11} />
          </span>
          <span className="fp-chat-hero-spark fp-chat-hero-spark-two">
            <Sparkles size={9} />
          </span>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#008F5A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00A86B]" />
          AI learning companion
        </span>

        <h2 className="font-display mt-3 text-[21px] font-extrabold leading-tight tracking-tight text-[#0B2545] sm:text-[23px]">
          Hello! Welcome to <span className="text-[#00A86B]">Foliopath 360</span>
        </h2>
        <p className="mt-2 max-w-[330px] text-[12.5px] leading-relaxed text-[#64748B]">
          Your learning journey starts here. I&apos;m your AI assistant, ready to help you learn,
          explore and grow.
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between px-0.5">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Quick actions
        </p>
        <p className="text-[9.5px] font-semibold text-slate-400">Tap to begin</p>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2.5">
        {QUICK_ACTIONS.map(({ id, title, description, prompt, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(prompt)}
            disabled={disabled}
            className={cn(
              "fp-chat-quick-card group flex min-h-[104px] flex-col items-start rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200",
              "hover:-translate-y-0.5 hover:border-[#00A86B]/35 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            )}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#00A86B] ring-1 ring-emerald-100 transition-colors group-hover:bg-[#00A86B] group-hover:text-white">
              <Icon size={15} strokeWidth={2.1} />
            </span>
            <span className="font-display mt-2 text-[11.5px] font-bold leading-tight text-[#0B2545]">
              {title}
            </span>
            <span className="mt-1 text-[9.5px] leading-snug text-[#64748B]">{description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
