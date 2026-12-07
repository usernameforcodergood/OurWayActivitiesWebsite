import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CalendarClock, CalendarRange, CheckCircle2, ClipboardList, Hourglass, Megaphone, MessageCircleQuestionMark, Plus, Undo2, Upload, Users, Wallet } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { athensToday } from "@/lib/cms/public";
import { fmt, t } from "../_lib/strings";
import { getDashboardData, nowMs } from "../_lib/queries";
import { getBookingDashboard } from "../_lib/booking-queries";
import { BookingStatusBadge, BtnLink, Card, PageHeader, StatusBadge, formatDate, formatDay, formatEurAdmin } from "../_components/ui";
import { AdminCalendar } from "../_components/AdminCalendar";
import { isIsoDate } from "../_lib/calendar";

// Request-time admin data; navigations may block.
export const instant = false;
export const metadata: Metadata = { title: t.dashboard.title };

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const [today, sp, now] = await Promise.all([athensToday(), searchParams, nowMs()]);
  const view = sp.view === "week" ? "week" : "month";
  const anchor = isIsoDate(sp.cal) ? sp.cal : today;
  const addDate = isIsoDate(sp.add) ? sp.add : undefined;
  const [d, b] = await Promise.all([getDashboardData(), getBookingDashboard(today)]);
  const D = t.dashboard;
  const athens = { timeZone: "Europe/Athens" } as const;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", ...athens }).format(now));
  const greeting = hour >= 5 && hour < 12 ? D.morning : D.evening;
  const dateLabel = new Intl.DateTimeFormat("el-GR", { weekday: "long", day: "numeric", month: "long", ...athens }).format(now);

  const stats = [
    { label: D.publishedExcursions, value: d.published, icon: CheckCircle2, href: "/admin/excursions?status=published", sub: `${D.totalExcursions}: ${d.total}` },
    { label: D.upcomingDepartures, value: b.upcomingDepartures, icon: CalendarClock, href: "/admin/bookings" },
    { label: D.pendingRequests, value: b.pendingCount, icon: Hourglass, href: "/admin/bookings?status=pending", sub: fmt(D.pendingPeople, { count: b.pendingPeople }), highlight: b.pendingCount > 0 },
    { label: D.confirmedBookings, value: b.confirmedCount, icon: ClipboardList, href: "/admin/bookings?status=confirmed", sub: fmt(D.confirmedPeople, { count: b.confirmedPeople }) },
    { label: D.newInquiries, value: b.newInquiries, icon: MessageCircleQuestionMark, href: "/admin/bookings?section=inquiries&status=new", highlight: b.newInquiries > 0 },
    { label: D.newPrivate, value: b.newPrivate, icon: Users, href: "/admin/tailor-made?status=new", highlight: b.newPrivate > 0 },
    {
      label: t.payments.dashboardOpen,
      value: formatEurAdmin(b.paymentsOpenEur),
      icon: Wallet,
      href: "/admin/bookings?payment=open",
      sub: fmt(t.payments.dashboardOpenSub, { count: b.paymentsOpenCount }),
      highlight: b.paymentsOpenCount > 0,
    },
    {
      label: t.payments.dashboardRefunds,
      value: formatEurAdmin(b.refundsDueEur),
      icon: Undo2,
      href: "/admin/bookings?payment=refund",
      sub: fmt(t.payments.dashboardRefundsSub, { count: b.refundsDueCount }),
      highlight: b.refundsDueCount > 0,
    },
    { label: D.totalAnnouncements, value: d.annTotal, icon: Megaphone, href: "/admin/announcements", sub: fmt(D.activeAnnouncements, { count: d.annActive }) },
  ];

  return (
    <>
      <PageHeader
        eyebrow={D.title}
        title={greeting}
        description={`${dateLabel.charAt(0).toUpperCase()}${dateLabel.slice(1)} · ${D.summary}`}
        actions={
          <>
            <BtnLink href="/admin/bookings?status=pending" variant="secondary">
              <Hourglass aria-hidden className="size-4" />
              {D.viewPending}
            </BtnLink>
            <BtnLink href="/admin/excursions/new">
              <Plus aria-hidden className="size-4" />
              {D.newExcursion}
            </BtnLink>
          </>
        }
      />

      {b.failures.length > 0 && (
        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-950">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle aria-hidden className="size-4" /> {D.emailFailures} ({b.failures.length})
          </p>
          <p className="mt-1 text-xs">{D.emailFailuresHint}</p>
          <ul className="mt-2 space-y-1 text-xs">
            {b.failures.map((f) => (
              <li key={f.id}>
                <Link
                  href={f.booking_id ? `/admin/bookings/${f.booking_id}` : `/admin/tailor-made/${f.private_request_id}`}
                  className="underline underline-offset-2"
                >
                  {(t.bookings.emailKinds as Record<string, string>)[f.kind] ?? f.kind} — {f.recipient} — {formatDate(f.created_at, true)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, href, sub, highlight }) => (
          <li key={label}>
            <Link
              href={href}
              className="admin-card group relative flex h-full flex-col gap-4 p-4 transition sm:p-5 duration-300 ease-out-expo hover:bg-white/85 hover:shadow-[0_22px_44px_-24px_rgb(28_56_80/0.6)] motion-safe:hover:-translate-y-1"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-turquoise/45 to-turquoise/15 text-deep-teal ring-1 ring-white/80">
                  <Icon aria-hidden className="size-5" />
                </span>
                {highlight ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-right text-[0.68rem] font-semibold leading-tight text-amber-900 ring-1 ring-amber-200 sm:px-2.5">{D.needsAction}</span>
                ) : (
                  <ArrowUpRight aria-hidden className="size-4 text-bark/0 transition group-hover:text-bark" />
                )}
              </span>
              <span>
                <span className="block text-2xl font-semibold leading-none tracking-tight tabular-nums text-ink sm:text-[1.75rem]">{value}</span>
                <span className="mt-2 block text-sm font-medium text-ink/85">{label}</span>
                {sub && <span className="mt-0.5 block text-xs text-bark">{sub}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <AdminCalendar view={view} anchor={anchor} today={today} addDate={addDate} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-6">
          <Card>
            <h2 className="mb-4 text-lg font-semibold">{D.recentBookings}</h2>
            {b.recent.length === 0 ? (
              <p className="text-sm text-bark">{D.recentBookingsEmpty}</p>
            ) : (
              <ul className="divide-y divide-ink/8">
                {b.recent.map((r) => (
                  <li key={r.id}>
                    <Link href={`/admin/bookings/${r.id}`} className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-stone/50">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          <span className="font-mono text-xs text-deep-teal">{r.reference}</span> {r.full_name} · {r.participants}
                        </span>
                        <span className="block truncate text-xs text-bark">
                          {r.excursion_title_el || r.excursion_title_en} · {r.kind === "interest" ? t.bookings.interest : formatDay(r.departure_date, r.departure_time)} ·{" "}
                          {formatDate(r.status_changed_at, true)}
                        </span>
                      </span>
                      <BookingStatusBadge status={r.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold">{D.fullDepartures}</h2>
            {b.full.length === 0 ? (
              <p className="text-sm text-bark">{D.fullDeparturesEmpty}</p>
            ) : (
              <ul className="divide-y divide-ink/8 text-sm">
                {b.full.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link href={`/admin/excursions/${f.excursion?.id}`} className="min-w-0 truncate hover:underline">
                      {formatDay(f.departure_date, f.departure_time)} · {f.excursion?.title_el || f.excursion?.title_en}
                    </Link>
                    <span className="shrink-0 tabular-nums text-bark">
                      {f.held}
                      {f.capacity != null && ` / ${f.capacity}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold">{D.recent}</h2>
            {d.recent.length === 0 ? (
              <p className="text-sm text-bark">{D.recentEmpty}</p>
            ) : (
              <ul className="divide-y divide-ink/8">
                {d.recent.map((r) => (
                  <li key={`${r.kind}-${r.id}`}>
                    <Link
                      href={`/admin/${r.kind === "excursion" ? "excursions" : "announcements"}/${r.id}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-stone/50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{r.title_el || r.title_en || t.common.untitled}</span>
                        <span className="text-xs text-bark">
                          {r.kind === "excursion" ? D.typeExcursion : D.typeAnnouncement} · {formatDate(r.updated_at, true)}
                        </span>
                      </span>
                      <StatusBadge status={r.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="lg:self-start">
          <h2 className="mb-4 text-lg font-semibold">{D.quick}</h2>
          <div className="flex flex-col gap-2">
            <BtnLink href="/admin/excursions/new">
              <Plus aria-hidden className="size-4" />
              {D.newExcursion}
            </BtnLink>
            <BtnLink href="/admin/excursions/new?kind=event" variant="secondary">
              <Plus aria-hidden className="size-4" />
              {D.newEvent}
            </BtnLink>
            <BtnLink href="/admin/bookings?status=pending" variant="secondary">
              <Hourglass aria-hidden className="size-4" />
              {D.viewPending}
            </BtnLink>
            <BtnLink href="/admin/excursions?status=published" variant="secondary">
              <CalendarRange aria-hidden className="size-4" />
              {D.managePublished}
            </BtnLink>
            <BtnLink href="/admin/announcements/new" variant="secondary">
              <Plus aria-hidden className="size-4" />
              {D.newAnnouncement}
            </BtnLink>
            <BtnLink href="/admin/media" variant="secondary">
              <Upload aria-hidden className="size-4" />
              {D.uploadMedia}
            </BtnLink>
          </div>
        </Card>
      </div>
    </>
  );
}
