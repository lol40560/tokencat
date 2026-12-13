# Trust boundaries
Run on loopback in a trusted account. Do not expose the development server to a network. Use dedicated read-only source directories you control. The scanner skips symlink entries but is not hardened against simultaneous hostile filesystem changes. Large logs can exhaust memory. Prefer one collector process at a time. Local cache files are trusted. Delete and rebuild after suspected corruption.

Do not commit usage, secrets or logs. JSON imports reject unknown keys at every level, negative or fractional counts, invalid dates, unrecognized labels and repeated groups. Browser files have a 10 MB limit. Browser storage quotas may be lower. Keep an independent export. No credentials belong in browser code.

The SQL migration assumes Supabase auth.users, auth.uid(), anon and authenticated. It revokes direct writes, allows catalog reads for signed-in users and filters private reads by owner. Cascades support future account removal. No public ranking view, service key or account endpoint is enabled. Embedded tests simulate roles, not live identity issuance. Before enabling sync, verify JWT validation, account removal, opt-in revocation, retention workers, replay prevention, quotas and public projection tests on staging.

Report security bugs privately to maintainers with a synthetic reproduction, affected commit and platform. Keep real logs out of reports.
