import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck, Filter, Settings2 } from "lucide-react";
import { usePortalNotifications } from "./portalApi";
import {
  ActivityIcon,
  Badge,
  Card,
  EmptyState,
  FilterGroup,
  PageHeader,
  PortalPage,
  SectionHeading,
} from "./PortalUI";

const filters = [
  { value: "All", label: "All" },
  { value: "learning", label: "Learning" },
  { value: "payment", label: "Payments" },
  { value: "achievement", label: "Achievements" },
  { value: "system", label: "System" },
];

export default function NotificationsScreen() {
  const { notifications, isLoading } = usePortalNotifications();
  const [items, setItems] = useState(notifications);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    setItems(notifications);
  }, [notifications]);
  const visible = filter === "All" ? items : items.filter((item) => item.type === filter);
  const unread = items.filter((item) => item.unread).length;

  const markRead = (id) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)));
  };

  const markAllRead = () => {
    setItems((current) => current.map((item) => ({ ...item, unread: false })));
  };

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Updates"
          title="Notifications"
          description="Stay informed about your courses, achievements, payments, and account."
          actions={
            <>
              <Badge tone="emerald">{unread} unread</Badge>
              <button type="button" onClick={markAllRead} className="fp-secondary-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-xs">
                <CheckCheck size={15} /> Mark all read
              </button>
            </>
          }
        />

        <Card className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider fp-muted"><Filter size={12} /> Filter updates</p>
              <FilterGroup options={filters} value={filter} onChange={setFilter} />
            </div>
            <button type="button" className="fp-secondary-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
              <Settings2 size={14} /> Preferences
            </button>
          </div>
        </Card>

        {visible.length === 0 ? (
          <EmptyState icon={Bell} title={isLoading ? "Loading notifications" : "No notifications here"} description={isLoading ? "Checking your latest updates." : "You are all caught up in this category."} />
        ) : (
          <Card className="overflow-hidden">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => markRead(item.id)}
                className={`flex w-full items-start gap-3 border-b p-4 text-left transition-colors last:border-0 hover:bg-[var(--fp-surface-soft)] sm:p-5 ${
                  item.unread ? "border-l-4 border-l-[#8B5CF6]" : ""
                }`}
                style={{ borderBottomColor: "var(--fp-border)" }}
              >
                <ActivityIcon type={item.type} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold fp-text">{item.title}</p>
                    {item.unread && <Badge tone="emerald">New</Badge>}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed fp-muted">{item.detail}</p>
                  <p className="mt-1.5 text-[10px] fp-muted">{item.time}</p>
                </div>
                {item.unread && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full fp-soft-card text-[#6D28D9]">
                    <Check size={14} />
                  </span>
                )}
              </button>
            ))}
          </Card>
        )}

        <Card className="p-5">
          <SectionHeading title="Notification preferences" description="Control which updates appear in your inbox." />
          <div className="grid gap-3 sm:grid-cols-3">
            {["Course updates", "Payment receipts", "Weekly progress"].map((label) => (
              <div key={label} className="flex items-center justify-between rounded-xl fp-soft-card p-3">
                <span className="text-xs font-semibold fp-text">{label}</span>
                <Badge tone="emerald">On</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PortalPage>
  );
}
