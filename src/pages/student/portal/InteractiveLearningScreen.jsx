import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bug,
  CheckCircle2,
  Clock,
  Database,
  Layers,
  LayoutDashboard,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { usePortalInteractive } from "./portalApi";
import {
  Badge,
  Card,
  CourseThumbnail,
  MetaItem,
  PageHeader,
  PortalPage,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  SectionHeading,
  StatCard,
} from "./PortalUI";

const moduleIcons = {
  bug: Bug,
  layout: LayoutDashboard,
  database: Database,
  layers: Layers,
};

export default function InteractiveLearningScreen() {
  const navigate = useNavigate();
  const { modules, isLoading } = usePortalInteractive();
  const [filter, setFilter] = useState("All modules");
  const visible = filter === "All modules" ? modules : modules.filter((item) => item.progress < 100);
  const featured = modules[0];
  const averageProgress = modules.length
    ? Math.round(modules.reduce((sum, item) => sum + (Number(item.progress) || 0), 0) / modules.length)
    : 0;

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Hands-on learning"
          title="Interactive Learning"
          description={isLoading ? "Loading your enrolled interview kits and guided labs." : "Practice concepts in guided labs built for active learning and faster recall."}
          actions={<PrimaryButton onClick={() => navigate("/StudentDashboard/programming-questions")}>Open coding practice</PrimaryButton>}
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Learning labs" value={modules.length} icon={Sparkles} note="Available" tone="navy" />
          <StatCard label="Average completion" value={`${averageProgress}%`} icon={CheckCircle2} note="Overall" tone="emerald" />
          <StatCard label="Practice sessions" value={modules.reduce((sum, item) => sum + (Number(item.lessons) || 0), 0)} icon={PlayCircle} note="Activities" tone="violet" />
          <StatCard label="Kit modules" value={modules.length} icon={Clock} note="Enrolled" tone="amber" />
        </div>

        <Card className="overflow-hidden">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]">
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="emerald">Featured lab</Badge>
                <Badge tone="navy">{featured.category}</Badge>
              </div>
              <h2 className="font-display mt-4 text-xl font-bold fp-text sm:text-2xl">{featured.title}</h2>
              <p className="mt-2 max-w-xl text-sm fp-muted">
                Debug real programs, inspect each step, and learn how to think through errors with confidence.
                This lab combines short lessons with guided exercises.
              </p>
              <div className="mt-4 flex flex-wrap gap-4">
                <MetaItem icon={PlayCircle}>{featured.lessons} activities</MetaItem>
                <MetaItem icon={Clock}>{featured.duration}</MetaItem>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <PrimaryButton icon={ArrowRight} onClick={() => navigate("/StudentDashboard/my-courses")}>
                  Continue lab
                </PrimaryButton>
                <SecondaryButton onClick={() => navigate("/StudentDashboard/progress")}>View analytics</SecondaryButton>
              </div>
            </div>
            <div className="border-t fp-divider p-5 sm:p-7 lg:border-l lg:border-t-0">
              <CourseThumbnail course={{ ...featured, level: "Interactive", title: featured.title }} className="h-44 w-full rounded-2xl" />
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="fp-muted">Lab completion</span>
                  <span className="font-bold text-[#6D28D9]">{featured.progress}%</span>
                </div>
                <ProgressBar value={featured.progress} />
              </div>
            </div>
          </div>
        </Card>

        <div>
          <SectionHeading
            title="Explore learning labs"
            description="Choose a lab and continue at your own pace."
            action={
              <div className="flex gap-2">
                {["All modules", "In progress"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`fp-chip px-3.5 py-2 text-xs ${filter === item ? "fp-chip-active" : ""}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visible.map((module) => {
              const Icon = moduleIcons[module.icon] || Sparkles;
              return (
                <Card key={module.id} className="p-5 transition-shadow hover:shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                      <Icon size={20} />
                    </div>
                    <Badge tone={module.progress === 100 ? "emerald" : "amber"}>
                      {module.progress === 100 ? "Completed" : "Continue"}
                    </Badge>
                  </div>
                  <h3 className="font-display mt-4 text-sm font-bold fp-text">{module.title}</h3>
                  <p className="mt-1 text-xs fp-muted">{module.category}</p>
                  <div className="mt-4 flex items-center justify-between text-[11px] fp-muted">
                    <span>{module.lessons} activities</span>
                    <span>{module.duration}</span>
                  </div>
                  <div className="mt-2"><ProgressBar value={module.progress} /></div>
                  <button
                    type="button"
                    onClick={() => navigate("/StudentDashboard/my-courses")}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#6D28D9]"
                  >
                    Open lab <ArrowRight size={14} />
                  </button>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </PortalPage>
  );
}
