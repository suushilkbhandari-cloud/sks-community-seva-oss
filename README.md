# SKS Community Seva — v0.2.0 — source release candidate

A bilingual Hindi / English, single-device community service reporting prototype for charitable, religious and volunteer organisations. It is a fresh independent implementation, not the operational SKS Vihar Seva system.

## Quick start
Python 3 is required for a local static server. Node.js 20+ runs the tests. No runtime packages or paid services are required.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 on the same computer. Switch Hindi / English at any time. Load fictional examples or add a fictional group and volunteer code.

## Workflow
1. Create service groups; add fictional volunteer codes and activate/deactivate them.
2. Submit one report per group, date and shift, with manual town and remarks. Volunteer attribution is optional; an active volunteer must belong to that group.
3. Approve, reject or return it. Rejection or return needs a reason. A returned report can be corrected and resubmitted; previous location and remarks stay in history.
4. Filter records by date, status or group. Export filtered CSV and an entire JSON backup.
5. Restore a validated backup locally after confirming replacement. Version 1 data is migrated on read; invalid or oversize files are refused.

## Safety and limits
**This is a local evaluation prototype, not a production service. Use fictional or non-sensitive data only.** There is no real authentication, role enforcement, encryption, multi-user synchronization, server database, or tamper-resistant audit. Approval controls are workflow demonstrations, not separate security roles. It must not be used for actual staff, monk locations or personal data. Stale-tab checks reject detected changes but localStorage does not provide transactional multi-tab locking; use one tab. Backups are unencrypted and must stay private. Caps: 250 groups, 2,000 volunteers, 4,000 reports, 12,000 history entries, 2 MB serialized data. Network calls to external services, GPS, WhatsApp, analytics and payments are intentionally absent.

## Tests
```sh
npm test
```
Optional browser suite, with the pinned Playwright development dependency:
```sh
npm install --no-save --ignore-scripts playwright@1.62.1
npx playwright install chromium
node browser-tests/e2e.mjs
```
CI runs core and Chromium browser tests on pushes and pull requests. Browser screenshots are fictional-data test artifacts, not production evidence.

## योगदान / Contributing
Use fictional data in issues and patches. Follow CONTRIBUTING.md and SECURITY.md. Genuine feedback and maintenance history matter; do not invent adoption or usage.

## License
Licensed under Apache-2.0; see LICENSE. The owner approved public source publication. The private development history is not part of the public source snapshot. No association with or endorsement by OpenAI is claimed.
