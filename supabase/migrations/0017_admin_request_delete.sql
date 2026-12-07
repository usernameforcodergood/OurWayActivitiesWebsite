-- 0017: admins can permanently delete booking requests and contact messages.
--
-- Needed to honour erasure requests (GDPR art. 17) and the retention period in
-- the privacy policy (24 months for requests that never became a booking).
-- Tailor-Made requests could already be deleted (0004).
--
-- A booking with a recorded (non-voided) payment or refund can NOT be deleted:
-- its records must be kept for tax purposes. Status history, notes, the email
-- log and payment rows go with the booking (on delete cascade); analytics
-- events keep no link to it (on delete set null).
--
-- Undo:
--   drop policy if exists "bookings admin delete" on public.bookings;
--   revoke delete on public.bookings from authenticated;
--   drop policy if exists "contact_messages admin delete" on public.contact_messages;
--   revoke delete on public.contact_messages from authenticated;

drop policy if exists "bookings admin delete" on public.bookings;
create policy "bookings admin delete" on public.bookings for delete to authenticated
  using (
    (select public.is_admin())
    and not exists (
      select 1 from public.booking_payments p
      where p.booking_id = bookings.id and p.voided_at is null
    )
  );
revoke delete on public.bookings from anon;
grant delete on public.bookings to authenticated;

drop policy if exists "contact_messages admin delete" on public.contact_messages;
create policy "contact_messages admin delete" on public.contact_messages for delete to authenticated
  using ((select public.is_admin()));
revoke delete on public.contact_messages from anon;
grant delete on public.contact_messages to authenticated;
