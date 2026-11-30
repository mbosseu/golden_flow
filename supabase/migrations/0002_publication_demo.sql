-- Publication de DÉMONSTRATION (sans paiement), en attendant Stripe.
-- Seul le propriétaire peut publier son événement. À SUPPRIMER quand le webhook Stripe sera branché :
--   drop function public.publish_event_demo(uuid, text, text);

create or replace function public.publish_event_demo(p_event uuid, p_plan text, p_slug text)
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

  select e.slug into cur from public.events e where e.id = p_event and e.owner_id = auth.uid();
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

revoke all on function public.publish_event_demo(uuid, text, text) from public, anon;
grant execute on function public.publish_event_demo(uuid, text, text) to authenticated;
