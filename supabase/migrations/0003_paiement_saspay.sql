-- Paiement SasPay (checkout hébergé). Exécuter après 0001 et 0002.
-- Seul le serveur (clé service_role) écrit les paiements et publie une page payée.

alter table public.payments rename column stripe_session_id to provider_session_id;
alter table public.payments
  add column if not exists provider        text not null default 'saspay',
  add column if not exists transaction_id  text,
  add column if not exists charged         text,   -- ce que le payeur a déboursé (chaîne décimale SasPay)
  add column if not exists net_amount      text,   -- ce qui revient à Golden Flow
  add column if not exists paid_at         timestamptz,
  add column if not exists owner_id        uuid references auth.users (id) on delete set null;

-- Tarifs en FCFA au format SasPay (chaînes décimales) : utilisés par le serveur.
alter table public.prices add column if not exists amount_decimal text;
update public.prices set amount_decimal = amount_cents::text || '.00' where currency = 'xof';
update public.prices set amount_decimal = to_char(amount_cents / 100.0, 'FM999999990.00') where currency <> 'xof';

-- Publication d'une page PAYÉE : appelée uniquement par le serveur après vérification SUCCESS.
create or replace function public.publish_event_paid(p_event uuid, p_plan text, p_slug text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  s    text;
  base text;
  n    int := 2;
  cur  text;
begin
  if p_plan not in ('essentiel', 'premium') then
    raise exception 'formule inconnue';
  end if;
  select e.slug into cur from public.events e where e.id = p_event;
  if not found then
    raise exception 'événement introuvable';
  end if;
  if cur is not null then
    s := cur;
  else
    base := left(coalesce(nullif(regexp_replace(lower(p_slug), '[^a-z0-9-]', '', 'g'), ''), 'invitation'), 50);
    s := base;
    while exists (select 1 from public.events e where e.slug = s)
          or s in ('awa-et-karim', 'fatou-30-ans', 'bienvenue-moussa', 'apercu', 'creer', 'admin') loop
      s := base || '-' || n;
      n := n + 1;
    end loop;
  end if;
  update public.events
     set slug = s, plan = p_plan, status = 'publie', published_at = coalesce(published_at, now())
   where id = p_event;
  return s;
end $$;

revoke all on function public.publish_event_paid(uuid, text, text) from public, anon, authenticated;
grant execute on function public.publish_event_paid(uuid, text, text) to service_role;
