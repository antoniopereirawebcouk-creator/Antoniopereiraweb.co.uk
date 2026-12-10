# Institutional monitoring implementation
- Official content baseline: commit `5e34b549de3b7939fa6df8b48a7f63ea94d819a9`. No changes to site assets, DNS or administration.
- GitHub standard hosted runner: exercise the existing institutional gate, the isolated monitor unit tests, and bounded passive online checks. Run on changes to these scripts, daily UTC and by manual dispatch.
- Recovery: verify the exact institutional release from a Git bundle in an empty, isolated directory. Keep the historical backup reference and an independently stored manual copy. No automatic restoration to production.
- Independent alerts: check the public website and GitHub workflow freshness from the existing assistant infrastructure. Confirm site incidents after a second fetch; distinguish runner failures from public outages. Send only actionable notices privately. Summarise factual performance and incident status at 09:00 Jersey.
- Establish evidence: local tests, official pre-merge Actions logs, `main` run, fresh public checks and links. Separate periodic checks from uptime guarantees. Explicitly exclude the private CRM, its data, secrets and MFA from this project.
