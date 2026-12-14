# Trust boundaries
Run on loopback in a trusted account. Do not expose the development server to a network. Use dedicated read-only source directories you control. The scanner skips symlink entries but is not hardened against simultaneous hostile filesystem changes. Large logs can exhaust memory. Prefer one collector process at a time. Local cache files are trusted. Delete and rebuild after suspected corruption.

Do not commit usage, secrets or logs. JSON imports reject unknown keys at every level, negative or fractional counts, invalid dates, unrecognized labels and repeated groups. Browser files have a 10 MB limit. Browser storage quotas may be lower. Keep an independent export. No credentials belong in browser code.

The [Hall gateway](HALL.md) validates Auth sessions server-side. Database functions restricted to the server role enforce ownership, revision, consent and publication constraints. Authenticated users have RLS-filtered reads and no direct write grants. Public reads use narrow projections. Keep the service credential only in the server runtime. The standalone CLI and extension have no Supabase credentials. The local test stack is disposable and unsuitable for public use. See the staging checklist before enabling any external access.

Report security bugs privately to maintainers with a synthetic reproduction, affected commit and platform. Keep real logs out of reports.
