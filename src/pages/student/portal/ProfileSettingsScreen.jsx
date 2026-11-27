import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  AtSign,
  BadgeCheck,
  BookOpen,
  Calendar,
  Check,
  Lock,
  Mail,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/useTheme";
import { usePortalStudentProfile } from "./portalApi";
import {
  Badge,
  Card,
  PageHeader,
  PortalPage,
  PrimaryButton,
  SectionHeading,
  Toggle,
} from "./PortalUI";

const inputClass = "fp-input w-full px-3 py-2.5 text-sm";
const labelClass = "mb-1.5 block text-[11px] font-bold uppercase tracking-wider fp-muted";

const editableFields = [
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "gender", label: "Gender", type: "select", options: ["MALE", "FEMALE", "OTHER"] },
  { name: "qualification", label: "Qualification", type: "text" },
  { name: "occupation", label: "Occupation", type: "text" },
  { name: "address", label: "Address", type: "text" },
  { name: "city", label: "City", type: "text" },
  { name: "state", label: "State", type: "text" },
  { name: "country", label: "Country", type: "text" },
];

export default function ProfileSettingsScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { profile, saveProfile, saving, isLoading } = usePortalStudentProfile();
  const [form, setForm] = useState({});
  const [preferences, setPreferences] = useState({
    courseUpdates: true,
    paymentReceipts: true,
    weeklyReports: false,
    productTips: false,
  });

  useEffect(() => {
    setForm({
      dateOfBirth: profile.dateOfBirth || "",
      gender: profile.gender || "",
      qualification: profile.qualification || "",
      occupation: profile.occupation || "",
      bio: profile.bio || "",
      address: profile.address || "",
      city: profile.city || "",
      state: profile.state || "",
      country: profile.country || "",
    });
  }, [profile]);

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const updatePreference = (field) => (value) => setPreferences((current) => ({ ...current, [field]: value }));

  const saveChanges = async () => {
    try {
      await saveProfile({
        ...form,
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender || null,
      });
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save your profile.");
    }
  };

  const firstName = profile.firstName || user?.firstName || "Student";
  const lastName = profile.lastName || user?.lastName || "";
  const fullName = profile.fullName || [firstName, lastName].filter(Boolean).join(" ");
  const initials = profile.initials || `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase();
  const email = profile.email || user?.email || "student@example.com";
  const mobile = profile.mobileNumber || profile.mobile || "+91 98765 43210";
  const location = [profile.city, profile.state, profile.country].filter(Boolean).join(", ") || profile.location || "—";

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Account"
          title="Student Profile & Settings"
          description="Manage your personal details, appearance, and learning preferences."
          actions={<PrimaryButton icon={Check} onClick={saveChanges} className={saving ? "opacity-70" : ""}>{saving ? "Saving..." : "Save changes"}</PrimaryButton>}
        />

        <div className="grid gap-5 xl:grid-cols-[minmax(300px,1fr)_minmax(0,2fr)]">
          <div className="space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#334155] to-[#8B5CF6] font-display text-2xl font-bold text-white">
                  {initials}
                </div>
                <h2 className="font-display mt-4 text-lg font-bold fp-text">{fullName}</h2>
                <p className="mt-1 text-xs fp-muted">{email}</p>
                <Badge tone="emerald" className="mt-3">Active student</Badge>
              </div>
              <div className="mt-6 space-y-3 border-t fp-divider pt-5">
                {[
                  { icon: AtSign, label: "Student code", value: profile.studentCode || "—" },
                  { icon: Calendar, label: "Joined", value: profile.joined || profile.createdAt || "—" },
                  { icon: MapPin, label: "Location", value: location },
                  { icon: BookOpen, label: "Learning streak", value: `${profile.currentStreak || 7} days` },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl fp-soft-card fp-muted"><Icon size={16} /></div>
                      <div className="min-w-0">
                        <p className="text-[10px] fp-muted">{item.label}</p>
                        <p className="truncate text-xs font-bold fp-text">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <SectionHeading title="Account security" description="Keep your account protected." />
              <div className="space-y-3">
                {[
                  { icon: Lock, label: "Change password", detail: "Update your password regularly" },
                  { icon: ShieldCheck, label: "Two-factor authentication", detail: "Add an extra layer of security" },
                  { icon: Mail, label: "Verify email", detail: "Your email is verified" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-3 rounded-xl fp-soft-card p-3">
                      <Icon size={17} className="text-[#6D28D9]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold fp-text">{item.label}</p>
                        <p className="mt-0.5 text-[10px] fp-muted">{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mt-4 w-full rounded-xl border border-rose-500/30 px-4 py-2 text-xs font-bold text-rose-500 transition-colors hover:bg-rose-500/10"
              >
                Sign out
              </button>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="p-5 sm:p-6">
              <SectionHeading title="Personal information" description="Update the details used across your learning workspace." />
              <div className="mb-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="profile-first-name">First name</label>
                  <input id="profile-first-name" className={`${inputClass} opacity-70`} value={firstName} readOnly />
                </div>
                <div>
                  <label className={labelClass} htmlFor="profile-last-name">Last name</label>
                  <input id="profile-last-name" className={`${inputClass} opacity-70`} value={lastName} readOnly />
                </div>
                <div>
                  <label className={labelClass} htmlFor="profile-email">Email address</label>
                  <input id="profile-email" type="email" className={`${inputClass} opacity-70`} value={email} readOnly />
                </div>
                <div>
                  <label className={labelClass} htmlFor="profile-mobile">Mobile number</label>
                  <input id="profile-mobile" className={`${inputClass} opacity-70`} value={mobile} readOnly />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {editableFields.map((field) => (
                  <div key={field.name}>
                    <label className={labelClass} htmlFor={`profile-${field.name}`}>{field.label}</label>
                    {field.type === "select" ? (
                      <select id={`profile-${field.name}`} className={inputClass} value={form[field.name] || ""} onChange={updateField(field.name)}>
                        <option value="">Select</option>
                        {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    ) : (
                      <input
                        id={`profile-${field.name}`}
                        type={field.type}
                        className={inputClass}
                        value={form[field.name] || ""}
                        onChange={updateField(field.name)}
                      />
                    )}
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="profile-bio">Bio</label>
                  <textarea id="profile-bio" className={`${inputClass} min-h-[90px] resize-y`} value={form.bio || ""} onChange={updateField("bio")} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl fp-soft-card p-3 text-xs fp-muted">
                <Phone size={14} /> Changes are saved to your Foliopath 360 profile.
                {isLoading && <span> Loading profile...</span>}
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <SectionHeading title="Appearance" description="Choose the theme that feels best for your workspace." />
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`rounded-2xl border p-4 text-left transition-all ${theme === "light" ? "border-[#8B5CF6] bg-[#8B5CF6]/10" : "fp-divider"}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><Sun size={19} /></div>
                    {theme === "light" && <Badge tone="emerald">Active</Badge>}
                  </div>
                  <p className="mt-3 text-sm font-bold fp-text">Light mode</p>
                  <p className="mt-1 text-xs fp-muted">Clean white cards on a soft slate background.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`rounded-2xl border p-4 text-left transition-all ${theme === "dark" ? "border-[#8B5CF6] bg-[#8B5CF6]/10" : "fp-divider"}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"><Moon size={19} /></div>
                    {theme === "dark" && <Badge tone="emerald">Active</Badge>}
                  </div>
                  <p className="mt-3 text-sm font-bold fp-text">Dark mode</p>
                  <p className="mt-1 text-xs fp-muted">Deep navy surfaces with soft white typography.</p>
                </button>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <SectionHeading title="Notification preferences" description="Choose what you want to hear about." />
              <div className="space-y-5">
                <Toggle checked={preferences.courseUpdates} onChange={updatePreference("courseUpdates")} label="Course updates" description="New lessons, module unlocks, and schedule changes" />
                <Toggle checked={preferences.paymentReceipts} onChange={updatePreference("paymentReceipts")} label="Payment receipts" description="Invoices and GST documents after every purchase" />
                <Toggle checked={preferences.weeklyReports} onChange={updatePreference("weeklyReports")} label="Weekly progress reports" description="A summary of your learning hours and achievements" />
                <Toggle checked={preferences.productTips} onChange={updatePreference("productTips")} label="Learning tips" description="Practical advice to help you stay consistent" />
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                  <BadgeCheck size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold fp-text">Your workspace, your way.</p>
                  <p className="mt-1 text-xs fp-muted">
                    Foliopath 360 keeps your learning focused, organized, and ready whenever you are.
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
