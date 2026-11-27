import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  BadgeCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Lock,
  Share2,
  X,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { usePortalCertificates } from "./portalApi";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  PortalPage,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "./PortalUI";

export default function CertificationsScreen() {
  const [tab, setTab] = useState("Earned");
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { certificates } = usePortalCertificates();
  const earned = certificates.filter((item) => item.status === "Earned");
  const inProgress = certificates.filter((item) => item.status === "In progress");
  const visible = tab === "Earned" ? earned : inProgress;
  const certifiedHours = earned.reduce((sum, item) => sum + (Number(item.hours) || 0), 0);
  const studentName = user?.fullName || user?.name || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Foliopath Student";

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Achievements"
          title="Certifications"
          description="Your verified learning credentials and certificates in progress."
          actions={<PrimaryButton icon={Download}>Download all</PrimaryButton>}
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Certificates earned" value={earned.length} icon={Award} note="Verified" tone="emerald" />
          <StatCard label="In progress" value={inProgress.length} icon={FileCheck2} note="Almost there" tone="amber" />
          <StatCard label="Learning hours certified" value={`${certifiedHours}h`} icon={CheckCircle2} note="Total" tone="navy" />
          <StatCard label="Credentials shared" value="4" icon={Share2} note="This year" tone="violet" />
        </div>

        <div className="flex flex-wrap gap-2">
          {["Earned", "In progress"].map((item) => (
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

        {visible.length === 0 ? (
          <EmptyState icon={Award} title="Nothing here yet" description="Complete a course to earn your next certificate." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <div className={`relative h-40 bg-gradient-to-br ${item.gradient} p-5 text-white`}>
                  <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
                  <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                        {item.status === "Earned" ? <BadgeCheck size={20} /> : <Lock size={18} />}
                      </div>
                      <Badge tone={item.status === "Earned" ? "emerald" : "amber"}>{item.status}</Badge>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">Certificate of completion</p>
                      <p className="font-display mt-1 text-base font-bold">{item.title}</p>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="fp-muted">Issue date</span><span className="font-semibold fp-text">{item.issueDate}</span></div>
                    <div className="flex justify-between"><span className="fp-muted">Credential ID</span><span className="font-mono font-semibold fp-text">{item.credential}</span></div>
                    <div className="flex justify-between"><span className="fp-muted">Learning hours</span><span className="font-semibold fp-text">{item.hours}h</span></div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 border-t fp-divider pt-4">
                    {item.status === "Earned" ? (
                      <>
                        <SecondaryButton icon={ExternalLink} onClick={() => setPreview(item)}>Preview</SecondaryButton>
                        <SecondaryButton icon={Download}>Download</SecondaryButton>
                      </>
                    ) : (
                      <PrimaryButton icon={CheckCircle2} onClick={() => navigate(`/StudentDashboard/my-courses/${item.id}`)}>Continue course</PrimaryButton>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "var(--fp-overlay)" }}>
          <div className="w-full max-w-2xl rounded-2xl fp-card shadow-2xl">
            <div className="flex items-center justify-between border-b fp-divider p-4">
              <p className="font-display text-sm font-bold fp-text">Certificate preview</p>
              <button type="button" onClick={() => setPreview(null)} className="rounded-lg p-1.5 fp-muted hover:text-[#6D28D9]" aria-label="Close preview">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              <div className="rounded-2xl border-4 border-[#8B5CF6]/20 bg-[#F8FAFC] p-8 text-center dark:bg-[#071B33]">
                <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-[#6D28D9]">Foliopath 360</p>
                <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">Certificate of completion</p>
                <h3 className="font-display mt-3 text-2xl font-bold fp-text">{studentName}</h3>
                <p className="mt-4 text-sm fp-muted">has successfully completed</p>
                <p className="font-display mt-2 text-lg font-bold fp-text">{preview.title}</p>
                <div className="mx-auto mt-8 h-px w-24 bg-[#8B5CF6]" />
                <p className="mt-3 font-mono text-[11px] fp-muted">{preview.credential} · {preview.issueDate}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalPage>
  );
}
