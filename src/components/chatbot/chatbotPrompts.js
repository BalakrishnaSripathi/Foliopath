import {
  Award,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  CreditCard,
  GraduationCap,
  LifeBuoy,
  MessageSquare,
} from "lucide-react";

export const QUICK_ACTIONS = [
  {
    id: "courses",
    title: "Explore Courses",
    description: "Discover courses and learning opportunities.",
    prompt: "Show me all available courses and their details.",
    icon: BookOpen,
  },
  {
    id: "enrollment",
    title: "Course Enrollment",
    description: "Get help joining your courses.",
    prompt: "How do I enroll in a course?",
    icon: GraduationCap,
  },
  {
    id: "payments",
    title: "Payments & Billing",
    description: "Get assistance with payments and invoices.",
    prompt: "Show my payment history and invoices.",
    icon: CreditCard,
  },
  {
    id: "learning",
    title: "My Learning",
    description: "Track courses and learning progress.",
    prompt: "Show my learning progress.",
    icon: BarChart3,
  },
  {
    id: "certifications",
    title: "Certifications",
    description: "Explore your achievements and certificates.",
    prompt: "Show my certification status.",
    icon: Award,
  },
  {
    id: "support",
    title: "Technical Support",
    description: "Get help with technical issues.",
    prompt: "I need technical support with an issue.",
    icon: LifeBuoy,
  },
  {
    id: "career",
    title: "Career Guidance",
    description: "Get career and interview preparation guidance.",
    prompt: "I need career guidance and interview preparation help.",
    icon: BriefcaseBusiness,
  },
  {
    id: "anything",
    title: "Ask Anything",
    description: "Ask any general question.",
    prompt: "I have a general question about Foliopath 360.",
    icon: MessageSquare,
  },
];
