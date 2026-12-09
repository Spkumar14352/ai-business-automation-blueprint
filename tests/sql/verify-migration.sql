-- Run against a scratch PostgreSQL 16 database AFTER the Supabase stubs and the migration.
\set ON_ERROR_STOP on
\echo '--- tables with RLS enabled'
select relname, relrowsecurity from pg_class where relname like 'pxd_%' and relkind = 'r' order by 1;

\echo '--- seed: one paid order + grant'
insert into pxd_orders (id, product_slug, region, provider, currency, amount_minor, buyer_email, status, test_mode, provider_order_id)
values ('11111111-1111-4111-8111-111111111111', 'ai-business-automation-blueprint', 'in', 'razorpay', 'INR', 49900, 'a@example.com', 'paid', true, 'order_A');
insert into pxd_download_grants (order_id, token_hash, expires_at, max_downloads)
values ('11111111-1111-4111-8111-111111111111', 'hash_ok', now() + interval '7 days', 2);

\echo '--- claim: ok, ok, then limit'
select * from pxd_claim_download('hash_ok', '127.0.0.1', 'psql');
select * from pxd_claim_download('hash_ok', '127.0.0.1', 'psql');
select * from pxd_claim_download('hash_ok', '127.0.0.1', 'psql');
\echo '--- claim: unknown token'
select * from pxd_claim_download('nope', null, null);

\echo '--- expired grant'
update pxd_download_grants set download_count = 0, expires_at = now() - interval '1 minute' where token_hash = 'hash_ok';
select * from pxd_claim_download('hash_ok', null, null);

\echo '--- refunded order revokes access'
update pxd_download_grants set expires_at = now() + interval '1 day' where token_hash = 'hash_ok';
update pxd_orders set status = 'refunded' where id = '11111111-1111-4111-8111-111111111111';
select * from pxd_claim_download('hash_ok', null, null);
\echo '--- partially refunded keeps access'
update pxd_orders set status = 'partially_refunded' where id = '11111111-1111-4111-8111-111111111111';
select * from pxd_claim_download('hash_ok', null, null);
\echo '--- explicit revoke'
update pxd_download_grants set revoked_at = now() where token_hash = 'hash_ok';
select * from pxd_claim_download('hash_ok', null, null);

\echo '--- download events recorded'
select count(*) as download_events from pxd_download_events;

\echo '--- one paid order per buyer (expect unique violation 23505)'
update pxd_orders set status = 'paid' where id = '11111111-1111-4111-8111-111111111111';
insert into pxd_orders (product_slug, region, provider, currency, amount_minor, buyer_email, status, test_mode, provider_order_id)
values ('ai-business-automation-blueprint', 'in', 'razorpay', 'INR', 49900, 'a@example.com', 'created', true, 'order_B');
do $$ begin
  update pxd_orders set status = 'paid' where provider_order_id = 'order_B';
  raise exception 'expected unique violation';
exception when unique_violation then raise notice 'OK: second paid order rejected (23505)';
end $$;
\echo '--- live and test orders are separate'
update pxd_orders set status = 'paid', test_mode = false where provider_order_id = 'order_B';
select provider_order_id, status, test_mode from pxd_orders order by provider_order_id;

\echo '--- webhook event idempotency (expect unique violation)'
insert into pxd_payment_events (provider, event_id, event_type, payload) values ('razorpay', 'evt_1', 'payment.captured', '{}');
do $$ begin
  insert into pxd_payment_events (provider, event_id, event_type, payload) values ('razorpay', 'evt_1', 'payment.captured', '{}');
  raise exception 'expected unique violation';
exception when unique_violation then raise notice 'OK: duplicate event rejected (23505)';
end $$;

\echo '--- status check constraint rejects unknown status'
do $$ begin
  update pxd_orders set status = 'shipped' where provider_order_id = 'order_B';
  raise exception 'expected check violation';
exception when check_violation then raise notice 'OK: invalid status rejected';
end $$;

\echo '--- anon/authenticated cannot execute the claim function'
select has_function_privilege('anon', 'pxd_claim_download(text,text,text)', 'execute') as anon_exec,
       has_function_privilege('authenticated', 'pxd_claim_download(text,text,text)', 'execute') as auth_exec,
       has_function_privilege('service_role', 'pxd_claim_download(text,text,text)', 'execute') as service_exec;
\echo '--- private bucket'
select id, public from storage.buckets;
