import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../../lib/queryClient";
import {
  getMyEnrollments,
  getEnrollment,
  getMyModuleProgress,
  getCourseModuleProgress,
  markLessonCompleted,
  markLessonIncomplete,
} from "../../../api/enrollmentService";
import {
  getPublishedCourses,
  getCourseById,
  getModules,
  getLessons,
  getLesson,
} from "../../../api/courseService";
import { getMyEnrolledKits, getKitModules } from "../../../api/interviewKitService";
import {
  getProgrammingQuestions,
  getProgrammingQuestionAccess,
  getProgrammingQuestion,
} from "../../../api/programmingQuestionService";
import { OPTION_LABELS, getMockTest, getMockTests, getMyMockTestAttempt } from "../../../api/mockTestService";
import { getStudentDashboard, getStudentProfile, updateStudentProfile } from "../../../api/studentService";
import { getMyInvoices } from "../../../api/invoiceService";
import { getMyOrders } from "../../../api/orderService";
import {
  activities,
  achievements,
  certificates,
  codingQuestions,
  courses as demoCourses,
  curriculum as demoCurriculum,
  dashboardStats,
  interactiveModules,
  invoices as demoInvoices,
  notifications as demoNotifications,
  portalProfile,
  quizzes as demoQuizzes,
  referenceMaterials,
  schedule,
  skillProgress,
  weeklyActivity,
} from "./portalData";

const GRADIENTS = [
  "from-[#0B2545] to-[#134E4A]",
  "from-[#123457] to-[#0E7490]",
  "from-[#1E1B4B] to-[#4338CA]",
  "from-[#064E3B] to-[#00A86B]",
  "from-[#4A2B0F] to-[#B45309]",
  "from-[#3F1D38] to-[#BE185D]",
];

const queryOptions = {
  retry: false,
  refetchOnWindowFocus: false,
  staleTime: 30_000,
};

export function asArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.content)) return value.content;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}

const asNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const titleCase = (value) => {
  const text = String(value || "").replace(/_/g, " ").toLowerCase();
  return text.replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const prettyStatus = (value) => {
  const normalized = String(value || "").toUpperCase();
  if (normalized === "IN_PROGRESS") return "In progress";
  if (normalized === "NOT_ATTEMPTED") return "Not attempted";
  if (normalized === "OPEN") return "Available";
  return titleCase(value);
};

const iconForTitle = (title = "") => {
  const text = title.toLowerCase();
  if (text.includes("sql") || text.includes("data")) return "database";
  if (text.includes("java") || text.includes("python") || text.includes("coding")) return "code";
  if (text.includes("front") || text.includes("css") || text.includes("web")) return "layout";
  if (text.includes("interview") || text.includes("career")) return "briefcase";
  if (text.includes("git")) return "git";
  return "layers";
};

const gradientFor = (index) => GRADIENTS[asNumber(index, 0) % GRADIENTS.length];

const money = (amount, currency = "INR") => {
  const value = asNumber(amount, 0);
  const symbol = currency === "INR" ? "₹" : `${currency} `;
  return `${symbol}${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

const firstValue = (source, keys, fallback = "") => {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null && source[key] !== "") return source[key];
  }
  return fallback;
};

export function mapCourse(raw = {}, index = 0, enrollment = {}) {
  const course = { ...raw, ...(raw.course || {}) };
  const progress = asNumber(
    firstValue(enrollment, ["progressPercentage", "progressPercent", "progress"], firstValue(course, ["progressPercentage", "progress"], 0)),
    0
  );
  return {
    id: String(firstValue(course, ["id", "courseId"], firstValue(enrollment, ["courseId", "course_id"], "course"))),
    title: firstValue(course, ["title", "courseName", "name"], "Untitled course"),
    category: firstValue(course, ["category", "shortDescription", "slug"], "Learning"),
    description: firstValue(course, ["description"], ""),
    level: prettyStatus(firstValue(course, ["level", "difficulty"], "BEGINNER")),
    progress: Math.max(0, Math.min(100, progress)),
    completedLessons: asNumber(firstValue(enrollment, ["completedLessons"], firstValue(course, ["completedLessons"], 0)), 0),
    totalLessons: asNumber(firstValue(course, ["totalLessons", "lessonCount", "moduleCount", "modulesCount"], 0), 0),
    hours: asNumber(firstValue(course, ["learningHours", "totalHours", "hours"], 0), 0),
    status: prettyStatus(firstValue(enrollment, ["enrollmentStatus", "status"], firstValue(course, ["status"], "ENROLLED"))),
    instructor: firstValue(course, ["instructorName", "instructor", "faculty"], "Foliopath Faculty"),
    nextLesson: firstValue(enrollment, ["nextLessonTitle", "nextLesson"], "Continue course"),
    thumbnailUrl: firstValue(course, ["thumbnailUrl", "imageUrl"], ""),
    gradient: gradientFor(index),
    icon: iconForTitle(firstValue(course, ["title", "name"], "")),
    rating: asNumber(firstValue(course, ["rating"], 4.8), 4.8),
  };
}

function mapProgram(raw = {}, index = 0) {
  return {
    id: firstValue(raw, ["id"], index + 1),
    code: firstValue(raw, ["questionCode", "code"], `FP-Q${101 + index}`),
    title: firstValue(raw, ["title"], "Coding challenge"),
    difficulty: prettyStatus(firstValue(raw, ["difficulty"], "MEDIUM")),
    status: prettyStatus(firstValue(raw, ["studentStatus", "status"], "NOT_ATTEMPTED")),
    language: asArray(raw.allowedLanguages)[0] || "PYTHON",
    points: asNumber(raw.points, 10),
    acceptance: raw.acceptance || "—",
    problemStatement: firstValue(raw, ["problemStatement", "description"], ""),
    inputFormat: firstValue(raw, ["inputFormat"], ""),
    outputFormat: firstValue(raw, ["outputFormat"], ""),
    constraints: firstValue(raw, ["constraints"], ""),
    sampleInput: firstValue(raw, ["sampleInput"], ""),
    sampleOutput: firstValue(raw, ["sampleOutput"], ""),
    allowedLanguages: asArray(raw.allowedLanguages),
    testCases: asArray(raw.testCases),
  };
}

function mapInvoice(raw = {}, index = 0) {
  return {
    id: firstValue(raw, ["id"], index + 1),
    number: firstValue(raw, ["invoiceNumber"], `FP360/INV/${index + 1}`),
    title: firstValue(raw, ["courseName", "kitName", "description"], "Course purchase"),
    date: raw.invoiceDate ? new Date(raw.invoiceDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—",
    amount: money(firstValue(raw, ["totalAmount", "amount"], 0), raw.currency),
    gst: money(firstValue(raw, ["gstAmount", "taxAmount", "gst"], 0), raw.currency),
    amountValue: asNumber(firstValue(raw, ["totalAmount", "amount"], 0), 0),
    gstValue: asNumber(firstValue(raw, ["gstAmount", "taxAmount", "gst"], 0), 0),
    status: prettyStatus(firstValue(raw, ["paymentStatus", "status"], "PAID")),
    method: prettyStatus(firstValue(raw, ["paymentMethod"], "Payment")),
    raw,
  };
}

function mapOrder(raw = {}, index = 0) {
  const items = asArray(raw.items);
  const title = items.length === 1
    ? firstValue(items[0], ["courseTitle", "kitName"], "Course purchase")
    : `${items.length} learning items`;
  return {
    id: firstValue(raw, ["id", "orderId"], index + 1),
    number: firstValue(raw, ["orderNumber"], `FP360/ORD/${index + 1}`),
    title,
    date: raw.createdAt || raw.orderDate ? new Date(firstValue(raw, ["createdAt", "orderDate"])).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—",
    amount: money(firstValue(raw, ["finalAmount", "totalAmount", "amount"], 0), raw.currency),
    gst: money(firstValue(raw, ["taxAmount", "gstAmount", "gst"], 0), raw.currency),
    amountValue: asNumber(firstValue(raw, ["finalAmount", "totalAmount", "amount"], 0), 0),
    gstValue: asNumber(firstValue(raw, ["taxAmount", "gstAmount", "gst"], 0), 0),
    status: prettyStatus(firstValue(raw, ["status", "paymentStatus"], "PAID")),
    method: prettyStatus(firstValue(raw, ["paymentMethod"], "Payment")),
    raw,
  };
}

export function usePortalLearning() {
  const enrollmentsQuery = useQuery({
    queryKey: [...queryKeys.enrollments, "portal"],
    queryFn: async () => asArray((await getMyEnrollments()).data),
    ...queryOptions,
  });
  const coursesQuery = useQuery({
    queryKey: ["portal", "published-courses"],
    queryFn: async () => asArray((await getPublishedCourses()).data),
    ...queryOptions,
  });
  const kitsQuery = useQuery({
    queryKey: ["portal", "enrolled-kits"],
    queryFn: async () => asArray((await getMyEnrolledKits()).data),
    ...queryOptions,
  });
  const dashboardQuery = useQuery({
    queryKey: ["portal", "dashboard"],
    queryFn: async () => {
      try {
        return (await getStudentDashboard()).data || null;
      } catch {
        return null;
      }
    },
    ...queryOptions,
  });

  const enrollments = useMemo(
    () => enrollmentsQuery.data?.filter((item) => item?.enrollmentStatus !== "DROPPED") || [],
    [enrollmentsQuery.data]
  );
  const published = useMemo(() => coursesQuery.data || [], [coursesQuery.data]);
  const enrolledKits = useMemo(() => kitsQuery.data || [], [kitsQuery.data]);
  const dashboard = dashboardQuery.data || null;

  const courses = useMemo(() => {
    if (enrollments.length === 0) return demoCourses;
    return enrollments.map((enrollment, index) => {
      const match = published.find((course) => String(course.id) === String(enrollment.courseId));
      return mapCourse(match || enrollment, index, enrollment);
    });
  }, [enrollments, published]);

  const availableCourses = useMemo(() => {
    if (published.length === 0) return demoCourses;
    return published.map((course, index) => mapCourse(course, index));
  }, [published]);

  const stats = useMemo(() => {
    const completedLessons = asNumber(
      firstValue(dashboard, ["completedLessons", "lessonsCompleted"], 0),
      courses.reduce((sum, course) => sum + course.completedLessons, 0)
    );
    const learningHours = asNumber(
      firstValue(dashboard, ["learningHours", "totalLearningHours", "hoursLearned"], 0),
      courses.reduce((sum, course) => sum + course.hours, 0)
    );
    const overallProgress = asNumber(
      firstValue(dashboard, ["overallProgress", "progressPercentage"], 0),
      courses.length ? Math.round(courses.reduce((sum, course) => sum + course.progress, 0) / courses.length) : 0
    );
    return {
      overallProgress: Math.max(0, Math.min(100, overallProgress)),
      enrolledCourses: asNumber(firstValue(dashboard, ["enrolledCourses", "courseCount"], courses.length), courses.length),
      completedLessons,
      learningHours,
      certificatesEarned: asNumber(
        firstValue(dashboard, ["certificatesEarned", "certificateCount"], courses.filter((course) => course.progress === 100 || course.status === "Completed").length),
        courses.filter((course) => course.progress === 100 || course.status === "Completed").length
      ),
      currentStreak: asNumber(firstValue(dashboard, ["currentStreak", "streak"], dashboardStats.currentStreak), dashboardStats.currentStreak),
    };
  }, [dashboard, courses]);

  return {
    enrollments,
    published,
    enrolledKits,
    courses,
    availableCourses,
    dashboard,
    stats,
    activities: asArray(firstValue(dashboard, ["recentActivities", "activities"], activities)),
    achievements: asArray(firstValue(dashboard, ["achievements", "badges"], achievements)),
    schedule: asArray(firstValue(dashboard, ["upcomingSchedule", "schedule"], schedule)),
    isLoading: enrollmentsQuery.isLoading || coursesQuery.isLoading || kitsQuery.isLoading,
    isError: enrollmentsQuery.isError || coursesQuery.isError || kitsQuery.isError,
    refetch: () => Promise.all([enrollmentsQuery.refetch(), coursesQuery.refetch(), kitsQuery.refetch(), dashboardQuery.refetch()]),
  };
}

export function usePortalCourse(courseId) {
  const learning = usePortalLearning();
  const query = useQuery({
    queryKey: ["portal", "course-detail", courseId],
    enabled: Boolean(courseId),
    queryFn: async () => {
      const [courseResult, modulesResult, enrollmentResult, progressResult] = await Promise.allSettled([
        getCourseById(courseId),
        getModules(courseId),
        getEnrollment(courseId),
        getCourseModuleProgress(courseId),
      ]);
      const course = courseResult.status === "fulfilled" ? courseResult.value.data : null;
      const modules = asArray(modulesResult.status === "fulfilled" ? modulesResult.value.data : []);
      const enrollment = enrollmentResult.status === "fulfilled" ? enrollmentResult.value.data : null;
      const progress = progressResult.status === "fulfilled" ? progressResult.value.data : null;
      const moduleProgress = asArray(progress?.modules);
      const detailResults = await Promise.all(modules.map(async (module) => {
        const [lessonsResult, testsResult] = await Promise.allSettled([
          getLessons(module.id),
          getMockTests(module.id),
        ]);
        return {
          moduleId: module.id,
          lessons: asArray(lessonsResult.status === "fulfilled" ? lessonsResult.value.data : []),
          mockTests: asArray(testsResult.status === "fulfilled" ? testsResult.value.data : []),
        };
      }));
      if (!course && modules.length === 0) return null;
      return {
        course,
        modules,
        enrollment,
        progress,
        moduleProgress,
        lessonsByModule: Object.fromEntries(detailResults.map((item) => [item.moduleId, item.lessons])),
        mockTestsByModule: Object.fromEntries(detailResults.map((item) => [item.moduleId, item.mockTests])),
      };
    },
    ...queryOptions,
  });

  const data = useMemo(() => {
    if (!query.data) {
      const fallback = learning.availableCourses.find((item) => item.id === String(courseId))
        || learning.courses.find((item) => item.id === String(courseId));
      return fallback ? { ...fallback, curriculum: demoCurriculum } : null;
    }
    const statusById = Object.fromEntries(query.data.moduleProgress.map((item) => [String(item.moduleId), String(item.status || "").toUpperCase()]));
    const curriculum = query.data.modules.map((module, index) => {
      const lessons = query.data.lessonsByModule[module.id] || [];
      const tests = query.data.mockTestsByModule[module.id] || [];
      const status = statusById[String(module.id)] || "LOCKED";
      const total = asNumber(module.totalLessons || module.lessonCount, lessons.length);
      const completed = status === "COMPLETED" ? total : asNumber(module.completedLessons, 0);
      return {
        id: module.id || index + 1,
        title: module.title || `Module ${index + 1}`,
        lessons: total,
        completed,
        mockTests: tests.length,
        status: status === "COMPLETED" ? "Completed" : status === "LOCKED" ? "Locked" : status === "OPEN" ? "Available" : prettyStatus(status),
        lessonsData: lessons,
      };
    });
    const CourseBase = learning.courses.find((item) => item.id === String(query.data.course?.id || query.data.enrollment?.courseId));
    const mappedCourse = query.data.course
      ? mapCourse(query.data.course, 0, query.data.enrollment || {})
      : CourseBase || demoCourses[0];
    const totalLessons = curriculum.reduce((sum, module) => sum + module.lessons, 0);
    const documents = curriculum.flatMap((module) => module.lessonsData)
      .filter((lesson) => lesson?.documentUrl)
      .map((lesson, index) => ({
        id: lesson.id || index + 1,
        title: lesson.title || "Reference document",
        type: (lesson.documentUrl.split(".").pop() || "FILE").toUpperCase().slice(0, 4),
        size: "—",
        module: "Course material",
        url: lesson.documentUrl,
      }));
    return {
      ...mappedCourse,
      totalLessons: totalLessons || mappedCourse.totalLessons,
      curriculum,
      referenceMaterials: documents.length ? documents : referenceMaterials,
    };
  }, [query.data, learning.availableCourses, learning.courses, courseId]);

  return { ...query, data, learning };
}

export function usePortalLesson(moduleId, lessonId) {
  return useQuery({
    queryKey: ["portal", "lesson", moduleId, lessonId],
    enabled: Boolean(moduleId && lessonId),
    queryFn: async () => (await getLesson(moduleId, lessonId)).data,
    ...queryOptions,
  });
}

export function useLessonCompletion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, completed }) =>
      completed ? markLessonCompleted(lessonId) : markLessonIncomplete(lessonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portal", "course-detail"] });
      queryClient.invalidateQueries({ queryKey: ["portal", "progress"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments });
    },
  });
}

export function usePortalCoding() {
  const accessQuery = useQuery({
    queryKey: ["portal", "programming-access"],
    queryFn: async () => (await getProgrammingQuestionAccess()).data,
    ...queryOptions,
  });
  const questionsQuery = useQuery({
    queryKey: ["portal", "programming-questions"],
    enabled: accessQuery.data?.hasAccess !== false,
    queryFn: async () => asArray((await getProgrammingQuestions()).data),
    ...queryOptions,
  });
  const questions = useMemo(() => {
    const list = questionsQuery.data || [];
    return list.length ? list.map(mapProgram) : codingQuestions;
  }, [questionsQuery.data]);

  return {
    questions,
    locked: accessQuery.data?.hasAccess === false,
    message: accessQuery.data?.message,
    counts: {
      solved: questions.filter((item) => item.status === "Solved").length,
      attempted: questions.filter((item) => item.status === "Attempted").length,
    },
    isLoading: accessQuery.isLoading || questionsQuery.isLoading,
    refetch: questionsQuery.refetch,
  };
}

export function usePortalQuestion(questionId) {
  return useQuery({
    queryKey: ["portal", "programming-question", questionId],
    enabled: Boolean(questionId),
    queryFn: async () => {
      const { data } = await getProgrammingQuestion(questionId);
      return mapProgram(data, 0);
    },
    ...queryOptions,
  });
}

export function usePortalQuizzes() {
  const learning = usePortalLearning();
  const enrollmentKey = learning.enrollments.map((item) => item.courseId).join(",");
  const query = useQuery({
    queryKey: ["portal", "quizzes", enrollmentKey],
    enabled: learning.enrollments.length > 0,
    queryFn: async () => {
      const results = await Promise.all(learning.enrollments.map(async (enrollment) => {
        const modules = asArray((await getModules(enrollment.courseId).catch(() => ({ data: [] }))).data);
        return Promise.all(modules.map(async (module) => {
          const tests = asArray((await getMockTests(module.id).catch(() => ({ data: [] }))).data);
          return Promise.all(tests.map(async (test, index) => {
            const attempt = await getMyMockTestAttempt(test.id).catch(() => null);
            const result = attempt?.data || null;
            return {
              id: test.id,
              title: test.title || `Quiz ${index + 1}`,
              course: firstValue(test, ["courseTitle", "courseName"], `Course ${enrollment.courseId}`),
              questions: asArray(test.questions).length,
              score: result ? `${asNumber(result.score, 0)}/${asNumber(result.total, asArray(test.questions).length)}` : "—",
              status: result ? (result.passed ? "Passed" : "Attempted") : "Not started",
              date: result?.submittedAt ? new Date(result.submittedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Available now",
            };
          }));
        }));
      }));
      return results.flat(3);
    },
    ...queryOptions,
  });

  return {
    quizzes: query.data?.length ? query.data : demoQuizzes,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}

export function usePortalQuiz(mockTestId) {
  return useQuery({
    queryKey: ["portal", "quiz", mockTestId],
    enabled: Boolean(mockTestId),
    queryFn: async () => {
      const { data } = await getMockTest(mockTestId);
      const questions = asArray(data?.questions).map((question, index) => ({
        id: question.id || question.questionCode || index + 1,
        type: question.questionType === "CODE" ? "Code" : "Multiple choice",
        text: firstValue(question, ["questionText", "title"], `Question ${index + 1}`),
        codeContent: firstValue(question, ["codeContent"], ""),
        codeLanguage: firstValue(question, ["codeLanguage"], ""),
        options: asArray(question.options).map((option) => ({
          label: firstValue(option, ["label"], OPTION_LABELS[index % OPTION_LABELS.length] || "A"),
          text: firstValue(option, ["text"], ""),
        })),
      }));
      return {
        id: mockTestId,
        title: firstValue(data, ["title"], "Mock test"),
        description: firstValue(data, ["description"], ""),
        durationMinutes: asNumber(data?.durationMinutes, 15),
        passPercentage: asNumber(data?.passPercentage, 50),
        questions,
      };
    },
    ...queryOptions,
  });
}

export function usePortalProgress() {
  const learning = usePortalLearning();
  const query = useQuery({
    queryKey: ["portal", "module-progress"],
    queryFn: async () => (await getMyModuleProgress()).data,
    ...queryOptions,
  });
  const moduleProgress = useMemo(() => asArray(firstValue(query.data, ["modules"], query.data)), [query.data]);
  const courses = useMemo(() => {
    if (!moduleProgress.length) return learning.courses;
    return learning.courses.map((course) => {
      const matches = moduleProgress.filter((item) => String(item.courseId) === String(course.id));
      if (!matches.length) return course;
      const total = matches.reduce((sum, item) => sum + asNumber(item.totalLessons, 0), 0);
      const completed = matches.reduce((sum, item) => sum + asNumber(item.completedLessons, 0), 0);
      return {
        ...course,
        completedLessons: completed || course.completedLessons,
        totalLessons: total || course.totalLessons,
        progress: asNumber(firstValue(matches[0], ["progressPercentage", "progress"], course.progress), course.progress),
      };
    });
  }, [learning.courses, moduleProgress]);

  return {
    ...learning,
    courses,
    moduleProgress,
    weeklyActivity: asArray(firstValue(learning.dashboard, ["weeklyActivity", "activity"], weeklyActivity)),
    skillProgress: asArray(firstValue(learning.dashboard, ["skillProgress", "skills"], skillProgress)),
    progressLoading: query.isLoading,
  };
}

export function usePortalCertificates() {
  const learning = usePortalLearning();
  return useMemo(() => {
    if (!learning.enrollments.length) return certificates;
    const earned = learning.courses
      .filter((course) => course.progress === 100 || course.status === "Completed")
      .map((course, index) => ({
        id: course.id,
        title: course.title,
        issueDate: "Completed",
        credential: `FP360-${String(course.id).toUpperCase()}`,
        hours: course.hours,
        status: "Earned",
        gradient: course.gradient || gradientFor(index),
      }));
    const inProgress = learning.courses
      .filter((course) => course.progress < 100)
      .map((course, index) => ({
        id: course.id,
        title: course.title,
        issueDate: "In progress",
        credential: "Pending completion",
        hours: course.hours,
        status: "In progress",
        gradient: course.gradient || gradientFor(index + 2),
      }));
    return [...earned, ...inProgress];
  }, [learning.courses, learning.enrollments.length]);
}

export function usePortalInteractive() {
  const query = useQuery({
    queryKey: ["portal", "interactive-kits"],
    queryFn: async () => {
      const kits = asArray((await getMyEnrolledKits()).data);
      return Promise.all(kits.map(async (kit, index) => {
        const kitId = firstValue(kit, ["kitId", "id"]);
        const modules = asArray((await getKitModules(kitId).catch(() => ({ data: [] }))).data);
        return {
          id: kitId || index + 1,
          title: firstValue(kit, ["kitName", "name"], "Interview preparation"),
          category: "Interview kit",
          progress: asNumber(firstValue(kit, ["progressPercentage", "progress"], 0), 0),
          lessons: modules.length,
          duration: `${modules.length} modules`,
          gradient: gradientFor(index),
          icon: "briefcase",
        };
      }));
    },
    ...queryOptions,
  });
  const modules = query.data || [];
  return { modules: modules.length ? modules : interactiveModules, isLoading: query.isLoading };
}

export function usePortalInvoices() {
  const invoicesQuery = useQuery({
    queryKey: [...queryKeys.myInvoices, "portal"],
    queryFn: async () => (await getMyInvoices({ page: 0, size: 50 })).data,
    ...queryOptions,
  });
  const ordersQuery = useQuery({
    queryKey: [...queryKeys.orders, "portal"],
    queryFn: async () => asArray((await getMyOrders()).data),
    ...queryOptions,
  });
  const invoiceRows = asArray(invoicesQuery.data).map(mapInvoice);
  const orders = asArray(ordersQuery.data).map(mapOrder);
  return {
    invoices: invoiceRows.length ? invoiceRows : demoInvoices,
    purchases: orders.length ? orders : demoInvoices,
    isLoading: invoicesQuery.isLoading || ordersQuery.isLoading,
    refetch: () => Promise.all([invoicesQuery.refetch(), ordersQuery.refetch()]),
  };
}

export function usePortalNotifications() {
  const query = useQuery({
    queryKey: ["portal", "dashboard-notifications"],
    queryFn: async () => {
      try {
        return (await getStudentDashboard()).data || null;
      } catch {
        return null;
      }
    },
    ...queryOptions,
  });
  const notifications = useMemo(() => {
    const fromApi = asArray(firstValue(query.data, ["notifications", "alerts"], []))
      .map((item, index) => ({
        id: firstValue(item, ["id", "notificationId"], index + 1),
        type: firstValue(item, ["type", "category"], "system").toLowerCase(),
        title: firstValue(item, ["title"], "Update"),
        detail: firstValue(item, ["message", "description", "body"], ""),
        time: firstValue(item, ["time", "createdAt", "timestamp"], "Recently"),
        unread: Boolean(firstValue(item, ["unread"], item.isRead === false)),
      }));
    return fromApi.length ? fromApi : demoNotifications;
  }, [query.data]);
  return { notifications, isLoading: query.isLoading };
}

export function usePortalStudentProfile() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["portal", "student-profile"],
    queryFn: async () => {
      try {
        return (await getStudentProfile()).data || null;
      } catch {
        return null;
      }
    },
    ...queryOptions,
  });
  const mutation = useMutation({
    mutationFn: updateStudentProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["portal", "student-profile"] }),
  });
  const profile = useMemo(() => ({ ...portalProfile, ...(query.data || {}) }), [query.data]);
  return {
    profile,
    saveProfile: mutation.mutateAsync,
    saving: mutation.isPending,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
