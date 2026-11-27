import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  PlayCircle,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { usePortalLearning } from "./portalApi";
import {
  ActivityIcon,
  Badge,
  Card,
  CourseThumbnail,
  IconBubble,
  LinkButton,
  PortalPage,
  PrimaryButton,
  ProgressBar,
  ProgressRing,
  SecondaryButton,
  SectionHeading,
  StatCard,
} from "./PortalUI";

const achievementIcons = {
  flame: Flame,
  zap: Zap,
  code: Sparkles,
  trophy: Trophy,
};

const achievementIconStyles = [
  { variant: "solid", shape: "circle", filled: true },
  { variant: "soft", shape: "soft", filled: true },
  { variant: "outline", shape: "rounded", filled: false },
  { variant: "solid", shape: "square", filled: true },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courses, stats, activities, achievements, schedule, dashboard } = usePortalLearning();
  const firstName = dashboard?.firstName || user?.firstName || (user?.name ? user.name.split(" ")[0] : "Student");
  const continueCourse = courses.find((course) => course.status === "In progress") || courses[0];

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <section className="fp-navy-panel relative overflow-hidden rounded-2xl p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" />
          <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-emerald-200">
                  {greeting()}, {firstName}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-200">
                  <Flame size={13} className="text-amber-300" />
                  {stats.currentStreak}-day learning streak
                </span>
              </div>
              <h1 className="font-display max-w-2xl text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
                Your learning journey is moving forward.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                Pick up where you left off, track your progress, and keep building skills that move you closer to your goals.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/StudentDashboard/my-courses")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#A78BFA]"
                >
                  Explore My Courses
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/StudentDashboard/progress")}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#8B5CF6]/40 bg-white/10 px-5 py-2.5 text-sm font-bold text-[#DDD6FE] transition-colors hover:bg-[#8B5CF6]/20"
                >
                  View Progress
                </button>
              </div>
            </div>
            <Card className="flex items-center gap-4 p-4 shadow-none sm:min-w-[260px]">
              <ProgressRing value={stats.overallProgress} size={104} label="Overall" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider fp-muted">Overall progress</p>
                <p className="font-display mt-1 text-lg font-bold fp-text">Strong momentum</p>
                <p className="mt-1 text-xs fp-muted">+8% from last month</p>
              </div>
            </Card>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Enrolled Courses" value={stats.enrolledCourses} icon={BookOpen} note="Active" tone="navy" iconShape="soft" iconVariant="solid" />
          <StatCard label="Completed Lessons" value={stats.completedLessons} icon={CheckCircle2} note="This term" tone="emerald" iconShape="circle" iconVariant="soft" />
          <StatCard label="Learning Hours" value={`${stats.learningHours}h`} icon={Clock} note="+6.5h week" tone="amber" iconShape="square" iconVariant="outline" />
          <StatCard label="Certificates Earned" value={stats.certificatesEarned} icon={Award} note="Verified" tone="violet" iconShape="soft" iconVariant="soft" iconFilled />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
          <div className="space-y-5">
            <Card className="overflow-hidden p-5 sm:p-6">
              <SectionHeading
                title="Continue Learning"
                description="Resume your most recent course"
                action={<Badge tone="emerald">Recommended next</Badge>}
              />
              <div className="flex flex-col gap-5 sm:flex-row">
                <CourseThumbnail course={continueCourse} className="h-40 w-full shrink-0 rounded-2xl sm:h-36 sm:w-56" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="navy">{continueCourse.category}</Badge>
                    <Badge tone="emerald">In progress</Badge>
                  </div>
                  <h3 className="font-display mt-3 text-lg font-bold fp-text">{continueCourse.title}</h3>
                  <p className="mt-1 text-xs fp-muted">
                    Next lesson: <span className="font-semibold fp-text">{continueCourse.nextLesson}</span>
                  </p>
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="fp-muted">Course completion</span>
                      <span className="font-bold text-[#6D28D9]">{continueCourse.progress}%</span>
                    </div>
                    <ProgressBar value={continueCourse.progress} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <PrimaryButton icon={PlayCircle} onClick={() => navigate(`/StudentDashboard/my-courses/${continueCourse.id}`)}>
                      Continue Learning
                    </PrimaryButton>
                    <SecondaryButton onClick={() => navigate(`/StudentDashboard/my-courses/${continueCourse.id}`)}>
                      Course Details
                    </SecondaryButton>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <SectionHeading
                title="My Courses"
                description="Your active enrollment overview"
                action={<LinkButton onClick={() => navigate("/StudentDashboard/my-courses")}>View all courses</LinkButton>}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {courses.slice(0, 4).map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => navigate(`/StudentDashboard/my-courses/${course.id}`)}
                    className="group overflow-hidden rounded-2xl border fp-divider text-left transition-all hover:-translate-y-0.5 hover:border-[#8B5CF6] hover:shadow-lg"
                  >
                    <CourseThumbnail course={course} className="h-28 w-full" />
                    <div className="p-4">
                      <p className="font-display line-clamp-1 text-sm font-bold fp-text group-hover:text-[#6D28D9]">
                        {course.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] fp-muted">
                        <span>{course.completedLessons}/{course.totalLessons} lessons</span>
                        <span className="font-bold text-[#6D28D9]">{course.progress}%</span>
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={course.progress} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeading title="Recent Learning Activity" description="Your latest milestones" />
              <div className="relative space-y-4 pl-2">
                <div className="absolute bottom-3 left-[19px] top-3 w-px fp-divider" />
                {activities.slice(0, 4).map((item) => (
                  <div key={item.id} className="relative flex gap-3">
                    <ActivityIcon type={item.type} />
                    <div className="min-w-0 flex-1 pb-1">
                      <p className="text-xs font-bold fp-text">{item.title}</p>
                      <p className="mt-0.5 truncate text-xs fp-muted">{item.detail}</p>
                      <p className="mt-1 text-[10px] fp-muted">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading
                title="Achievements & Badges"
                action={<LinkButton onClick={() => navigate("/StudentDashboard/certifications")}>View all</LinkButton>}
              />
              <div className="grid grid-cols-2 gap-3">
                {achievements.slice(0, 4).map((item, index) => {
                  const Icon = achievementIcons[item.icon] || Trophy;
                  const iconStyle = achievementIconStyles[index % achievementIconStyles.length];
                  return (
                    <div key={item.id} className="rounded-2xl fp-soft-card p-3">
                      <IconBubble
                        icon={Icon}
                        tone={item.tone}
                        variant={iconStyle.variant}
                        shape={iconStyle.shape}
                        filled={iconStyle.filled}
                        size={17}
                        boxSize={38}
                        className="mb-3"
                      />
                      <p className="text-xs font-bold fp-text">{item.title}</p>
                      <p className="mt-0.5 text-[10px] fp-muted">{item.detail}</p>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading
                title="Upcoming Schedule"
                action={<span className="text-[11px] font-semibold fp-muted">Next 7 days</span>}
              />
              <div className="space-y-3">
                {schedule.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-xl fp-soft-card p-3">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9] dark:text-violet-300">
                      <span className="font-display text-sm font-bold">{item.day}</span>
                      <span className="text-[9px] font-bold">{item.month}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold fp-text">{item.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] fp-muted">
                        <Clock size={10} /> {item.time}
                      </p>
                    </div>
                    <Badge tone={item.type === "Live" ? "emerald" : "navy"}>{item.type}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <section className="fp-navy-panel relative overflow-hidden rounded-2xl p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-[#8B5CF6]/15 blur-3xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <IconBubble icon={Target} variant="glass" shape="soft" size={20} boxSize={44} filled />
              <div>
                <p className="font-display text-base font-bold text-white">Small steps create big results.</p>
                <p className="mt-1 text-xs text-slate-300">
                  Complete one lesson today to keep your streak alive and stay on track.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/StudentDashboard/my-courses/${continueCourse.id}`)}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#A78BFA]"
            >
              <TrendingUp size={16} />
              Keep Learning
            </button>
          </div>
        </section>
      </div>
    </PortalPage>
  );
}
