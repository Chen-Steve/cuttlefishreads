-- Public and translator view counts are incremented in-house again.
-- Google Analytics stays a private admin traffic source and no longer
-- overwrites novels.view_count.

comment on column public.novels.view_count is
  'In-house novel and chapter page views shown to readers and translators.';

revoke all on function public.record_novel_view(text) from public;
revoke all on function public.record_novel_view(text) from anon, authenticated;
grant execute on function public.record_novel_view(text) to service_role;
