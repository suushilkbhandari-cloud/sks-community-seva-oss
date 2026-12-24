# Security and privacy — v0.2.0
This is a single-browser, fictional-data evaluation prototype. It is not a secure production application.

## Controls implemented
- No external network integrations, secret credentials, location service or tracking.
- Static CSP restricts script/style/image sources, object loads, connections and forms; user text is rendered via textContent rather than HTML.
- Strict backup schema, bounded input/records, normalized known fields, ID/reference and uniqueness checks, report transition history replay, and size cap before state replacement.
- CSV cells with spreadsheet formula prefixes are apostrophe-prefixed and quoted. Downstream spreadsheet interpretation may vary.
- Return, reject and revision require reasons; prior report details retained after correction.
- Best-effort localStorage stale-write detection and stored snapshot preservation on bad input.

## Boundaries and remaining risks
Local storage and backup files are unencrypted, editable, and readable by anyone with browser/device access. History replay checks consistency, not authenticity. A simultaneous cross-tab write can race the stale-snapshot check; use one tab. Automated tests are not a penetration test or an independent production security certification. Browser extensions, OS compromise, and backup sharing are outside the threat model. No real staff or participant data is permitted. Do not use with financial, health or sensitive personal data.

Before production: implement server-side authenticated roles, access control per organisation, transactional persistence, encrypted transport/storage, tamper-evident server audit, backup policy, rate limiting, privacy notice, data retention and independent review. No live infrastructure is connected.

For future public releases, enable a private vulnerability-reporting channel. Do not post secrets or personal data in public issues. Owner must approve external disclosure.
