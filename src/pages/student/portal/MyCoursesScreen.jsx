import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Lock,
  PlayCircle,
  Search,
  Star,
  Users,
} from "lucide-react";
import { referenceMaterials as demoReferences } from "./portalData";
import { useLessonCompletion, usePortalCourse, usePortalLearning, usePortalLesson } from "./portalApi";
import {
  Badge,
  Card,
  CourseThumbnail,
  EmptyState,
  FilterGroup,
  LinkButton,
  MetaItem,
  PageHeader,
  PortalPage,
  PrimaryButton,
  ProgressBar,
  SearchField,
  SectionHeading,
  SecondaryButton,
  StatusPill,
} from "./PortalUI";

const filters = [
  { value: "ALL", label: "All courses" },
  { value: "In progress", label: "In progress" },
  { value: "Completed", label: "Completed" },
];

function CourseCard({ course, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(course.id)}
      className="group overflow-hidden rounded-2xl text-left transition-all hover:-translate-y-0.5 hover:shadow-lg fp-card"
    >
      <CourseThumbnail course={course} className="h-36 w-full" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display line-clamp-2 text-sm font-bold fp-text group-hover:text-[#6D28D9]">
            {course.title}
          </p>
          <StatusPill status={course.status} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <MetaItem icon={BookOpen}>{course.level}</MetaItem>
          <MetaItem icon={Clock}>{course.hours}h</MetaItem>
          <MetaItem icon={Star}>{course.rating}</MetaItem>
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="fp-muted">Progress</span>
            <span className="font-bold text-[#6D28D9]">{course.progress}%</span>
          </div>
          <ProgressBar value={course.progress} />
        </div>
      </div>
    </button>
  );
}

function CourseList({ onOpen }) {
  const { courses, isLoading } = usePortalLearning();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const visible = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesFilter = filter === "ALL" || course.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <PageHeader
          eyebrow="Learning library"
          title="My Courses"
          description="Everything you are learning, organized in one focused workspace."
          actions={courses[0] && <PrimaryButton onClick={() => onOpen(courses[0].id)}>Continue learning</PrimaryButton>}
        />

        <Card className="mb-5 p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <SearchField value={search} onChange={setSearch} placeholder="Search your courses" className="lg:w-80" />
            <FilterGroup options={filters} value={filter} onChange={setFilter} />
          </div>
        </Card>

        {visible.length === 0 ? (
          <EmptyState
            icon={Search}
            title={isLoading ? "Loading your courses" : "No courses found"}
            description={isLoading ? "Fetching your latest enrollments and progress." : "Try a different search term or filter."}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visible.map((course) => (
              <CourseCard key={course.id} course={course} onOpen={onOpen} />
            ))}
          </div>
        )}
      </div>
    </PortalPage>
  );
}

