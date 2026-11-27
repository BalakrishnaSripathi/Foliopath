import {
  Activity,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
} from "lucide-react";
import { usePortalProgress } from "./portalApi";
import {
  Badge,
  Card,
  PageHeader,
  PortalPage,
  ProgressBar,
  SectionHeading,
  StatCard,
} from "./PortalUI";

export default function ProgressAnalyticsScreen() {
  const { courses, stats, weeklyActivity, skillProgress } = usePortalProgress();
  const maxHours = Math.max(...weeklyActivity.map((item) => Number(item.hours) || 0), 1);
  const weeklyTotal = weeklyActivity.reduce((sum, item) => sum + Number(item.hours) || 0, 0);
  const completedCourses = courses.filter((course) => course.status === "Completed" || course.progress === 100).length;

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Analytics"
          title="Student Progress"
          description="A clear view of your consistency, skill growth, and course completion."
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Overall progress" value={`${stats.overallProgress}%`} icon={TrendingUp} note="Overall" tone="emerald" />
          <StatCard label="Learning streak" value={`${stats.currentStreak} days`} icon={Activity} note="Current" tone="amber" />
          <StatCard label="Learning hours" value={`${stats.learningHours}h`} icon={Clock} note="Recorded" tone="violet" />
          <StatCard label="Courses completed" value={completedCourses} icon={Award} note="Verified" tone="navy" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
          <Card className="p-5 sm:p-6">
            <SectionHeading
              title="Weekly learning activity"
              description="Hours spent learning each day this week"
              action={<Badge tone="emerald">{weeklyTotal.toFixed(1)} hours total</Badge>}
            />
            <div className="mt-6 flex h-64 items-end gap-3 sm:gap-5">
              {weeklyActivity.map((item) => (
                <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[10px] font-bold fp-muted">{item.hours}h</span>
                  <div
                    className="w-full max-w-12 rounded-t-xl bg-[#8B5CF6] transition-all"
                    style={{ height: `${(item.hours / maxHours) * 100}%`, opacity: 0.55 + (item.hours / maxHours) * 0.45 }}
                  />
                  <span className="text-[11px] font-semibold fp-muted">{item.day}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionHeading title="Skill mastery" description="Based on quizzes and practice results" />
            <div className="space-y-4">
              {skillProgress.map((skill) => (
                <div key={skill.name}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold fp-text">{skill.name}</span>
                    <span className="font-bold text-[#6D28D9]">{skill.value}%</span>
                  </div>
                  <ProgressBar value={skill.value} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
          <Card className="overflow-hidden">
            <div className="p-5 sm:p-6">
              <SectionHeading title="Course progress" description="Completion across your enrolled courses" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-y fp-divider fp-muted">
                    <th className="px-5 py-3 font-bold">Course</th>
                    <th className="px-3 py-3 font-bold">Lessons</th>
                    <th className="px-3 py-3 font-bold">Progress</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id} className="border-b fp-divider last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-bold fp-text">{course.title}</p>
                        <p className="mt-0.5 fp-muted">{course.category}</p>
                      </td>
                      <td className="px-3 py-3 fp-muted">{course.completedLessons}/{course.totalLessons}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24"><ProgressBar value={course.progress} /></div>
                          <span className="font-bold text-[#6D28D9]">{course.progress}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3"><Badge tone={course.status === "Completed" ? "emerald" : "amber"}>{course.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="p-5 sm:p-6">
              <SectionHeading title="Monthly goals" description="September 2026" />
              <div className="space-y-4">
                {[
                  { label: "Learn 20 hours", value: 78, icon: Clock },
                  { label: "Complete 2 courses", value: 100, icon: BookOpen },
                  { label: "Solve 15 coding problems", value: 60, icon: CheckCircle2 },
                  { label: "Pass 3 quizzes", value: 67, icon: Target },
                ].map((goal) => {
                  const Icon = goal.icon;
                  return (
                    <div key={goal.label} className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="font-semibold fp-text">{goal.label}</span>
                          <span className="font-bold fp-muted">{goal.value}%</span>
                        </div>
                        <ProgressBar value={goal.value} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold fp-text">Consistency is your strength</p>
                  <p className="mt-1 text-xs fp-muted">
                    You have learned for 12 of the last 14 days. Keep the rhythm going.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PortalPage>
  );
}
