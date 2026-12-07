-- Adds an Electronics category for laptops, phones, TVs and the like, which
-- were being filed under "other" (shown as "Items for Sale in Kenya").
--
-- Additive only. A new enum value cannot be used in the same transaction that
-- adds it, so moving the two existing listings is a separate step:
-- supabase/electronics-recategorise.sql (run it after this migration).
alter type public.asset_category add value if not exists 'electronics';
