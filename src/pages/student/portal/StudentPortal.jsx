import { useLocation } from "react-router-dom";
import DashboardScreen from "./DashboardScreen";
import MyCoursesScreen from "./MyCoursesScreen";
import InteractiveLearningScreen from "./InteractiveLearningScreen";
import CodingPracticeScreen from "./CodingPracticeScreen";
import QuizzesAssignmentsScreen from "./QuizzesAssignmentsScreen";
import ProgressAnalyticsScreen from "./ProgressAnalyticsScreen";
import CertificationsScreen from "./CertificationsScreen";
import PaymentsScreen from "./PaymentsScreen";
import NotificationsScreen from "./NotificationsScreen";
import ProfileSettingsScreen from "./ProfileSettingsScreen";

export default function StudentPortal() {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  const courseIndex = segments.indexOf("my-courses");
  if (courseIndex >= 0) {
    const courseId = segments[courseIndex + 1];
    const nestedView = segments[courseIndex + 2];
    const view = nestedView === "references" ? "references" : nestedView === "lessons" ? "learning" : undefined;
    const moduleId = nestedView === "lessons" ? segments[courseIndex + 3] : undefined;
    const lessonId = nestedView === "lessons" ? segments[courseIndex + 4] : undefined;
    return <MyCoursesScreen courseId={courseId} view={view} moduleId={moduleId} lessonId={lessonId} />;
  }
  if (segments.includes("my-courses")) return <MyCoursesScreen />;

  const quizIndex = segments.indexOf("mock-tests");
  if (quizIndex >= 0) return <QuizzesAssignmentsScreen mockTestId={segments[quizIndex + 1]} />;

  const questionIndex = segments.indexOf("programming-questions");
  if (questionIndex >= 0) return <CodingPracticeScreen questionId={segments[questionIndex + 1]} />;

  if (segments.includes("interactive")) return <InteractiveLearningScreen />;
  if (segments.includes("progress")) return <ProgressAnalyticsScreen />;
  if (segments.includes("certificates")) return <CertificationsScreen />;
  if (segments.includes("payments") || segments.includes("invoices")) return <PaymentsScreen />;
  if (segments.includes("notifications")) return <NotificationsScreen />;
  if (segments.includes("profile") || segments.includes("settings")) return <ProfileSettingsScreen />;
  return <DashboardScreen />;
}
