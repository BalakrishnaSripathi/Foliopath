export const portalProfile = {
  firstName: "Aarav",
  lastName: "Sharma",
  fullName: "Aarav Sharma",
  email: "aarav.sharma@example.com",
  studentCode: "FP360-ST-2481",
  location: "Pune, India",
  joined: "12 August 2026",
  initials: "AS",
  dateOfBirth: "2004-08-12",
  gender: "MALE",
  qualification: "B.Tech Computer Engineering",
  occupation: "Student",
  bio: "Focused on building strong fundamentals in software development and problem solving.",
  address: "12 Lake View Road",
  city: "Pune",
  state: "Maharashtra",
  country: "India",
};

export const portalCourses = [
  {
    id: "python-essentials",
    title: "Python Essentials",
    category: "Programming",
    level: "Beginner",
    progress: 72,
    completedLessons: 24,
    totalLessons: 34,
    hours: 18.5,
    status: "In progress",
    instructor: "Foliopath Faculty",
    nextLesson: "Working with Dictionaries",
    gradient: "from-[#0B2545] to-[#134E4A]",
    icon: "code",
    rating: 4.9,
  },
  {
    id: "frontend-foundations",
    title: "Frontend Foundations",
    category: "Web Development",
    level: "Beginner",
    progress: 46,
    completedLessons: 14,
    totalLessons: 30,
    hours: 11.2,
    status: "In progress",
    instructor: "Foliopath Faculty",
    nextLesson: "Responsive Layouts with Flexbox",
    gradient: "from-[#123457] to-[#0E7490]",
    icon: "layout",
    rating: 4.8,
  },
  {
    id: "data-structures",
    title: "Data Structures in Java",
    category: "Computer Science",
    level: "Intermediate",
    progress: 28,
    completedLessons: 9,
    totalLessons: 32,
    hours: 7.8,
    status: "In progress",
    instructor: "Foliopath Faculty",
    nextLesson: "Stacks and Queues",
    gradient: "from-[#1E1B4B] to-[#4338CA]",
    icon: "layers",
    rating: 4.7,
  },
  {
    id: "sql-bootcamp",
    title: "SQL Bootcamp",
    category: "Data",
    level: "Beginner",
    progress: 100,
    completedLessons: 22,
    totalLessons: 22,
    hours: 9.4,
    status: "Completed",
    instructor: "Foliopath Faculty",
    nextLesson: "Course complete",
    gradient: "from-[#064E3B] to-[#00A86B]",
    icon: "database",
    rating: 4.9,
  },
  {
    id: "interview-prep",
    title: "Interview Preparation Kit",
    category: "Career",
    level: "Intermediate",
    progress: 61,
    completedLessons: 17,
    totalLessons: 28,
    hours: 12.6,
    status: "In progress",
    instructor: "Foliopath Faculty",
    nextLesson: "System Design Fundamentals",
    gradient: "from-[#4A2B0F] to-[#B45309]",
    icon: "briefcase",
    rating: 4.8,
  },
  {
    id: "git-collaboration",
    title: "Git & Team Collaboration",
    category: "Tools",
    level: "Beginner",
    progress: 100,
    completedLessons: 15,
    totalLessons: 15,
    hours: 5.6,
    status: "Completed",
    instructor: "Foliopath Faculty",
    nextLesson: "Course complete",
    gradient: "from-[#3F1D38] to-[#BE185D]",
    icon: "git",
    rating: 4.7,
  },
];

export const curriculum = [
  { id: 1, title: "Getting Started", lessons: 6, completed: 6, status: "Completed" },
  { id: 2, title: "Core Python Concepts", lessons: 8, completed: 8, status: "Completed" },
  { id: 3, title: "Data Structures", lessons: 7, completed: 5, status: "In progress" },
  { id: 4, title: "Functions & Modules", lessons: 7, completed: 3, status: "Locked" },
  { id: 5, title: "Final Project", lessons: 6, completed: 0, status: "Locked" },
];

