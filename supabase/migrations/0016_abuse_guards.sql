-- 0016: guards against abuse of the public endpoints (defence in depth).
--
-- 1. Analytics can never fill the database. /api/collect accepts posts from
--    anyone (its same-origin check only stops browsers), so a script could
--    write millions of events and push the database past the free plan's
--    500 MB, which makes it read-only — and then booking, tailor-made and
--    contact requests could no longer be saved. analytics_ingest_capped()
--    stops recording once the two analytics tables reach 150 MB; everything
--    else keeps working. The API calls this function instead of
--    analytics_ingest() directly.
--
-- 2. An index for the receipt-email throttle: the public form routes count
--    recent receipts per address and site-wide before emailing a visitor.
--
-- 3. Visitors (anon) never write the tables below; RLS already refuses it.
--    Removing the table privileges as well means a future policy mistake
--    still can't open them to writes.
--
-- Apply this BEFORE deploying the code that calls analytics_ingest_capped().
-- Safe to re-run. Undo: see the bottom of the file.

-- 1. Size-capped analytics ingestion -----------------------------------------
create or replace function public.analytics_ingest_capped(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if pg_catalog.pg_total_relation_size('public.analytics_events')
     + pg_catalog.pg_total_relation_size('public.analytics_sessions') > 150 * 1024 * 1024 then
    return jsonb_build_object('ok', false, 'error', 'capacity');
  end if;
  return public.analytics_ingest(p);
end;
$$;
revoke all on function public.analytics_ingest_capped(jsonb) from public, anon, authenticated;
grant execute on function public.analytics_ingest_capped(jsonb) to service_role;

-- 2. Receipt throttle lookups -------------------------------------------------
create index if not exists email_notifications_receipts_idx
  on public.email_notifications (recipient, created_at desc)
  where kind in ('booking_received', 'private_received');

-- 3. No write privileges for visitors on tables they never write -------------
revoke insert, update, delete, truncate on
  public.admin_users, public.media, public.excursions, public.excursion_images,
  public.announcements, public.site_settings, public.departures,
  public.journeys, public.journey_images, public.request_notes, public.email_notifications
from anon;

-- Undo (run only to roll back; deploy the old /api/collect first):
-- drop function if exists public.analytics_ingest_capped(jsonb);
-- drop index if exists public.email_notifications_receipts_idx;
-- grant insert, update, delete, truncate on
--   public.admin_users, public.media, public.excursions, public.excursion_images,
--   public.announcements, public.site_settings, public.departures,
--   public.journeys, public.journey_images, public.request_notes, public.email_notifications
-- to anon;
