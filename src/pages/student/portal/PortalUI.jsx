import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Bug,
  ChevronRight,
  ClipboardList,
  Code2,
  CreditCard,
  Database,
  GitBranch,
  Layers,
  LayoutDashboard,
  Lock,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";

export function PortalPage({ children, className = "" }) {
  return <div className={`min-h-full ${className}`}>{children}</div>;
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6D28D9]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight fp-text sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm fp-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SectionHeading({ title, description, action, className = "" }) {
  return (
    <div className={`mb-4 flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        <h2 className="font-display text-base font-bold fp-text sm:text-lg">{title}</h2>
        {description && <p className="mt-0.5 text-xs fp-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }) {
  return <section className={`fp-card ${className}`}>{children}</section>;
}

export function Badge({ children, tone = "slate", className = "" }) {
  return <span className={`fp-badge fp-badge-${tone} ${className}`}>{children}</span>;
}

export function ProgressBar({ value, className = "" }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={`fp-progress-track h-2 w-full ${className}`}>
      <div className="fp-progress-fill h-full" style={{ width: `${clamped}%` }} />
    </div>
  );
}

const toneStyles = {
  emerald: "bg-emerald-50 text-[#008f5a] dark:bg-emerald-500/10 dark:text-emerald-300",
  navy: "bg-slate-100 text-[#0B2545] dark:bg-white/10 dark:text-slate-100",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  violet: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
};

const solidToneStyles = {
  emerald: "bg-gradient-to-br from-[#00A86B] to-[#008f5a] text-white shadow-lg shadow-emerald-950/20",
  navy: "bg-gradient-to-br from-[#0B2545] to-[#1D4ED8] text-white shadow-lg shadow-blue-950/20",
  amber: "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-900/20",
  violet: "bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-indigo-950/20",
  rose: "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-950/20",
};

const shapeStyles = {
  rounded: "rounded-xl",
  circle: "rounded-full",
  soft: "rounded-2xl",
  square: "rounded-lg",
};

export function IconBubble({
  icon: Icon,
  tone = "emerald",
  variant = "soft",
  shape = "rounded",
  size = 18,
  boxSize = 40,
  filled = false,
  className = "",
}) {
  const variantStyles = {
    soft: toneStyles[tone] || toneStyles.emerald,
    solid: solidToneStyles[tone] || solidToneStyles.emerald,
    glass: "border border-white/20 bg-white/15 text-white backdrop-blur-sm",
    outline: "border fp-divider fp-muted",
  };
  return (
    <div className={`flex shrink-0 items-center justify-center ${shapeStyles[shape] || shapeStyles.rounded} ${variantStyles[variant] || variantStyles.soft} ${className}`} style={{ width: boxSize, height: boxSize }}>
      {Icon && <Icon size={size} strokeWidth={variant === "solid" ? 2.4 : 2} fill={filled ? "currentColor" : "none"} />}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  note,
  tone = "emerald",
  iconShape = "rounded",
  iconVariant = "soft",
  iconFilled = false,
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <IconBubble
          icon={Icon}
          tone={tone}
          variant={iconVariant}
          shape={iconShape}
          filled={iconFilled}
          size={19}
        />
        <span className="text-[11px] font-semibold fp-muted">{note}</span>
      </div>
      <p className="font-display mt-4 text-2xl font-bold leading-none fp-text sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs font-semibold fp-muted">{label}</p>
    </Card>
  );
}

const iconMap = {
  code: Code2,
  layout: LayoutDashboard,
  layers: Layers,
  database: Database,
  briefcase: Briefcase,
  git: GitBranch,
  bug: Bug,
};

export function CourseThumbnail({ course, className = "" }) {
  const Icon = iconMap[course.icon] || BookOpen;
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${course.gradient} ${className}`}>
      {course.thumbnailUrl && (
        <img
          src={course.thumbnailUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => { event.currentTarget.style.display = "none"; }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#071B33]/85 via-[#071B33]/20 to-transparent" />
      <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-black/10" />
      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
            <Icon size={17} />
          </div>
          <span className="rounded-full bg-black/20 px-2.5 py-1 text-[10px] font-bold text-white/90">
            {course.level}
          </span>
        </div>
        <p className="font-display max-w-[85%] text-sm font-bold leading-snug text-white sm:text-base">
          {course.title}
        </p>
      </div>
    </div>
  );
}

export function SearchField({ value, onChange, placeholder = "Search", className = "" }) {
  return (
    <label className={`relative block ${className}`}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fp-muted" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="fp-input w-full py-2.5 pl-9 pr-3 text-sm"
      />
    </label>
  );
}

export function FilterGroup({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const item = typeof option === "string" ? { value: option, label: option } : option;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={`fp-chip px-3.5 py-2 text-xs ${value === item.value ? "fp-chip-active" : ""}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({ icon: Icon = Sparkles, title, description, action }) {
  return (
    <Card className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl fp-soft-card">
        <Icon size={22} className="text-[#6D28D9]" />
      </div>
      <p className="font-display text-sm font-bold fp-text">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs fp-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

export function LinkButton({ children, onClick, tone = "primary" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${tone === "primary" ? "text-[#6D28D9] hover:text-[#8B5CF6]" : "fp-muted"}`}
    >
      {children}
      <ChevronRight size={14} />
    </button>
  );
}

export function PrimaryButton({ children, onClick, icon: Icon = ArrowRight, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`fp-primary-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm ${className}`}
    >
      {children}
      {Icon && <Icon size={16} />}
    </button>
  );
}

export function SecondaryButton({ children, onClick, icon: Icon, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`fp-secondary-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm ${className}`}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}

export function ProgressRing({ value, size = 116, label = "Complete", innerBackground = "var(--fp-surface)" }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const inner = size - 14;
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(#8B5CF6 ${clamped * 3.6}deg, rgba(148, 163, 184, 0.2) 0deg)`,
      }}
    >
      <div
        className="flex flex-col items-center justify-center rounded-full"
        style={{ width: inner, height: inner, background: innerBackground }}
      >
        <span className="font-display text-xl font-bold fp-text">{clamped}%</span>
        <span className="text-[10px] font-semibold fp-muted">{label}</span>
      </div>
    </div>
  );
}

