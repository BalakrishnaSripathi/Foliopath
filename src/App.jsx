import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import FoliopathLandingPage from "./components/FoliopathLandingPage";
import AboutUs from "./pages/AboutUs";
import ContactUsPage from "./pages/ContactUsPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import VerifyOtp from "./pages/VerifyOtp";
import SetPassword from "./pages/SetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminShell from "./components/admin/AdminShell";
import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import StaffDashboard from "./pages/staff/StaffDashboard";
import AdminCourseForm from "./pages/admin/AdminCourseForm";
import AdminCourseContent from "./pages/admin/AdminCourseContent";
import AdminMockTest from "./pages/admin/AdminMockTest";
import AdminProgrammingQuestions from "./pages/admin/AdminProgrammingQuestions";
import AdminInvoicesPage from "./pages/admin/AdminInvoicesPage";
import CourseDetail from "./pages/student/CourseDetail";
import Catalog from "./pages/Catalog";
import KitDetail from "./pages/KitDetail";
import StudentShell from "./pages/student/StudentShell";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentProgrammingQuestions from "./pages/student/StudentProgrammingQuestions";
import CartPage from "./pages/student/CartPage";
import CheckoutPage from "./pages/student/CheckoutPage";
import EnrollmentSuccessPage from "./pages/student/EnrollmentSuccessPage";
import StudentInvoicesPage from "./pages/student/StudentInvoicesPage";
import LearningStateSync from "./components/LearningStateSync";
import FoliopathChatbot from "./components/chatbot/FoliopathChatbot";

function HomeRedirect() {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00A86B]" />
      </div>
    );
  }

  if (isAuthenticated && role === "STUDENT") {
    return <Navigate to="/StudentDashboard" replace />;
  }

  return <FoliopathLandingPage />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <LearningStateSync />
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/set-password" element={<SetPassword />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/login" element={<Login />} />

          {/* Public course browsing */}
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/courses" element={<Catalog />} />
          <Route path="/courses/:courseId" element={<CourseDetail />} />
          <Route path="/interview-kits" element={<Catalog />} />
          <Route path="/interview-kits/:kitId" element={<KitDetail />} />

          {/* Super Admin / Admin — nested under AdminShell layout */}
          <Route
            path="/super-admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<SuperAdminDashboard />} />
            <Route path="courses/:courseId/content" element={<AdminCourseContent />} />
            <Route path="courses/:courseId/modules/:moduleId/mock-tests" element={<AdminMockTest />} />
          </Route>
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "STAFF"]}>
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<SuperAdminDashboard />} />
            <Route path="courses/:courseId/content" element={<AdminCourseContent />} />
            <Route path="courses/:courseId/modules/:moduleId/mock-tests" element={<AdminMockTest />} />
          </Route>
          <Route
            path="/admin/programming-questions"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "STAFF"]}>
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminProgrammingQuestions />} />
          </Route>
          <Route
            path="/admin/invoices"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "STAFF"]}>
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminInvoicesPage />} />
          </Route>

          {/* Staff */}
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRoles={["STAFF"]}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/new"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "STAFF"]}>
                <AdminCourseForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/:courseId"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "STAFF"]}>
                <AdminCourseForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/:courseId/modules/:moduleId/mock-tests"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "STAFF"]}>
                <AdminMockTest />
              </ProtectedRoute>
            }
          />

          {/* Student shell — sidebar + topbar for all student pages */}
          <Route
            path="/StudentDashboard"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <StudentShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="my-courses" element={<StudentDashboard />} />
            <Route path="my-courses/:courseId" element={<StudentDashboard />} />
            <Route path="lessons/:moduleId/:lessonId" element={<StudentDashboard />} />
            <Route path="mock-tests/:mockTestId" element={<StudentDashboard />} />
            <Route path="mock-tests/:mockTestId/result" element={<StudentDashboard />} />
            <Route path="interview-kits" element={<StudentDashboard />} />
            <Route path="interactive" element={<StudentDashboard />} />
            <Route path="programming-questions" element={<StudentProgrammingQuestions />} />
            <Route path="programming-questions/:questionId" element={<StudentProgrammingQuestions />} />
            <Route path="progress" element={<StudentDashboard />} />
            <Route path="certifications" element={<StudentDashboard />} />
            <Route path="payments" element={<StudentInvoicesPage />} />
            <Route path="invoices" element={<StudentInvoicesPage />} />
            <Route path="notifications" element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="settings" element={<StudentProfile />} />
          </Route>

          {/* Legacy /my-courses redirect */}
          <Route
            path="/my-courses"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <StudentShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
          </Route>

          {/* Cart & Profile */}
          <Route
            path="/cart"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enrollment-success/:orderId"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <EnrollmentSuccessPage />
              </ProtectedRoute>
            }
          />
          {/* Profile is now part of Settings tab */}
          <Route
            path="/my-profile"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Navigate to="/StudentDashboard/settings" replace />
              </ProtectedRoute>
            }
          />
        </Routes>
        <FoliopathChatbot />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
