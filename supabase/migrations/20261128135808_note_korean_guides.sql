-- Editorial explanations, never private reference analyses or automatic paid AI output.
create table public.note_korean_guides (
 note_id uuid primary key,
 org_id uuid not null,
 source_hash text not null check(source_hash ~ '^[a-f0-9]{64}$'),
 title_ko text not null check(length(btrim(title_ko)) between 0 and 200),
 summary_ko text not null check(length(btrim(summary_ko)) between 0 and 800),
 takeaway_ko text not null check(length(btrim(takeaway_ko)) between 0 and 500),
 idea_ko text not null check(length(btrim(idea_ko)) between 0 and 500),
 published boolean not null default false,
 revision integer not null default 1 check(revision>0),
 updated_at timestamptz not null default now(),
 check(not published or (length(btrim(title_ko))>0 and length(btrim(summary_ko))>0 and length(btrim(takeaway_ko))>0 and length(btrim(idea_ko))>0)),
 foreign key(org_id,note_id) references public.notes(org_id,id) on delete cascade
);
alter table public.note_korean_guides enable row level security;
create policy guide_read on public.note_korean_guides for select to authenticated
 using(app.is_member(org_id) and (published or app.has_role(org_id,array['org_admin']))
 and exists(select 1 from public.notes n where n.id=note_id and n.org_id=note_korean_guides.org_id));
create policy guide_admin on public.note_korean_guides for all to authenticated
 using(app.has_role(org_id,array['org_admin']) and exists(select 1 from public.notes n where n.id=note_id and n.org_id=note_korean_guides.org_id))
 with check(app.has_role(org_id,array['org_admin']) and exists(select 1 from public.notes n where n.id=note_id and n.org_id=note_korean_guides.org_id));
revoke all on public.note_korean_guides from public,anon,authenticated;
grant select,insert on public.note_korean_guides to authenticated;
grant update(source_hash,title_ko,summary_ko,takeaway_ko,idea_ko,published,revision,updated_at) on public.note_korean_guides to authenticated;
grant all on public.note_korean_guides to service_role;