export const referenceMaterials = [
  { id: 1, title: "Python Cheat Sheet", type: "PDF", size: "1.2 MB", module: "Core Python Concepts" },
  { id: 2, title: "Data Structures Quick Reference", type: "PDF", size: "2.4 MB", module: "Data Structures" },
  { id: 3, title: "Starter Project Files", type: "ZIP", size: "4.8 MB", module: "Final Project" },
  { id: 4, title: "Interview Checklist", type: "PDF", size: "680 KB", module: "Interview Preparation" },
];

export const activities = [
  { id: 1, type: "lesson", title: "Completed lesson", detail: "Working with Lists", course: "Python Essentials", time: "Today, 10:24 AM" },
  { id: 2, type: "quiz", title: "Passed quiz", detail: "Functions & Scope · 92%", course: "Python Essentials", time: "Today, 9:10 AM" },
  { id: 3, type: "coding", title: "Solved challenge", detail: "Balanced Brackets", course: "Coding Practice", time: "Yesterday, 6:42 PM" },
  { id: 4, type: "lesson", title: "Completed lesson", detail: "CSS Grid Fundamentals", course: "Frontend Foundations", time: "Yesterday, 4:15 PM" },
  { id: 5, type: "certificate", title: "Earned certificate", detail: "SQL Bootcamp", course: "Certifications", time: "24 Nov 2026" },
];

export const achievements = [
  { id: 1, title: "7-Day Streak", detail: "Consistent learning", icon: "flame", tone: "emerald" },
  { id: 2, title: "Fast Learner", detail: "Completed 5 courses", icon: "zap", tone: "amber" },
  { id: 3, title: "Code Solver", detail: "25 problems solved", icon: "code", tone: "navy" },
  { id: 4, title: "Top 10%", detail: "Monthly performer", icon: "trophy", tone: "rose" },
];

export const schedule = [
  { id: 1, title: "Python live workshop", detail: "Data structures deep dive", day: "28", month: "NOV", time: "6:00 PM – 7:30 PM", type: "Live" },
  { id: 2, title: "Mock interview", detail: "Frontend role · Panel 2", day: "30", month: "NOV", time: "11:00 AM – 12:00 PM", type: "Interview" },
  { id: 3, title: "SQL revision", detail: "Join queries practice", day: "02", month: "DEC", time: "5:00 PM – 6:00 PM", type: "Revision" },
];

export const notifications = [
  { id: 1, type: "learning", title: "New lesson unlocked", detail: "Working with Dictionaries is now available in Python Essentials.", time: "12 minutes ago", unread: true },
  { id: 2, type: "achievement", title: "You earned a badge", detail: "7-Day Streak — keep your momentum going.", time: "2 hours ago", unread: true },
  { id: 3, type: "payment", title: "Invoice available", detail: "Your GST invoice for Interview Preparation Kit is ready.", time: "Yesterday", unread: true },
  { id: 4, type: "system", title: "Weekly progress report", detail: "You learned 6.5 hours this week, 18% more than last week.", time: "2 days ago", unread: false },
  { id: 5, type: "learning", title: "Upcoming live workshop", detail: "Data structures deep dive starts on 28 November at 6:00 PM.", time: "3 days ago", unread: false },
];

export const interactiveModules = [
  { id: 1, title: "Python debugging lab", category: "Debugging", progress: 78, lessons: 8, duration: "45 min", gradient: "from-[#0B2545] to-[#134E4A]", icon: "bug" },
  { id: 2, title: "Frontend layout studio", category: "HTML & CSS", progress: 52, lessons: 10, duration: "1h 10m", gradient: "from-[#123457] to-[#0E7490]", icon: "layout" },
  { id: 3, title: "SQL query sandbox", category: "Databases", progress: 100, lessons: 6, duration: "35 min", gradient: "from-[#064E3B] to-[#00A86B]", icon: "database" },
  { id: 4, title: "Algorithm visualizer", category: "Computer Science", progress: 24, lessons: 12, duration: "1h 30m", gradient: "from-[#1E1B4B] to-[#4338CA]", icon: "layers" },
];

