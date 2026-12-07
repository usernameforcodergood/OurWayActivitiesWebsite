"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/cms/schemas";

const input = z.object({ id: z.uuid(), status: z.enum(["new", "in_progress", "closed"]) });

/** Changes a contact message's status (admin only; checked again by the database). */
export async function setMessageStatus(values: z.input<typeof input>): Promise<ActionResult> {
  await requireAdmin();
  const parsed = input.safeParse(values);
  if (!parsed.success) return { ok: false, error: "generic" };
  const db = await createSupabaseServerClient();
  const { error } = await db.rpc("admin_set_contact_status", { p_id: parsed.data.id, p_status: parsed.data.status });
  if (error) {
    console.error("[admin] message status:", error.message);
    return { ok: false, error: "generic" };
  }
  return { ok: true };
}

/** Permanently deletes a contact message (admin only; delete policy in migration 0017). */
export async function deleteMessage(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "generic" };
  const db = await createSupabaseServerClient();
  const { error, count } = await db.from("contact_messages").delete({ count: "exact" }).eq("id", id);
  if (error || !count) {
    console.error("[admin] message delete:", error?.code, error?.message);
    return { ok: false, error: "generic" };
  }
  return { ok: true };
}
