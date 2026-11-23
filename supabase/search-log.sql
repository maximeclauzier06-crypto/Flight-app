-- ---------------------------------------------------------------------------
-- Halfway Trips — the anonymous search log
--
-- Run this ONCE in Supabase: Dashboard → SQL Editor → New query → paste all of
-- this → Run. (Running it again is harmless.)
--
-- One row per search made on halfwaytrips.com (the search-flights function
-- writes it, after answering): the airports, how many people, where to, the
-- kind of stay, how far ahead, what it found. Never who: no IP address, no
-- account, and the time is rounded to the hour. Searches on your own
-- computer and the price alerts' morning checks are not counted.
--
-- Nobody can read it through the website: only you, here in the dashboard
-- (and the function, which can only add rows). To see the numbers: Table
-- Editor → the search_… views below, or SQL Editor →
--   select * from search_overview;
-- ---------------------------------------------------------------------------

create table if not exists public.search_log (
  id bigint generated always as identity primary key,
  searched_at timestamptz not null default date_trunc('hour', now()),  -- rounded to the hour
  why text check (char_length(why) <= 16),         -- what started it: bar, gap, stay, currency, retry, suggest, place — or wider (an automatic re-run with a bigger gap)
  origins text[] not null check (cardinality(origins) between 2 and 8),  -- the departures' codes, e.g. {STO,PAR}
  counts int[] not null,                            -- how many people from each
  travellers int not null check (travellers between 2 and 72),
  destination text check (char_length(destination) <= 8),             -- null = Anywhere
  destination_name text check (char_length(destination_name) <= 80),
  stay text check (stay in ('weekend', 'long', 'week', 'nights', 'dates')),
  nights int,
  depart_date date,                                 -- only for exact dates
  lead_days int,                                    -- days from the search to the departure (exact dates)
  max_gap_hours numeric,
  currency text check (char_length(currency) <= 3),
  found int,                                        -- Anywhere: places that work for everyone; one destination: dates that do
  good_places int,                                  -- Anywhere: good places (cheap for each, not on the same dates yet)
  cheapest_total numeric,                           -- the cheapest total found, in `currency`
  top_destination text check (char_length(top_destination) <= 8),     -- Anywhere: the cheapest place found
  elapsed_ms int
);
create index if not exists search_log_time on public.search_log (searched_at);

-- No rules at all for the website's keys: they can neither read nor add rows.
alter table public.search_log enable row level security;
revoke all on public.search_log from anon, authenticated;

-- ---- Ready-made views (only the searches people started: not the "wider" re-runs) ----

-- Everything in one row
create or replace view public.search_overview with (security_invoker = true) as
select
  count(*)                                                   as searches,
  count(distinct array_to_string(array(select unnest(origins) order by 1), '+')) as different_city_pairs,
  round(avg(travellers), 1)                                  as avg_travellers,
  round(100.0 * count(*) filter (where destination is null) / nullif(count(*), 0)) as pct_anywhere,
  round(100.0 * count(*) filter (where cardinality(origins) > 2) / nullif(count(*), 0)) as pct_three_or_more_cities,
  round(100.0 * count(*) filter (where found > 0) / nullif(count(*), 0)) as pct_with_a_match,
  min(searched_at)::date                                     as first_day,
  max(searched_at)::date                                     as last_day
from public.search_log
where why is distinct from 'wider';

-- The departures people search together most ("PAR + STO")
create or replace view public.search_top_pairs with (security_invoker = true) as
select
  array_to_string(array(select unnest(origins) order by 1), ' + ') as departures,
  count(*)                          as searches,
  round(avg(travellers), 1)         as avg_travellers,
  max(searched_at)::date            as last_searched
from public.search_log
where why is distinct from 'wider'
group by 1
order by searches desc, last_searched desc
limit 100;

-- Where people want to go, when they choose a place
create or replace view public.search_top_destinations with (security_invoker = true) as
select destination, max(destination_name) as name, count(*) as searches, max(searched_at)::date as last_searched
from public.search_log
where destination is not null and why is distinct from 'wider'
group by destination
order by searches desc
limit 100;

-- For "Anywhere": the places that come out cheapest most often
create or replace view public.search_top_meeting_places with (security_invoker = true) as
select top_destination as destination, count(*) as times_cheapest
from public.search_log
where top_destination is not null and why is distinct from 'wider'
group by top_destination
order by times_cheapest desc
limit 100;

-- Searches per day
create or replace view public.search_daily with (security_invoker = true) as
select searched_at::date as day, count(*) as searches, sum(travellers) as travellers
from public.search_log
where why is distinct from 'wider'
group by 1
order by 1 desc;

-- Weekends, long weekends, weeks...; group sizes; how far ahead (exact dates)
create or replace view public.search_stays with (security_invoker = true) as
select stay, count(*) as searches, round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from public.search_log where why is distinct from 'wider' group by stay order by searches desc;

create or replace view public.search_group_sizes with (security_invoker = true) as
select travellers, cardinality(origins) as cities, count(*) as searches
from public.search_log where why is distinct from 'wider' group by 1, 2 order by searches desc;

create or replace view public.search_lead_time with (security_invoker = true) as
select
  case when lead_days < 14 then '0–2 weeks' when lead_days < 31 then '2–4 weeks' when lead_days < 62 then '1–2 months' else '2+ months' end as how_far_ahead,
  count(*) as searches
from public.search_log
where lead_days is not null and why is distinct from 'wider'
group by 1 order by min(lead_days);

-- (the views are for you in the dashboard only)
revoke all on public.search_overview, public.search_top_pairs, public.search_top_destinations, public.search_top_meeting_places,
  public.search_daily, public.search_stays, public.search_group_sizes, public.search_lead_time from anon, authenticated;
