import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "../_components/AdminShell";
import { ToastProvider } from "../_components/Toast";
import { getNavCounts } from "../_lib/booking-queries";

export const instant = false;

/** Every page in this group is admin-only; checked on the server. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = await getNavCounts().catch(() => ({ bookings: 0, privateRequests: 0, messages: 0 }));
  return (
    <ToastProvider>
      <AdminShell email={admin.email} counts={counts}>
        {children}
      </AdminShell>
    </ToastProvider>
  );
}