function OverviewTab({ course, onLearning }) {
  const outcomes = [
    "Build strong fundamentals with guided lessons",
    "Apply concepts through hands-on exercises",
    "Practice with quizzes and coding challenges",
    "Earn a verified certificate after completion",
  ];
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <Card className="p-5 sm:p-6">
        <SectionHeading title="About this course" description={course.category} />
        <p className="text-sm leading-relaxed fp-muted">
          {course.description || "This course is designed to take you from core concepts to practical application with a clear, structured learning path."}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {outcomes.map((item) => (
            <div key={item} className="flex items-start gap-2.5 rounded-xl fp-soft-card p-3">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#6D28D9]" />
              <p className="text-xs font-medium fp-text">{item}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <PrimaryButton icon={PlayCircle} onClick={onLearning}>Continue learning</PrimaryButton>
          <SecondaryButton>Open discussion</SecondaryButton>
        </div>
      </Card>
      <Card className="p-5">
        <SectionHeading title="Your progress" />
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8B5CF6]/10 text-[#6D28D9]">
            <BookOpen size={22} />
          </div>
          <div>
            <p className="font-display text-2xl font-bold fp-text">{course.progress}%</p>
            <p className="text-xs fp-muted">Overall completion</p>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={course.progress} />
        </div>
        <div className="mt-5 space-y-3 border-t fp-divider pt-4 text-xs">
          <div className="flex justify-between"><span className="fp-muted">Lessons completed</span><span className="font-bold fp-text">{course.completedLessons}/{course.totalLessons}</span></div>
          <div className="flex justify-between"><span className="fp-muted">Learning hours</span><span className="font-bold fp-text">{course.hours}h</span></div>
          <div className="flex justify-between"><span className="fp-muted">Instructor</span><span className="font-bold fp-text">{course.instructor}</span></div>
        </div>
      </Card>
    </div>
  );
}

function CurriculumTab({ modules }) {
  return (
    <Card className="p-5 sm:p-6">
      <SectionHeading title="Course curriculum" description="Complete each module to unlock the next one." />
      <div className="space-y-3">
        {modules.map((module) => (
          <div key={module.id} className="flex flex-wrap items-center gap-3 rounded-xl border fp-divider p-4">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              module.status === "Locked" ? "fp-soft-card fp-muted" : "bg-[#8B5CF6]/10 text-[#6D28D9]"
            }`}>
              {module.status === "Locked" ? <Lock size={17} /> : <BookOpen size={17} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold fp-text">{module.title}</p>
              <p className="mt-0.5 text-xs fp-muted">{module.lessons} lessons · {module.completed} completed · {module.mockTests} quizzes</p>
              <div className="mt-2 max-w-md">
                <ProgressBar value={module.lessons ? (module.completed / module.lessons) * 100 : 0} />
              </div>
            </div>
            <StatusPill status={module.status} />
          </div>
        ))}
      </div>
    </Card>
  );
}

const stripHtml = (value) => String(value || "")
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/\s+/g, " ")
  .trim();

function LearningTab({ course, activeModuleId, activeLessonId, onSelectLesson, onMarkComplete, completedLessonIds, completing }) {
  const { data } = usePortalLesson(activeModuleId, activeLessonId);
  const modules = course.curriculum || [];
  const activeModule = modules.find((module) => String(module.id) === String(activeModuleId)) || modules[0];
  const activeLesson = activeModule?.lessonsData?.find((lesson) => String(lesson.id) === String(activeLessonId))
    || data
    || activeModule?.lessonsData?.[0];
  const lessonContent = stripHtml(activeLesson?.content || activeLesson?.description);
  const isCompleted = activeLesson && completedLessonIds.has(String(activeLesson.id));

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <Card className="overflow-hidden">
        <div className="relative flex h-44 items-center justify-center bg-[#071B33] sm:h-56">
          <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
          <button
            type="button"
            className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#8B5CF6] text-white shadow-xl shadow-violet-950/20 transition-transform hover:scale-105"
            aria-label="Play lesson"
          >
            <PlayCircle size={30} />
          </button>
          <span className="absolute bottom-4 left-4 rounded-full bg-black/40 px-3 py-1 text-[11px] font-semibold text-white">
            {activeModule?.title || "Lesson"}
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">Now learning</p>
              <h3 className="font-display mt-1 text-lg font-bold fp-text">{activeLesson?.title || course.nextLesson}</h3>
            </div>
            <Badge tone="amber">{activeModule?.status || "Available"}</Badge>
          </div>
          <p className="mt-3 text-sm leading-relaxed fp-muted">
            {lessonContent || "Open this lesson to review the guided learning content and examples."}
          </p>
          {activeLesson?.videoUrl && (
            <a href={activeLesson.videoUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-bold text-[#6D28D9]">
              Open lesson video
            </a>
          )}
          {activeLesson?.codeContent && (
            <pre className="mt-4 overflow-x-auto rounded-xl fp-soft-card p-4 font-mono text-xs fp-text">{activeLesson.codeContent}</pre>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <PrimaryButton icon={CheckCircle2} onClick={onMarkComplete} className={isCompleted ? "opacity-80" : ""}>
              {isCompleted ? "Lesson completed" : completing ? "Saving..." : "Mark as complete"}
            </PrimaryButton>
            {activeLesson?.documentUrl && (
              <SecondaryButton icon={FileText} onClick={() => window.open(activeLesson.documentUrl, "_blank", "noopener")}>Open notes</SecondaryButton>
            )}
          </div>
        </div>
      </Card>
      <Card className="p-5">
        <SectionHeading title="Lesson outline" description={course.title} />
        <div className="space-y-2">
          {activeModule?.lessonsData?.map((lesson, index) => (
            <button
              key={lesson.id || index}
              type="button"
              onClick={() => onSelectLesson(activeModule.id, lesson.id)}
              className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors ${
                String(lesson.id) === String(activeLessonId) ? "bg-[#8B5CF6]/10" : "fp-soft-card"
              }`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                completedLessonIds.has(String(lesson.id)) ? "bg-[#8B5CF6] text-white" : "border border-[#334155] text-[#334155]"
              }`}>
                {completedLessonIds.has(String(lesson.id)) ? <CheckCircle2 size={14} /> : index + 1}
              </span>
              <p className="truncate text-xs font-semibold fp-text">{lesson.title || `Lesson ${index + 1}`}</p>
            </button>
          )) || <p className="text-xs fp-muted">No lessons are available for this module yet.</p>}
        </div>
        <div className="mt-5 rounded-xl border fp-divider p-4">
          <p className="text-xs font-bold fp-text">Instructor note</p>
          <p className="mt-1 text-xs fp-muted">
            Pause after each example and try the exercise yourself. Active practice builds recall faster.
          </p>
        </div>
      </Card>
    </div>
  );
}

function ReferencesTab({ materials }) {
  return (
    <Card className="p-5 sm:p-6">
      <SectionHeading title="Reference materials" description="Downloadable resources for this course." />
      <div className="grid gap-3 sm:grid-cols-2">
        {materials.map((item) => (
          <div key={item.id} className="flex items-center gap-3 rounded-xl border fp-divider p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
              <FileText size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold fp-text">{item.title}</p>
              <p className="mt-0.5 text-[11px] fp-muted">{item.module} · {item.type} · {item.size}</p>
            </div>
            <button
              type="button"
              onClick={() => item.url ? window.open(item.url, "_blank", "noopener") : toast("This resource will be available soon.")}
              className="rounded-lg p-2 fp-muted transition-colors hover:text-[#6D28D9]"
              aria-label={`Download ${item.title}`}
            >
              <Download size={17} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function MyCoursesScreen({ courseId, view, moduleId, lessonId }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Overview");
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [completedLessonIds, setCompletedLessonIds] = useState(() => new Set());
  const completion = useLessonCompletion();
  const { data: course, isLoading } = usePortalCourse(courseId);

  const firstLesson = useMemo(() => {
    const module = course?.curriculum?.find((item) => item.status !== "Locked" && item.lessonsData?.length)
      || course?.curriculum?.find((item) => item.lessonsData?.length);
    return { moduleId: module?.id, lessonId: module?.lessonsData?.[0]?.id };
  }, [course]);

  useEffect(() => {
    if (view === "learning") setTab("Learning");
    else if (view === "references") setTab("References");
    else setTab("Overview");
  }, [courseId, view]);

  useEffect(() => {
    setActiveModuleId(moduleId || firstLesson.moduleId);
    setActiveLessonId(lessonId || firstLesson.lessonId);
  }, [courseId, moduleId, lessonId, firstLesson.moduleId, firstLesson.lessonId]);

  useEffect(() => {
    setCompletedLessonIds(new Set());
  }, [courseId]);

  if (!courseId) {
    return <CourseList onOpen={(id) => navigate(`/StudentDashboard/my-courses/${id}`)} />;
  }

  if (!course) {
    return (
      <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
        <EmptyState
          icon={BookOpen}
          title={isLoading ? "Loading course" : "Course not found"}
          description={isLoading ? "Fetching your course details and progress." : "This course is not available in your workspace."}
          action={<PrimaryButton onClick={() => navigate("/StudentDashboard/my-courses")}>Back to my courses</PrimaryButton>}
        />
      </PortalPage>
    );
  }

  const tabs = ["Overview", "Curriculum", "Learning", "References"];
  const materials = course.referenceMaterials?.length ? course.referenceMaterials : demoReferences;

  const selectLesson = (nextModuleId, nextLessonId) => {
    setActiveModuleId(nextModuleId);
    setActiveLessonId(nextLessonId);
  };

  const markComplete = async () => {
    if (!activeLessonId) return;
    try {
      await completion.mutateAsync({ lessonId: activeLessonId, completed: true });
      toast.success("Lesson marked as complete.");
    } catch {
      toast.error("Could not update lesson progress right now.");
    }
    setCompletedLessonIds((current) => new Set(current).add(String(activeLessonId)));
  };

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <LinkButton onClick={() => navigate("/StudentDashboard/my-courses")} tone="muted">
          <ArrowLeft size={14} className="mr-1" />
          Back to my courses
        </LinkButton>

        <Card className="overflow-hidden">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="emerald">{course.category}</Badge>
                <Badge tone="navy">{course.level}</Badge>
                <StatusPill status={course.status} />
              </div>
              <h1 className="font-display mt-4 text-2xl font-bold fp-text sm:text-3xl">{course.title}</h1>
              <p className="mt-2 max-w-xl text-sm fp-muted">
                {course.description || "A structured learning path with lessons, practice, quizzes and certified progress tracking."}
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <MetaItem icon={BookOpen}>{course.totalLessons} lessons</MetaItem>
                <MetaItem icon={Clock}>{course.hours} learning hours</MetaItem>
                <MetaItem icon={Users}>{course.instructor}</MetaItem>
                <MetaItem icon={Star}>{course.rating} rating</MetaItem>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <PrimaryButton icon={PlayCircle} onClick={() => setTab("Learning")}>Continue learning</PrimaryButton>
                <SecondaryButton onClick={() => setTab("Curriculum")}>View curriculum</SecondaryButton>
              </div>
            </div>
            <div className="border-t fp-divider p-5 sm:p-7 lg:border-l lg:border-t-0">
              <CourseThumbnail course={course} className="h-44 w-full rounded-2xl" />
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="fp-muted">Course progress</span>
                  <span className="font-bold text-[#6D28D9]">{course.progress}%</span>
                </div>
                <ProgressBar value={course.progress} />
              </div>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`fp-chip px-4 py-2 text-xs ${tab === item ? "fp-chip-active" : ""}`}
            >
              {item}
            </button>
          ))}
        </div>

        {tab === "Overview" && <OverviewTab course={course} onLearning={() => setTab("Learning")} />}
        {tab === "Curriculum" && <CurriculumTab modules={course.curriculum || []} />}
        {tab === "Learning" && (
          <LearningTab
            course={course}
            activeModuleId={activeModuleId}
            activeLessonId={activeLessonId}
            onSelectLesson={selectLesson}
            onMarkComplete={markComplete}
            completedLessonIds={completedLessonIds}
            completing={completion.isPending}
          />
        )}
        {tab === "References" && <ReferencesTab materials={materials} />}
      </div>
    </PortalPage>
  );
}
