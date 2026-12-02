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
import {
  getStudentProfile,
  updateStudentProfile,
} from "../../api/studentService";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../theme/useTheme";

const inputClass = "fp-input w-full px-3 py-2.5 text-sm";
const labelClass = "mb-1.5 block text-[11px] font-bold uppercase tracking-wider fp-muted";
const preferencesKey = "foliopath-student-preferences";

const defaultPreferences = {
  courseUpdates: true,
  paymentReceipts: true,
  weeklyReports: false,
  productTips: false,
};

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

function toForm(data) {
  return {
    dateOfBirth: data?.dateOfBirth || "",
    gender: data?.gender || "",
    qualification: data?.qualification || "",
    occupation: data?.occupation || "",
    bio: data?.bio || "",
    address: data?.address || "",
    city: data?.city || "",
    state: data?.state || "",
    country: data?.country || "",
  };
}

function loadPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(preferencesKey) || "{}");
    return { ...defaultPreferences, ...stored };
  } catch {
    return defaultPreferences;
  }
}

function SectionHeading({ title, description }) {
  return (
    <div>
      <h2 className="font-display text-base font-bold fp-text">{title}</h2>
      <p className="mt-0.5 text-xs fp-muted">{description}</p>
    </div>
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl fp-soft-card p-3">
      <div>
        <p className="text-xs font-bold fp-text">{label}</p>
        <p className="mt-0.5 text-[10px] fp-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[#8B5CF6]" : "bg-slate-300 dark:bg-slate-600"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function StudentProfile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [profile, setProfile] = useState({});
  const [form, setForm] = useState(() => toForm({}));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preferences, setPreferences] = useState(loadPreferences);

  useEffect(() => {
    let active = true;

    getStudentProfile()
      .then(({ data }) => {
        if (!active) return;
        const next = data || {};
        setProfile(next);
        setForm(toForm(next));
      })
      .catch((err) => {
        if (active) {
          toast.error(err.response?.data?.message || "Could not load your profile.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const updatePreference = (field) => (checked) => {
    setPreferences((prev) => {
      const next = { ...prev, [field]: checked };
      try {
        localStorage.setItem(preferencesKey, JSON.stringify(next));
      } catch {
        return prev;
      }
      return next;
    });
  };

  const saveChanges = async () => {
    setSaving(true);
    try {
      const { data } = await updateStudentProfile(form);
      const next = data || form;
      setProfile(next);
      setForm(toForm(next));
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const firstName = profile.firstName || user?.firstName || "Student";
  const lastName = profile.lastName || user?.lastName || "";
  const fullName = profile.fullName || [firstName, lastName].filter(Boolean).join(" ");
  const initials =
    [firstName, lastName]
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "S";
  const email = profile.email || user?.email || "—";
  const mobile = profile.mobileNumber || profile.mobile || "—";
  const location =
    [profile.city, profile.state, profile.country].filter(Boolean).join(", ") ||
    profile.location ||
    "—";
  const joined = profile.joinedAt || profile.joined || profile.createdAt || "—";
  const streak = profile.currentStreak ? `${profile.currentStreak} days` : "—";

  const metaItems = [
    { icon: AtSign, label: "Student code", value: profile.studentCode || "—" },
    { icon: Calendar, label: "Joined", value: joined },
    { icon: MapPin, label: "Location", value: location },
    { icon: BookOpen, label: "Learning streak", value: streak },
  ];

  const securityItems = [
    { icon: Lock, title: "Change password", detail: "Update your password regularly" },
    { icon: ShieldCheck, title: "Two-factor authentication", detail: "Add an extra layer of security" },
    { icon: Mail, title: "Verify email", detail: "Your email is verified" },
  ];

  const themeOptions = [
    {
      id: "light",
      title: "Light mode",
      description: "Clean white cards on a soft slate background.",
      icon: Sun,
      iconClass: "bg-amber-100 text-amber-700",
    },
    {
      id: "dark",
      title: "Dark mode",
      description: "Deep navy surfaces with soft white typography.",
      icon: Moon,
      iconClass: "bg-slate-900 text-white",
    },
  ];

  const preferenceItems = [
    {
      key: "courseUpdates",
      label: "Course updates",
      description: "New lessons, module unlocks, and schedule changes",
    },
    {
      key: "paymentReceipts",
      label: "Payment receipts",
      description: "Invoices and GST documents after every purchase",
    },
    {
      key: "weeklyReports",
      label: "Weekly progress reports",
      description: "A summary of your learning hours and achievements",
    },
    {
      key: "productTips",
      label: "Learning tips",
      description: "Practical advice to help you stay consistent",
    },
  ];

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] fp-muted">
              Account
            </p>
            <h1 className="font-display mt-1 text-xl font-bold fp-text sm:text-2xl">
              Student Profile &amp; Settings
            </h1>
            <p className="mt-1 text-sm fp-muted">
              Manage your personal details, appearance, and learning preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={saveChanges}
            disabled={saving}
            className="fp-primary-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm disabled:opacity-70"
          >
            <Check size={16} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(300px,1fr)_minmax(0,2fr)]">
          <div className="space-y-5">
            <section className="fp-card p-5 sm:p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#334155] to-[#8B5CF6] font-display text-2xl font-bold text-white shadow-lg">
                  {initials}
                </div>
                <p className="font-display mt-3 text-lg font-bold fp-text">{fullName}</p>
                <p className="mt-1 text-xs fp-muted">{email}</p>
                <span className="fp-badge fp-badge-emerald mt-3">Active student</span>
              </div>
              <div className="mt-6 space-y-3 border-t fp-divider pt-5">
                {metaItems.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="fp-soft-card flex h-9 w-9 shrink-0 items-center justify-center fp-muted">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] fp-muted">{label}</p>
                      <p className="truncate text-xs font-bold fp-text" title={value}>
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="fp-card p-5 sm:p-6">
              <SectionHeading
                title="Account security"
                description="Keep your account protected."
              />
              <div className="mt-4 space-y-3">
                {securityItems.map(({ icon: Icon, title, detail }) => (
                  <div key={title} className="fp-soft-card flex items-center gap-3 rounded-xl p-3">
                    <Icon size={17} className="shrink-0 text-[#6D28D9]" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold fp-text">{title}</p>
                      <p className="text-[10px] fp-muted">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-5 w-full rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-500/10 dark:border-rose-500/40 dark:text-rose-300"
              >
                Sign out
              </button>
            </section>
          </div>

          <div className="space-y-5">
            <section className="fp-card p-5 sm:p-6">
              <SectionHeading
                title="Personal information"
                description="Update the details used across your learning workspace."
              />
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-first-name" className={labelClass}>
                    First name
                  </label>
                  <input
                    id="profile-first-name"
                    value={firstName}
                    readOnly
                    className={`${inputClass} opacity-70`}
                  />
                </div>
                <div>
                  <label htmlFor="profile-last-name" className={labelClass}>
                    Last name
                  </label>
                  <input
                    id="profile-last-name"
                    value={lastName}
                    readOnly
                    className={`${inputClass} opacity-70`}
                  />
                </div>
                <div>
                  <label htmlFor="profile-email" className={labelClass}>
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    value={email}
                    readOnly
                    className={`${inputClass} opacity-70`}
                  />
                </div>
                <div>
                  <label htmlFor="profile-mobile" className={labelClass}>
                    Mobile number
                  </label>
                  <input
                    id="profile-mobile"
                    value={mobile}
                    readOnly
                    className={`${inputClass} opacity-70`}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {editableFields.map((field) => (
                  <div key={field.name}>
                    <label htmlFor={`profile-${field.name}`} className={labelClass}>
                      {field.label}
                    </label>
                    {field.type === "select" ? (
                      <select
                        id={`profile-${field.name}`}
                        value={form[field.name]}
                        onChange={updateField(field.name)}
                        className={inputClass}
                      >
                        <option value="">Select</option>
                        {field.options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`profile-${field.name}`}
                        type={field.type}
                        value={form[field.name]}
                        onChange={updateField(field.name)}
                        className={inputClass}
                      />
                    )}
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label htmlFor="profile-bio" className={labelClass}>
                    Bio
                  </label>
                  <textarea
                    id="profile-bio"
                    value={form.bio}
                    onChange={updateField("bio")}
                    placeholder="Tell us about yourself"
                    className={`${inputClass} min-h-[90px] resize-y`}
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs fp-muted">
                <Phone size={14} />
                <span>Changes are saved to your Foliopath 360 profile.</span>
                {loading && <span>· Loading profile...</span>}
              </div>
            </section>

            <section className="fp-card p-5 sm:p-6">
              <SectionHeading
                title="Appearance"
                description="Choose the theme that feels best for your workspace."
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const active = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setTheme(option.id)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? "border-[#8B5CF6] bg-[#8B5CF6]/10"
                          : "fp-divider hover:bg-[var(--fp-surface-soft)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${option.iconClass}`}
                        >
                          <Icon size={18} />
                        </div>
                        {active && <span className="fp-badge fp-badge-navy">Active</span>}
                      </div>
                      <p className="mt-3 text-sm font-bold fp-text">{option.title}</p>
                      <p className="mt-1 text-[11px] fp-muted">{option.description}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="fp-card p-5 sm:p-6">
              <SectionHeading
                title="Notification preferences"
                description="Choose what you want to hear about."
              />
              <div className="mt-4 space-y-3">
                {preferenceItems.map((item) => (
                  <Toggle
                    key={item.key}
                    checked={preferences[item.key]}
                    onChange={updatePreference(item.key)}
                    label={item.label}
                    description={item.description}
                  />
                ))}
              </div>
            </section>

            <section className="fp-card p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                  <BadgeCheck size={20} />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold fp-text">
                    Your workspace, your way.
                  </h2>
                  <p className="mt-1 text-xs fp-muted">
                    Foliopath 360 keeps your learning focused, organized, and ready whenever you are.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
