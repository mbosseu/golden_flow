-- Golden Flow — schéma initial (cahier des charges §7)
-- À exécuter une fois dans Supabase : SQL Editor → coller → Run.
-- Principe de sécurité : chaque organisateur ne voit que ses événements ; le public ne lit une page
-- que si elle est publiée ; seul le serveur (webhook Stripe) peut publier une page.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Événements (une page d'invitation)
-- ---------------------------------------------------------------------------
create table public.events (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slug          text unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  status        text not null default 'brouillon' check (status in ('brouillon', 'publie')),
  plan          text check (plan in ('essentiel', 'premium')),
  draft         jsonb not null default '{}'::jsonb,   -- contenu saisi dans l'assistant (type Draft)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  published_at  timestamptz,
  constraint draft_size check (pg_column_size(draft) < 200000) -- les photos sont dans Storage, pas ici
);
create index events_owner_idx on public.events (owner_id);

-- ---------------------------------------------------------------------------
-- Confirmations de présence (réponses des invités, sans compte)
-- ---------------------------------------------------------------------------
create table public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events (id) on delete cascade,
  attending   boolean not null,
  name        text not null check (char_length(name) between 2 and 80),
  phone       text not null default '' check (char_length(phone) <= 30),
  guests      int not null default 1 check (guests between 0 and 10),
  message     text not null default '' check (char_length(message) <= 500),
  created_at  timestamptz not null default now()
);
create index rsvps_event_idx on public.rsvps (event_id);

-- ---------------------------------------------------------------------------
-- Paiements (écrits uniquement par le webhook Stripe, avec la clé serveur)
-- ---------------------------------------------------------------------------
create table public.payments (
  id                 uuid primary key default gen_random_uuid(),
  event_id           uuid not null references public.events (id) on delete cascade,
  plan               text not null check (plan in ('essentiel', 'premium')),
  amount_cents       int not null,
  currency           text not null,
  status             text not null default 'en_attente' check (status in ('en_attente', 'paye', 'rembourse')),
  stripe_session_id  text unique,
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Tarifs par formule et par région (modifiables sans redéployer)
-- ---------------------------------------------------------------------------
create table public.prices (
  plan          text not null check (plan in ('essentiel', 'premium')),
  region        text not null,            -- 'europe', 'afrique-ouest', 'monde'…
  currency      text not null,            -- 'eur', 'xof', 'usd'
  amount_cents  int not null,
  primary key (plan, region)
);
insert into public.prices (plan, region, currency, amount_cents) values
  ('essentiel', 'europe', 'eur', 900),
  ('premium',   'europe', 'eur', 1900),
  ('essentiel', 'afrique-ouest', 'xof', 6000),    -- 6 000 FCFA : le FCFA n'a pas de centimes, Stripe le compte en unités
  ('premium',   'afrique-ouest', 'xof', 12000);   -- 12 000 FCFA

-- ---------------------------------------------------------------------------
-- updated_at automatique
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Sécurité ligne par ligne (RLS)
-- ---------------------------------------------------------------------------
alter table public.events   enable row level security;
alter table public.rsvps    enable row level security;
alter table public.payments enable row level security;
alter table public.prices   enable row level security;

-- Organisateur : ses événements uniquement.
create policy "organisateur lit ses événements" on public.events
  for select to authenticated using (owner_id = auth.uid());
create policy "organisateur crée ses événements" on public.events
  for insert to authenticated with check (owner_id = auth.uid() and status = 'brouillon' and plan is null and slug is null);
create policy "organisateur modifie ses événements" on public.events
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "organisateur supprime ses événements" on public.events
  for delete to authenticated using (owner_id = auth.uid());

-- L'organisateur ne peut modifier que le contenu : la publication (statut, formule, adresse)
-- est réservée au serveur après paiement.
revoke update on public.events from authenticated;
grant update (draft) on public.events to authenticated;

-- Invités : peuvent répondre uniquement à une page publiée en formule Premium.
create policy "invité répond à une page premium publiée" on public.rsvps
  for insert to anon, authenticated
  with check (exists (
    select 1 from public.events e
    where e.id = event_id and e.status = 'publie' and e.plan = 'premium'
  ));
-- Organisateur : lit et retire les réponses de ses propres événements.
create policy "organisateur lit les réponses" on public.rsvps
  for select to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner_id = auth.uid()));
create policy "organisateur retire une réponse" on public.rsvps
  for delete to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner_id = auth.uid()));

-- Organisateur : voit ses paiements (lecture seule).
create policy "organisateur lit ses paiements" on public.payments
  for select to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner_id = auth.uid()));

-- Tout le monde peut lire les tarifs.
create policy "tarifs publics" on public.prices for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------------
-- Lecture publique d'une page : une fonction qui ne renvoie que le nécessaire
-- (pas l'identifiant de l'organisateur, pas les brouillons).
-- ---------------------------------------------------------------------------
create or replace function public.public_event(p_slug text)
returns table (id uuid, slug text, plan text, draft jsonb)
language sql stable security definer set search_path = public as $$
  select e.id, e.slug, e.plan, e.draft
  from public.events e
  where e.slug = p_slug and e.status = 'publie'
    and (nullif(e.draft->>'date', '') is null or nullif(e.draft->>'date', '')::date > now()::date - interval '12 months');
$$;
revoke all on function public.public_event(text) from public;
grant execute on function public.public_event(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Photos : dossier par organisateur, lecture publique (les pages sont publiques)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('photos', 'photos', true)
  on conflict (id) do nothing;

create policy "organisateur envoie ses photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "organisateur supprime ses photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- RGPD : suppression des réponses 12 mois après l'événement.
-- À planifier une fois par jour (Supabase → Database → Cron) : select public.purge_old_rsvps();
-- ---------------------------------------------------------------------------
create or replace function public.purge_old_rsvps() returns void language sql security definer set search_path = public as $$
  delete from public.rsvps r using public.events e
  where r.event_id = e.id
    and nullif(e.draft->>'date', '') is not null
    and nullif(e.draft->>'date', '')::date < now()::date - interval '12 months';
$$;
revoke all on function public.purge_old_rsvps() from public, anon, authenticated;
