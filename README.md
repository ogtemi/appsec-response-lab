# AppSec Response Lab

A senior application security portfolio exercise. Review a fictional bug bounty queue, correlate pre-generated policy and delivery telemetry, and hand off a possible access-control incident with an evidence trail.

This exercise runs offline with synthetic records. It makes no network calls, uses no external services, and leaves incident and severity decisions with a human reviewer.

## Run

Use Node.js 24. No dependencies to install.

```sh
npm test
node src/cli.mjs
```

| Evidence | Review |
|---|---|
| Bug bounty scope, intake and communications | [Program playbook](docs/triage-playbook.md) |
| Defensive hunt, evidence assessment and P1 decision points | [Incident tabletop](docs/incident-tabletop.md) |
| Test scope, evaluation guardrails and remaining risks | [Verification](docs/verification.md) |
| Reproducible output | [Sample report](docs/example-review.json) |
| Automated verification and report retention | [GitHub Actions](.github/workflows/quality.yml) |

The fixture produces one priority case, one duplicate, one out-of-scope report, two reports needing evidence, and three telemetry gaps. A priority case calls for human review and does not establish exposure.
