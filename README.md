# ledgersentry web

**A status page showing whether independent checks of the Stellar ledger still add up.**

![Status](https://img.shields.io/badge/status-planned-lightgrey.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** planned. There is no code or data here yet. Work starts when the main tool can check real data and print JSON. The main project is [ledgersentry/ledgersentry](https://github.com/ledgersentry/ledgersentry).

## Why this exists

If [ledgersentry](https://github.com/ledgersentry/ledgersentry) runs quietly on one computer, only one person benefits. A public page lets everyone see what was checked, when, and with what result.

## What we are building

| Page | What it shows |
|---|---|
| Status | The latest result for each token, and which ledgers were checked |
| Run | One check in detail: range, data source, result |
| Coverage | What is checked and, just as clearly, **what is not** |
| Method | How the sums are done, in plain words |

## How it fits together

```mermaid
flowchart LR
    A[ledgersentry] --> B{Result}
    B -->|match or incomplete| C[web]
    B -->|mismatch| D[Checked again with<br/>a second data source]
    D -->|our mistake| E[Fixed]
    D -->|still there| F[Reported privately]
    F -->|safe to publish| C
```

## Decisions and why

- **A mismatch never appears automatically.** It could be our own bug, or a real flaw that attackers would like to know about. The page says that a check is under review, without details.
- **Coverage gets its own page.** "Everything matches" misleads if only one token was checked.
- **Old results look old.** If checks stop, the page must say so and not keep showing the last good result.

## First version

It is finished when all of these are true:

- [ ] The status page is built from saved results.
- [ ] It shows match, incomplete, under review and out of date.
- [ ] The checked ledger range appears beside every result.
- [ ] The coverage page lists what is not checked.
- [ ] It works on a phone, with a keyboard and with a screen reader.

Planned layout:

```text
src/pages/        status, run, coverage, method
src/components/   result, ledger range, last checked
sample/           saved results
```

The planned language is TypeScript. The framework will be chosen in the first design issue.

## Roadmap

| Stage | Work |
|---|---|
| 1 | Status page from saved results |
| 2 | Coverage and method pages |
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