export const codingQuestions = [
  { id: 1, code: "FP-Q101", title: "Balanced Brackets", difficulty: "Easy", status: "Solved", language: "Python", points: 10, acceptance: "82%" },
  { id: 2, code: "FP-Q102", title: "Merge Sorted Arrays", difficulty: "Easy", status: "Solved", language: "Java", points: 10, acceptance: "76%" },
  { id: 3, code: "FP-Q103", title: "Longest Substring", difficulty: "Medium", status: "Attempted", language: "Python", points: 20, acceptance: "54%" },
  { id: 4, code: "FP-Q104", title: "Binary Tree Levels", difficulty: "Medium", status: "Not attempted", language: "Java", points: 20, acceptance: "48%" },
  { id: 5, code: "FP-Q105", title: "Design a Cache", difficulty: "Hard", status: "Not attempted", language: "Python", points: 30, acceptance: "29%" },
  { id: 6, code: "FP-Q106", title: "Minimum Meeting Rooms", difficulty: "Hard", status: "Not attempted", language: "Java", points: 30, acceptance: "34%" },
];

export const starterCode = `def is_balanced(expression):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}

    for char in expression:
        if char in pairs.values():
            stack.append(char)
        elif char in pairs:
            if not stack or stack[-1] != pairs[char]:
                return False
            stack.pop()

    return len(stack) == 0
`;

export const quizzes = [
  { id: 1, title: "Python Fundamentals", course: "Python Essentials", questions: 20, score: "18/20", status: "Passed", date: "26 Nov 2026" },
  { id: 2, title: "CSS Layout Mastery", course: "Frontend Foundations", questions: 15, score: "12/15", status: "Passed", date: "23 Nov 2026" },
  { id: 3, title: "Arrays & Strings", course: "Data Structures in Java", questions: 25, score: "—", status: "Not started", date: "Due 04 Dec 2026" },
];

export const assignments = [
  { id: 1, title: "Build a Calculator App", course: "Python Essentials", status: "Submitted", submitted: "25 Nov 2026", grade: "A" },
  { id: 2, title: "Responsive Landing Page", course: "Frontend Foundations", status: "In progress", submitted: "Due 01 Dec 2026", grade: "—" },
  { id: 3, title: "Library Management System", course: "Data Structures in Java", status: "Not started", submitted: "Due 08 Dec 2026", grade: "—" },
];

export const certificates = [
  { id: 1, title: "SQL Bootcamp", issueDate: "24 November 2026", credential: "FP360-SQL-2481", hours: 22, status: "Earned", gradient: "from-[#064E3B] to-[#00A86B]" },
  { id: 2, title: "Git & Team Collaboration", issueDate: "18 October 2026", credential: "FP360-GIT-2481", hours: 16, status: "Earned", gradient: "from-[#3F1D38] to-[#BE185D]" },
  { id: 3, title: "Python Essentials", issueDate: "In progress", credential: "Pending completion", hours: 34, status: "In progress", gradient: "from-[#0B2545] to-[#134E4A]" },
];

export const invoices = [
  { id: 1, number: "FP360/INV/2026/1042", title: "Interview Preparation Kit", date: "20 Nov 2026", amount: "₹999", gst: "₹180", status: "Paid", method: "UPI" },
  { id: 2, number: "FP360/INV/2026/0987", title: "Data Structures in Java", date: "04 Oct 2026", amount: "₹1,499", gst: "₹270", status: "Paid", method: "Card" },
  { id: 3, number: "FP360/INV/2026/0861", title: "Frontend Foundations", date: "12 Aug 2026", amount: "₹1,299", gst: "₹234", status: "Paid", method: "Netbanking" },
];

export const weeklyActivity = [
  { day: "Mon", hours: 1.5 },
  { day: "Tue", hours: 2.2 },
  { day: "Wed", hours: 1.1 },
  { day: "Thu", hours: 2.8 },
  { day: "Fri", hours: 1.9 },
  { day: "Sat", hours: 3.4 },
  { day: "Sun", hours: 2.6 },
];

export const skillProgress = [
  { name: "Python", value: 82 },
  { name: "HTML & CSS", value: 74 },
  { name: "SQL", value: 91 },
  { name: "Data Structures", value: 46 },
  { name: "Problem Solving", value: 68 },
];

export const dashboardStats = {
  overallProgress: 68,
  enrolledCourses: 6,
  completedLessons: 84,
  learningHours: 42.5,
  certificatesEarned: 3,
  currentStreak: 7,
};

export const courses = portalCourses;
