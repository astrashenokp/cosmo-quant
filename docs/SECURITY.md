# Security

> Draft written by AI (Claude), 31.12.2026. Not audited, not legal advice. **NOW** = static MVP. **LATER** = only when there is a backend or embedded third-party content. Design in [ARCHITECTURE.md](ARCHITECTURE.md).

## 1. Threat model

**MVP holds:** no accounts, passwords, server or personal data. Only learning progress in the visitor's browser.

**Worth protecting:** what visitors run (site integrity), the repository and its deploy rights, team accounts, visitors' privacy, our reputation as a site for students.

| Threat | Main defence | When |
|---|---|---|
| Script injection through a link, mission or translation | Strict input parsing, text-only rendering, CSP | NOW |
| Malicious or hijacked dependency | Few dependencies, lockfile, review of updates | NOW |
| Malicious pull request or workflow | Least privilege, review, no secrets in CI | NOW |
| Stolen team account | Two-factor authentication, protected `main` | NOW |
| Secret or private data committed to the public repo | Push protection, repo rules | NOW |
| Fake copy of the site, or phishing text in content | Fixed link list, review | NOW |
| Forged scores, spam, access to other users' data, harm to minors | Section 8 | LATER |

Out of scope: a visitor changing their own local progress, attacks on GitHub itself.

## 2. Content Security Policy (NOW)

GitHub Pages offers no documented way to set response headers (**unverified** that none exists), so the policy goes in a `<meta>` tag, first in `<head>` after the charset, added to production builds only:

```
default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self';
connect-src 'none'; base-uri 'none'; form-action 'none';
require-trusted-types-for 'script'
```

- No `unsafe-inline`, no `unsafe-eval`. In Vite set `build.modulePreload.polyfill: false` and `build.assetsInlineLimit: 0`; test the built site, not the dev server.
- Trusted Types support differs between browsers, so treat it as an extra layer.
- Also add `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- The end-to-end test fails on any CSP violation.

**What a meta policy cannot do** ([CSP specification](https://www.w3.org/TR/CSP3/#meta-element)): `frame-ancestors`, `sandbox`, `report-uri` and report-only mode are not supported. Headers such as `Permissions-Policy` and `X-Content-Type-Options` cannot be set from HTML either.

- **Clickjacking therefore stays possible.** Accepted for the MVP: the site has no login and no action that changes anything elsewhere. Before adding sign-in or posting from our pages, move to a host that sends headers.
- **HTTPS:** turn on "Enforce HTTPS" in Pages settings. Then check the live headers for `Strict-Transport-Security`; a sample of `github.io` sites showed it on some and not others.

### Shared origin

All project sites of one owner live at `https://<owner>.github.io/<repo>/` ([URL scheme](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). Browsers treat them as **one origin**: a script on any of that owner's sites can read our local storage, and `'self'` covers them all.

- Publish from a separate GitHub organisation that hosts only this project (free plan includes [Pages for public repos](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)).
- Prefix storage keys, and never put tokens or personal data in storage.

## 3. Untrusted input (NOW)

| Source | Rules |
|---|---|
| URL fragment | Parser with allow-lists and limits (ARCHITECTURE.md, section 7). No `eval`, no free text shown from the link, no redirects |
| Local storage | Parse in `try`, check shape and version, reset if wrong |
| Mission JSON | Validated in CI; unknown fields rejected; no code or expressions |
| Translations | Plain text only, no HTML or URLs. A reviewer who reads the language approves them |
| External links | Only from one config file, `https` only, `rel="noopener noreferrer"` |

Lint bans `innerHTML`, `dangerouslySetInnerHTML`, `eval` and `new Function`.

## 4. Privacy (NOW)

- No analytics, cookies, remote fonts or CDN scripts.
- A short privacy note: progress stays in this browser; GitHub [logs visitor IP addresses](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) for security.
- "Ask about this state" posts nothing by itself. Warn that the post is public and should not contain names, school or contacts.

## 5. Dependencies (NOW)

- Runtime: Three.js and Preact. A new dependency needs a stated reason and a licence check.
- Commit `package-lock.json`; CI uses `npm ci`. Try `--ignore-scripts` and keep it if the build works.
- Turn on [Dependabot alerts](https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security) (included in all plans) and [version updates](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-version-updates) with their cooldown (3 days by default). No auto-merge.
- [CodeQL and secret scanning](https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security) are available free for public repositories. **Dependency review** is also [available for public repositories](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review); add its action to pull requests.
- Ship third-party licence notices with the site.

