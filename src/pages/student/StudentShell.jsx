import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAtomValue } from "jotai";
import {
  Award,
  Bell,
  BookOpen,
  Code2,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings2,
  ShoppingCart,
  Sun,
  TrendingUp,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../theme/useTheme";
import { cartCountAtom } from "../../store/learningStore";
import CartDrawer from "../../components/cart/CartDrawer";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/StudentDashboard" },
  { icon: BookOpen, label: "My Courses", path: "/StudentDashboard/my-courses" },
  { icon: GraduationCap, label: "Interactive", path: "/StudentDashboard/interactive" },
  { icon: Code2, label: "Programming Questions", path: "/StudentDashboard/programming-questions" },
  { icon: TrendingUp, label: "Student Progress", path: "/StudentDashboard/progress" },
  { icon: Award, label: "Certifications", path: "/StudentDashboard/certifications" },
  { icon: CreditCard, label: "Payments", path: "/StudentDashboard/payments" },
  { icon: Bell, label: "Notifications", path: "/StudentDashboard/notifications" },
];

function getPageMeta(pathname) {
  if (pathname.includes("/programming-questions")) return { title: "Coding Practice", section: "Practice" };
  if (pathname.includes("/interactive")) return { title: "Interactive Learning", section: "Learning" };
  if (pathname.includes("/mock-tests")) return { title: "Quizzes & Assignments", section: "Assessment" };
  if (pathname.includes("/lessons")) return { title: "Course Learning", section: "My Courses" };
  if (pathname.includes("/my-courses")) return { title: "My Courses", section: "Learning" };
  if (pathname.includes("/progress")) return { title: "Student Progress", section: "Analytics" };
  if (pathname.includes("/certificates")) return { title: "Certifications", section: "Achievements" };
  if (pathname.includes("/payments") || pathname.includes("/invoices")) return { title: "Payments", section: "Billing" };
  if (pathname.includes("/notifications")) return { title: "Notifications", section: "Updates" };
  if (pathname.includes("/profile") || pathname.includes("/settings")) return { title: "Profile & Settings", section: "Account" };
  return { title: "Dashboard", section: "Overview" };
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function StudentShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = useAtomValue(cartCountAtom);

  const firstName = user?.firstName || (user?.name ? user.name.split(" ")[0] : "Student");
  const initials = (user?.firstName || user?.name || "S")
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const pageMeta = getPageMeta(location.pathname);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="fp-app flex h-screen w-full overflow-hidden">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 lg:hidden"
          style={{ background: "var(--fp-overlay)" }}
        />
      )}

      <aside
        className={`fp-student-sidebar fixed inset-y-0 left-0 z-40 flex w-[76px] flex-col text-white transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-center border-b border-white/10 px-3 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6] text-white shadow-lg shadow-violet-950/30" title="Foliopath 360">
            <span className="font-display text-lg font-extrabold">F</span>
          </div>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
            className="absolute right-1 top-4 rounded-lg p-1.5 text-slate-200/80 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={17} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map(({ icon: Icon, label, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/StudentDashboard"}
              onClick={() => setSidebarOpen(false)}
              title={label}
              aria-label={label}
              className={({ isActive }) =>
                `flex h-11 w-full items-center justify-center rounded-xl transition-colors ${
                  isActive
                    ? "fp-student-nav-active text-white"
                    : "text-slate-200/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-3">
          <button
            type="button"
            title="Profile settings"
            aria-label="Profile settings"
            onClick={() => {
              navigate("/StudentDashboard/profile");
              setSidebarOpen(false);
            }}
            className="flex h-11 w-full items-center justify-center rounded-xl border border-white/20 bg-white/5 text-slate-100 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            <Settings2 size={18} />
          </button>
          <button
            type="button"
            title="Logout"
            aria-label="Logout"
            onClick={handleLogout}
            className="flex h-11 w-full items-center justify-center rounded-xl text-slate-200/75 transition-colors hover:bg-rose-500/20 hover:text-white"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="fp-student-workspace flex min-w-0 flex-1 flex-col">
        <header
          className="flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6"
          style={{ background: "var(--fp-surface)", borderColor: "var(--fp-border)" }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 fp-muted hover:bg-[var(--fp-surface-soft)] lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] fp-muted">
                {pageMeta.section}
              </p>
              <h2 className="font-display truncate text-sm font-bold fp-text sm:text-base">
                {pageMeta.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border fp-divider px-3 py-1.5 md:flex">
              <span className="text-[11px] font-semibold fp-muted">
                {getGreeting()}, {firstName}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex items-center gap-2 rounded-full border fp-divider px-2.5 py-2 text-xs font-bold fp-muted transition-colors hover:border-[#8B5CF6] hover:text-[#8B5CF6]"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
            <button
              type="button"
              aria-label="Open cart"
              onClick={() => setCartOpen(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full fp-secondary-btn"
            >
              <ShoppingCart size={17} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#8B5CF6] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label="Open notifications"
              onClick={() => navigate("/StudentDashboard/notifications")}
              className="relative flex h-9 w-9 items-center justify-center rounded-full fp-secondary-btn"
            >
              <Bell size={17} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[var(--fp-surface)]" />
            </button>
            <button
              type="button"
              aria-label="Open profile"
              onClick={() => navigate("/StudentDashboard/profile")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#334155] to-[#8B5CF6] text-xs font-bold text-white"
            >
              {initials}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
