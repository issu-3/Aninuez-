# ANINUEZ Supabase setup — ready to apply

Prepared in advance so integration is plug-in only once the project exists.
Nothing here is live yet; the site still runs on static data + localStorage.

## User steps (one time)
1. supabase.com/dashboard — sign up with Google, New project `aninuez`, Free plan.
2. Settings > API: copy Project URL + anon public key (never service_role).
3. Authentication > Providers > Email: turn OFF public sign-ups.
4. Authentication > Users: manually create one admin user (email + password).
5. Send Project URL + anon key to JUMI.

## Then JUMI does
1. Run `schema.sql` in SQL Editor (articles table + RLS: public read published, admin-only writes).
2. Wire `js/data.js` readers + `js/admin.js` to Supabase REST with anon key + admin login.
3. Seed existing 30 articles, QA as real tester, redeploy to aninuez.vercel.app.