## 6. CI and repository access (NOW)

Following GitHub's [secure use guide](https://docs.github.com/en/actions/reference/security/secure-use):

- Workflow default `permissions: contents: read`. Only the deploy job gets `pages: write` and `id-token: write`.
- Pin every action to a full commit SHA.
- No `pull_request_target`. No pull-request titles or branch names inside shell scripts.
- Pull requests build and test but never deploy. Restrict the `github-pages` environment to `main`.
- No secrets are needed. If one appears, question the design first.
- Every member uses two-factor authentication. `main` requires a pull request and passing checks, plus a review when the team has two or more members (branch protection is [free for public repositories](https://raw.githubusercontent.com/github/docs/main/data/reusables/gated-features/protected-branches.md)). Two reviewers' eyes matter most for `.github/`, `package.json` and the lockfile.

## 7. Repository hygiene (NOW)

The repository is public and history is permanent.

**Never commit:** keys, tokens, `.env`; others' PDFs, book or course pages, images or fonts without a licence; tester results, interview notes, names, contacts, screenshots showing them; `.claude/settings.local.json`.

- The root `.gitignore` covers `node_modules/`, `dist/`, `.env*`, `.claude/settings.local.json` and `qubit-quest-docs.zip`; keep it that way.
- Commit history already shows personal and university email addresses. To hide them in future commits, use GitHub's `noreply` address.
- `qubit-quest-docs.zip` in the root looks like a duplicate of `docs/`. It is ignored; do not commit it, archives cannot be reviewed in a diff.
- Licences: `LICENSE` (code) and `LICENSE-TEXTS.md` (texts).
- If a secret is committed: revoke it first, then clean up. Deleting the file is not enough.
- AI agents that read web pages can be fed instructions by those pages. A person reads every diff before committing.

## 8. Later: backend, accounts, community (LATER)

None of this is built until there are real users who need it.

| Layer | Requirement |
|---|---|
| Sign-in | A provider's OAuth; we store no passwords. Sessions in `HttpOnly`, `Secure`, `SameSite` cookies or the provider's library; CSRF protection |
| Authorization | Deny by default. The server checks ownership on every read and write (row-level security if using Postgres). Tests try to read another user's data. Admin role separate |
| Rate limiting | Per user and per IP on sign-in, submissions and posts; size and time limits on everything. Plan for the free quota running out |
| Grading | Never trust a score from the browser. The server takes `Op[]`, validates it, caps qubits and gates, runs `sim` itself, and keeps test cases private |
| Data | Collect the minimum: nickname, progress. Export and delete on request. Backups. No personal data in logs |
| Minors | Ages are likely to include school pupils. Before any account: decide the minimum age, parental consent and public visibility, and **get legal advice** (GDPR and Ukrainian law not checked). No private messages; no public real names; leaderboards opt-in |
| Moderation | Written rules, report button, someone who actually reads reports, ability to hide posts and block users. No moderator, no comments |
| Secrets | Only in the host's secret store, never in client code; rotate after any leak |
| Headers | CSP with `frame-ancestors`, HSTS and the rest as real headers; CORS limited to our origin |

**Embedded giscus** (first third-party code we would add):

- Needs `script-src`, `style-src` and `frame-src https://giscus.app` and a change to the Trusted Types setup. Test it.
- Its script can change at any time, so it gets our page's trust. Load it only after a click, ideally on a separate page.
- Its [privacy policy](https://github.com/giscus/giscus/blob/main/PRIVACY-POLICY.md) says it collects no data, and also that it keeps an encrypted sign-in token in local storage. Our privacy note must say so.
- Commenting needs a GitHub account (13+), which excludes younger pupils.

**Free tiers, if a backend is needed:** [Supabase](https://supabase.com/pricing) free projects pause after 1 week of inactivity and have no automatic backups. [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits/) free allows 100,000 requests a day with 10 ms CPU each. Recheck both when the time comes.

## 9. Before the first public release

- [ ] CSP present in the built page; no violations
- [ ] Hostile-link tests pass
- [ ] Separate owner or shared-origin risk accepted in writing
- [ ] Dependabot, CodeQL, secret scanning and push protection on; two-factor for everyone
- [ ] Actions pinned; permissions minimal
- [ ] `.gitignore`, `LICENSE`, third-party notices, privacy note
- [ ] A contact for reporting security problems (GitHub private vulnerability reporting, available for public repositories)
