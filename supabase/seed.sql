-- VanaTrack Sample Dataset (Idempotent — prevents duplicate insertion by project name)
-- Run this in Supabase SQL Editor if you need to re-seed or if RLS blocks anon inserts.

with sample_projects (
  name,
  location,
  category,
  description,
  target,
  achieved,
  unit,
  start_date,
  end_date,
  status
) as (
  values
    (
      'Bengaluru Tree Plantation',
      'Bengaluru',
      'Tree Plantation',
      'Community-driven urban afforestation drive planting native shade and fruit-bearing saplings across Bengaluru wards.',
      1000,
      600,
      'trees',
      date '2026-01-10',
      date '2026-12-20',
      'active'
    ),
    (
      'Lake Restoration Initiative',
      'Mysuru',
      'Water Conservation',
      'Desilting, bund strengthening, and wetland buffer restoration to improve groundwater recharge and lake water quality in Mysuru.',
      500,
      350,
      'units',
      date '2026-02-01',
      date '2026-11-30',
      'active'
    ),
    (
      'Plastic Waste Reduction',
      'Bengaluru',
      'Waste Management',
      'Source-segregation awareness, neighborhood collection hubs, and recycling partnerships to divert single-use plastics from landfills.',
      2000,
      2000,
      'kg',
      date '2025-10-01',
      date '2026-05-31',
      'completed'
    ),
    (
      'Solar Village Initiative',
      'Tumakuru',
      'Renewable Energy',
      'Deploying decentralized rooftop solar installations for rural households, schools, and agricultural micro-grids in Tumakuru.',
      100,
      45,
      'installations',
      date '2026-03-15',
      date '2027-03-15',
      'active'
    ),
    (
      'Biodiversity Conservation',
      'Coorg',
      'Biodiversity',
      'Habitat corridor protection and ecological baseline monitoring for native flora and fauna across Coorg forest-edge landscapes.',
      500,
      250,
      'species',
      date '2026-01-20',
      date '2026-12-31',
      'active'
    ),
    (
      'Urban Green Cover',
      'Bengaluru',
      'Tree Plantation',
      'Expanding street-side canopy cover and pocket parks in high-density Bengaluru neighborhoods to mitigate urban heat islands.',
      1500,
      1500,
      'trees',
      date '2025-08-01',
      date '2026-04-30',
      'completed'
    )
)
insert into public.projects (
  name,
  location,
  category,
  description,
  target,
  achieved,
  unit,
  start_date,
  end_date,
  status
)
select
  sp.name,
  sp.location,
  sp.category,
  sp.description,
  sp.target,
  sp.achieved,
  sp.unit,
  sp.start_date,
  sp.end_date,
  sp.status
from sample_projects sp
where not exists (
  select 1
  from public.projects existing
  where lower(existing.name) = lower(sp.name)
);
