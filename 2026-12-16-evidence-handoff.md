# Evidence layer for Chang'e 4, Chandrayaan-3 and Luna 17

### How to resume (moon-evidence-lead-1216, 2026-12-16)

Branch `worktree-evidence-lead-1216` in `.claude/worktrees/evidence-lead-1216`, from main fe359da. Nothing pushed, no PR card.

| Site | Sources | Claims | Evidence links |
|---|---|---|---|
| Chang'e 4 | 14 | 22 | 57 |
| Chandrayaan-3 | 18 | 25 | 70 |
| Luna 17 | 14 | 24 | 70 |

Commits: e7cb906 (evidence files, sources.tsv, asset-provenance.tsv; the claims pin this as `reviewed_against`, so merge with a merge commit, no squash or rebase), then the commit carrying this file (claims, Codex build, generated pages).

Checks on 2026-12-16: build_knowledge --check, build_metadata --check, check_knowledge, check_knowledge_query, check_publication, check_fair pass. check_publication_links and check_metadata fail here with the same errors as on unchanged fe359da (macOS run); confirm in CI. Node and browser checks were not run.

Next steps
1. Run the rest of `.github/workflows/publish.yml` locally (node checks, browser smoke), and open the explorer for all four sites: the Evidence panel is new Codex code, only mock-tested. Check the generated entity names and site headings read well (headings are the site ids).
2. Draft ONE PR go card (commit per site was agreed as acceptable; the actual split is evidence commit plus claims commit) and send it to NumberOne for the check. Morning only.
3. Status to NumberOne for the 06:00 summary.

Review record
- Claims drafted by Open WebUI (job ids accffea3ac2f42a6b9947bd52c71ad94, 04ab06a83b1a44bc87813f8a54c21eea, 80c443fd160e4fb08eea0992d5e4900e), checked by openai/gpt-6-luna-llmlb (da68c883a6794a5fbbe3c4deaa5445fa, 64a3332f612e4cc199634730393620e6, 2d98b5ca29b848409a9af85c666e9e84). All rated. The lead read the drafts beside truncated quotes; no full independent human review.
- Rejected: a "50 - 100 m" fine-soil layer thickness (Johnson 1971 scan, looks like an OCR error). Changed after review: see the draft files in the cache folder.
- Added by the lead: the Chandrayaan-3 touchdown-time conflict (14:34 vs 12:34 UTC).
- Codex: 1 build call, codex-high (codex-medium demoted), lint PASS by NumberOne; re-linted locally with a 5-entry name map because ~/.config/lab-desk/mask-map.txt is missing.

Open gaps
- Chang'e 4: main Von Karman geology paper (Huang 2018) not retrieved; two papers abstract-only; data/sites/change-4/source.json lacks LROC's 13 m position uncertainty.
- Chandrayaan-3: original ILSA paper paywalled; no APXS abundance tables; no LIBS abundances; ISRO's 101.4 m traverse figure not retrieved.
- Luna 17: no primary RIFMA paper, no raw PrOP data, main traverse paper (Karachevtseva 2013) not retrieved.
- Rights: some LROC pages say "All rights reserved" and several sources state no reuse licence; only short quotations are packaged. Say so on the PR card.
- docs/assumptions.html unchanged: no simulation parameter or physical principle changed.

Working files (not in git): ~/dev/moon-evidence-cache-2026-12-16/ (retrieved bytes and text per source, drafts, review outputs, assemble and quote-check scripts, outcomes.jsonl, Codex record).
Quote check: `python3 -I ~/dev/moon-evidence-cache-2026-12-16/verify_quotes.py . ~/dev/moon-evidence-cache-2026-12-16/cache` (176+ quotes, 0 problems).

Big files to leave to helpers: data/knowledge/apollo11.json, data/metadata/sources.json, data/metadata/inventory.json.
