"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteBooking } from "../_actions/bookings";
import { deleteMessage } from "../_actions/messages";
import { errorMessage, fmt, t } from "../_lib/strings";
import { useToast } from "./Toast";
import { ConfirmDialog } from "./ConfirmDialog";
import { Btn } from "./ui";

const E = t.erase;

/**
 * Permanent delete for a booking request or a contact message, with a
 * confirmation step. "full" is the sidebar button with the when-to-delete
 * hint; "icon" is a compact table-row button.
 */
export function DeleteRecordButton({
  target,
  id,
  reference,
  variant = "full",
  redirectTo,
}: {
  target: "booking" | "message";
  id: string;
  reference: string;
  variant?: "full" | "icon";
  /** Where to go after deleting; omitted = stay and refresh the list. */
  redirectTo?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const label = target === "booking" ? E.deleteBooking : E.deleteMessage;

  return (
    <>
      {variant === "full" ? (
        <>
          <Btn variant="secondary" onClick={() => setOpen(true)} className="w-full !text-red-700">
            <Trash2 aria-hidden className="size-4" /> {label}
          </Btn>
          <p className="mt-2 text-xs text-bark">{E.hint}</p>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={fmt(E.deleteMessageLabel, { ref: reference })}
          title={label}
          className="inline-flex size-9 items-center justify-center rounded-lg text-bark ring-1 ring-ink/10 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      )}
      <ConfirmDialog
        open={open}
        title={E.title}
        body={fmt(target === "booking" ? E.bookingBody : E.messageBody, { ref: reference })}
        busy={pending}
        onClose={() => setOpen(false)}
        onConfirm={() =>
          start(async () => {
            const res = target === "booking" ? await deleteBooking(id) : await deleteMessage(id);
            if (!res.ok) {
              toast("error", errorMessage(res.error) ?? t.common.error);
              setOpen(false);
              return;
            }
            toast("success", t.common.deleted);
            setOpen(false);
            if (redirectTo) router.replace(redirectTo);
            router.refresh();
          })
        }
      />
    </>
  );
}