const activityStyles = {
  lesson: { icon: BookOpen, tone: "emerald", shape: "soft", variant: "soft" },
  quiz: { icon: ClipboardList, tone: "amber", shape: "circle", variant: "soft" },
  coding: { icon: Code2, tone: "violet", shape: "rounded", variant: "solid" },
  certificate: { icon: Award, tone: "navy", shape: "square", variant: "soft" },
  payment: { icon: CreditCard, tone: "navy", shape: "circle", variant: "outline" },
  achievement: { icon: Trophy, tone: "rose", shape: "soft", variant: "soft" },
  system: { icon: Bell, tone: "navy", shape: "rounded", variant: "soft" },
};

export function ActivityIcon({ type }) {
  const item = activityStyles[type] || activityStyles.system;
  return (
    <IconBubble
      icon={item.icon}
      tone={item.tone}
      shape={item.shape}
      variant={item.variant}
      size={16}
      boxSize={36}
    />
  );
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold fp-text">{label}</span>
        {description && <span className="mt-0.5 block text-xs fp-muted">{description}</span>}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[#8B5CF6]" : "bg-slate-300 dark:bg-slate-600"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export function StatusPill({ status }) {
  const normalized = String(status || "").toLowerCase();
  if (normalized.includes("progress") || normalized === "attempted") {
    return <Badge tone="amber">In progress</Badge>;
  }
  if (normalized.includes("complete") || normalized === "passed" || normalized === "solved" || normalized === "paid" || normalized === "earned" || normalized === "submitted") {
    return <Badge tone="emerald">Completed</Badge>;
  }
  if (normalized.includes("lock")) {
    return <Badge tone="slate"><span className="inline-flex items-center gap-1"><Lock size={10} /> Locked</span></Badge>;
  }
  return <Badge tone="navy">{status}</Badge>;
}

export function MetaItem({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs fp-muted">
      {Icon && <Icon size={14} />}
      {children}
    </span>
  );
}

export function IconTile({ icon: Icon, tone = "emerald", className = "" }) {
  return (
    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneStyles[tone]} ${className}`}>
      <Icon size={18} />
    </div>
  );
}
