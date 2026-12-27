# CISA-Aligned Security Baseline for NEOXZ Bank Applications

This baseline applies to this repository as an engineering requirement. It is not a certification or a claim that controls are already active.

## Mandatory controls
1. **Secrets:** No provider API keys, private keys, service credentials, or privileged tokens in browser bundles, source code, committed configuration, or logs. Use server-side secret management, rotate exposed credentials, and scan every change.
2. **Identity:** Enforce least privilege, strong authentication and MFA for privileged access, session expiry, secure recovery, and auditable administrative actions.
3. **API security:** Authenticate and authorize every sensitive operation server-side. Apply rate limits, input validation, output minimization, request-size limits, and abuse monitoring.
4. **Data protection:** Classify personal and financial data; encrypt in transit and at rest; define retention, deletion, access, and breach-handling controls.
5. **Supply chain:** Pin dependencies, review provenance, monitor advisories, scan dependencies and source code, and maintain a software bill of materials for releases.
6. **Vulnerability management:** Triage findings by exposure and impact; prioritize CISA Known Exploited Vulnerabilities where relevant; track remediation owners and deadlines.
7. **Audit integrity:** Do not treat browser storage or client-generated hashes as authoritative financial records. Use server-side append-only audit events and independently verifiable provenance.
8. **AI safety:** Treat prompts, retrieved content, model outputs, and generated artifacts as untrusted. AI-based triage must not be represented as deterministic security validation.
9. **Resilience:** Maintain tested backups, recovery objectives, restoration exercises, incident response playbooks, and evidence preservation.
10. **Disclosure:** Maintain a coordinated vulnerability disclosure channel and a documented intake, triage, remediation, and researcher-communication process.

## Release gate
A release must not proceed with known exposed credentials, critical exploitable vulnerabilities, missing authorization on sensitive APIs, or unverified financial/audit integrity. Require code review, automated tests, secret scanning, dependency scanning, deployment approval, and rollback readiness.

## Verification status
Controls are requirements, not assertions of implementation. Verify deployment, hosting, identity, secrets, database policies, monitoring, and backup controls independently. CISA is a U.S. technical reference; assess Philippine legal obligations separately.
