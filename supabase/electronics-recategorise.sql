-- Run AFTER migrations/20261207000001_electronics_category.sql has been applied.
-- Moves the two live electronics listings out of "other". Touches 2 rows.
--
-- Undo: update public.user_listings set category = 'other'
--       where slug in ('hp-elitebook-840-g8-mwt7aeas', 'samsung-galaxy-a57-mwt732sp');

update public.user_listings
   set category = 'electronics'
 where slug in ('hp-elitebook-840-g8-mwt7aeas', 'samsung-galaxy-a57-mwt732sp')
   and category = 'other';

select slug, category, status from public.user_listings
 where slug in ('hp-elitebook-840-g8-mwt7aeas', 'samsung-galaxy-a57-mwt732sp');
