-- 0015: tighten who may call database functions (defence in depth).
--
-- Supabase's security advisor flags SECURITY DEFINER functions that visitors
-- (anon) can call through /rest/v1/rpc. None of these was a real hole — each
-- admin function rejects non-admins itself, and trigger functions can't be run
-- through the API — but removing the access means a future mistake inside one of
-- them can't be reached by the public.
--
-- Deliberately left as they are:
--   is_admin()                — RLS policies call it for every visitor; revoking breaks public pages.
--   public_departures()       — the public booking calendar uses it.
--   admin_recovery_eligible() — the signed-out "forgot password" page calls it; it needs the server key.
--   analytics_* / admin_*     — admins are the "authenticated" role, so that role keeps access;
--                               every one of them checks is_admin() first.
--   rls_auto_enable()         — managed by Supabase itself.
--
-- Safe to re-run. Undo: see the bottom of the file.

-- Admin-only functions: signed-in users only (the function itself then checks is_admin()).
revoke execute on function public.admin_departure_stats(uuid[]) from public, anon;
revoke execute on function public.admin_extend_booking_hold(uuid) from public, anon;
revoke execute on function public.admin_set_private_request_status(uuid, text, text) from public, anon;
grant execute on function public.admin_departure_stats(uuid[]) to authenticated, service_role;
grant execute on function public.admin_extend_booking_hold(uuid) to authenticated, service_role;
grant execute on function public.admin_set_private_request_status(uuid, text, text) to authenticated, service_role;

-- Trigger functions: nobody calls these directly. Triggers keep firing, because
-- Postgres checks EXECUTE only when a trigger is created, not when it runs.
revoke execute on function public.bookings_guard_started_departure() from public, anon, authenticated;
revoke execute on function public.departures_guard_capacity() from public, anon, authenticated;

-- Undo:
-- grant execute on function public.admin_departure_stats(uuid[]) to public;
-- grant execute on function public.admin_extend_booking_hold(uuid) to public;
-- grant execute on function public.admin_set_private_request_status(uuid, text, text) to public;
-- grant execute on function public.bookings_guard_started_departure() to public;
-- grant execute on function public.departures_guard_capacity() to public;
