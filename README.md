# ledgersentry web

**A status page showing whether independent checks of the Stellar ledger still add up.**

[![CI](https://github.com/ledgersentry/web/actions/workflows/ci.yml/badge.svg)](https://github.com/ledgersentry/web/actions/workflows/ci.yml) [![Malware check](https://github.com/ledgersentry/web/actions/workflows/malware.yml/badge.svg)](https://github.com/ledgersentry/web/actions/workflows/malware.yml) ![Status](https://img.shields.io/badge/status-early%20version-yellow.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** the site is online at **[ledgersentry.github.io/web](https://ledgersentry.github.io/web/)** with real results, renewed every day. The main project is [ledgersentry/ledgersentry](https://github.com/ledgersentry/ledgersentry).

![The first page of the site, with invented sample results](docs/screenshot.png)

*The first page, built from invented sample results.*

## Why this exists

If [ledgersentry](https://github.com/ledgersentry/ledgersentry) runs quietly on one computer, only one person benefits. A public page lets everyone see what was checked, when, and with what result.

## Try it

You need [Node.js](https://nodejs.org) 22.18 or newer. There is nothing to install.

```bash
git clone https://github.com/ledgersentry/web ledgersentry-web
cd ledgersentry-web
npm run build
```

Open `dist/index.html` in a browser. Here the results are invented, and every page says so.

### With real results

You also need [Go](https://go.dev/dl/) 1.25 or newer. Start in the folder above this one:

```bash
git clone https://github.com/ledgersentry/ledgersentry
(cd ledgersentry && go run ./cmd/ledgersentry fetch --asset USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN --out real/USDC)
(cd ledgersentry && go run ./cmd/ledgersentry check --json real/USDC) > results.json
cd ledgersentry-web
npm run build -- --results ../results.json --checked-at "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

[publish.yml](.github/workflows/publish.yml) does this every day and puts the result online. If anything fails, the old site stays, and its pages say how old they are.

## The pages

| Page | What it shows |
|---|---|
| Status | The latest result for each token, and which ledgers were checked |
| Coverage | What is checked and, just as clearly, **what is not** |
| Method | How the sums are done, in plain words |

## How it fits together

```mermaid
flowchart LR
    A[ledgersentry] --> B{Result}
    B -->|match, incomplete<br/>or disagreement| C[web]
    B -->|mismatch| D[Checked again with<br/>a second data source]
    D -->|our mistake| E[Fixed]
    D -->|still there| F[Reported privately]
    F -->|safe to publish| C
```

## Decisions and why

- **A mismatch never appears automatically.** It could be our own bug, or a real flaw that attackers would like to know about. The page says that a check is under review, without details.
- **Two servers that disagree give no answer.** One of them is wrong and we cannot tell which. The page says that the sources disagree, without details.
- **Coverage gets its own page.** "Everything matches" misleads if only one token was checked.
- **Old results look old.** If checks stop, the page must say so and not keep showing the last good result.
- **No framework.** A visitor gets plain pages, and a contributor can read the whole program in an hour. Development uses TypeScript and nothing else.
- **Unknown values stop the build.** If the main tool changes its output, we keep the old page and do not publish a wrong one.

## What works and what does not

| Works | Not yet |
|---|---|
| Status, coverage and method | Checks of every holder of an asset |
| Pages that work without JavaScript, with a keyboard, on a phone, and in light and dark | A test with a real screen reader |
| A warning when the results are more than a few days old | An automatic accessibility check |
| Text from results is always escaped, and no script from another site can run | More languages |

## Project structure

```text
src/pages.ts     what each page says; most work happens here
src/site.ts      name, menu and links
src/layout.ts    the frame around every page
src/html.ts      builds HTML and escapes every value
src/check.ts     checks the results of the main tool
src/build.ts     writes the files
public/          styles and one small script
sample/          invented results, the same as the main tool's own sample
test/            rules for every page, and rules for what this site may say
```

## Tests

```bash
npm run check
npm test
```

The tests build every page and check it: values are escaped, links work, and the site never says more than the main tool does. GitHub also checks that the sample here equals the sample of the main tool.

## Roadmap

| Stage | Work |
|---|---|
| 1 (done) | Status, coverage and method, from saved results |
| 2 (done) | Results from the real network, published every day |
| 3 | History of runs |
| 4 | A feed for other tools |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short: pick an open issue, say you are taking it, keep the pull request to that one issue, and include a test.

We plan to apply to the [Stellar Wave on Drips](https://www.drips.network/wave/stellar), where contributors earn points for finished issues. **This repository is not listed there yet.** Until it is, contributions are welcome but earn no Drips points.

## Security

Please do not open a public issue about a security problem. [SECURITY.md](SECURITY.md) explains what to do.

## Related projects

This is one of six open-source projects that help people check whether the Stellar software they depend on is safe. Each one works alone.

| Project | Problem it looks at |
|---|---|
| [impostorwatch](https://github.com/impostorwatch/impostorwatch) | Fake packages that imitate official ones |
| [auditmatch](https://github.com/auditmatch/auditmatch) | Audited code that changed after the audit |
| [domainwarden](https://github.com/domainwarden/domainwarden) | Project websites taken over by attackers |
| [forkready](https://github.com/forkready/forkready) | Apps that break when the network upgrades |
| [contractcontact](https://github.com/contractcontact/contractcontact) | Contracts with no way to reach their owner |

## License

[Apache License 2.0](LICENSE)
