import { Sparkles } from "lucide-react";
import logo from "../../assets/logo.png";
import { cn } from "@/lib/utils";

export function FoliopathAiOrb({ className, iconSize = 16, showOrbit = true }) {
  return (
    <span
      className={cn(
        "fp-chat-ai-orb relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#37D99B] via-[#00A86B] to-[#007A4D] text-white shadow-[0_8px_20px_rgba(0,168,107,0.28)]",
        className
      )}
      aria-hidden="true"
    >
      {showOrbit && <span className="fp-chat-ai-orb-ring" />}
      <Sparkles size={iconSize} strokeWidth={2.2} className="relative z-[1]" />
    </span>
  );
}

export function FoliopathBrandAvatar({ className, imageClassName }) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-2xl border border-white/15 bg-white p-1.5 shadow-[0_10px_24px_rgba(2,12,27,0.25)]",
        className
      )}
      aria-hidden="true"
    >
      <img
        src={logo}
        alt=""
        className={cn("h-full w-full rounded-xl object-contain", imageClassName)}
      />
      <span className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0B2545] bg-gradient-to-br from-[#37D99B] to-[#00A86B] text-white shadow-md">
        <Sparkles size={10} strokeWidth={2.4} />
      </span>
    </span>
  );
}
