import { type Fields, list, object, oneOf, optional, text } from "./check.ts";
import { type Html, html } from "./html.ts";
import { type Page, badge } from "./layout.ts";

const RESULTS = ["match", "mismatch", "incomplete", "disagreement"] as const;
type Result = (typeof RESULTS)[number];

/** What may be published. It has no place for the details of a mismatch
 * or of a disagreement between servers. */
interface Run {
  name: string;
  result: Result;
  from: number;
  to: number;
  accounts: number;
  /** Accounts whose balance changed. If there are none, a match says little. */
  moved: number;
  reason: string;
  /** How many servers gave the same balances. 0 if that was not recorded. */
  servers: number;
}

function whole(from: Fields, key: string): number {
  const value = from[key];
  if (!Number.isSafeInteger(value) || (value as number) < 0) throw new Error(`${key} must be a whole number`);
  return value as number;
}

/** Reads the output of "ledgersentry check --json". */
export function read(json: unknown): Run[] {
  return list(json, "the results").map((item) => {
    const from = object(item, "a result");
    const result = oneOf(from, "result", RESULTS);
    return {
      name: text(from, "case"),
      result,
      from: whole(from, "from_ledger"),
      to: whole(from, "to_ledger"),
      accounts: whole(from, "accounts_checked"),
      moved: whole(from, "accounts_moved"),
      // A mismatch could be our own mistake, or a flaw that an attacker would
      // like to know about. Its details stop here and reach no page.
      reason: result === "mismatch" ? "" : optional(from, "reason"),
      servers: from.servers === undefined ? 0 : whole(from, "servers"),
    };
  });
}

const WORDS: Record<Result, { tone: "good" | "look" | "unsure"; title: string; meaning: string }> = {
  match: {
    tone: "good",
    title: "Adds up",
    meaning: "We added every change to the old balances and got the new balances. This is true only for the ledgers and accounts shown.",
  },
  mismatch: {
    tone: "look",
    title: "Under review",
    meaning: "This check needs a second look by a person. Most often the mistake is ours. We publish the outcome when we know it.",
  },
  incomplete: {
    tone: "unsure",
    title: "Incomplete",
    meaning: "Some data was missing, so there is no answer. This is neither good nor bad news.",
  },
  disagreement: {
    tone: "look",
    title: "Sources disagree",
    meaning: "Two servers gave different balances for the same ledger. At least one of them is wrong, so we give no answer until a person has looked.",
  },
};

export function pages(runs: Run[]): Page[] {
  return [
    { path: "index.html", title: "Does the ledger still add up?", body: status(runs) },
    { path: "coverage.html", title: "What is checked, and what is not", body: coverage(runs) },
    { path: "method.html", title: "How the check works", body: method() },
  ];
}

function status(runs: Run[]): Html {
  return html`<p>We add up token balances on the Stellar network a second time, on our own, and compare. Each entry is one check.</p>
<h2>Checks</h2>
${runs.length === 0 && html`<p>There are no checks to show.</p>`}<ul class="cards">
${runs.map((r) => html`<li>
<h3>${r.name}</h3>
<p>${badge(WORDS[r.result].tone, WORDS[r.result].title)}</p>
<p>${WORDS[r.result].meaning}</p>
${r.reason !== "" && html`<p>Reason: ${r.reason}</p>
`}<p class="soft">Ledgers ${r.from} to ${r.to}${r.result === "match" && `, ${r.accounts} accounts, ${r.moved} of them with a change`}</p>${r.result === "match" && r.moved === 0 && html`
<p class="soft">Nobody we followed moved this token during the check, so this result says little.</p>`}${r.result === "match" && r.servers > 0 && html`
<p class="soft">${r.servers === 1 ? "Only one server could be asked, so nobody confirmed the balances." : `${r.servers} servers gave the same balances.`}</p>`}
</li>
`)}</ul>`;
}

function coverage(runs: Run[]): Html {
  return html`<h2>Checked</h2>
${runs.length === 0 ? html`<p>Nothing.</p>` : html`<ul>
${runs.map((r) => html`<li>${r.name}: ledgers ${r.from} to ${r.to}</li>
`)}</ul>`}
<h2>Not checked</h2>
<ul>
<li>Every token and every ledger that is not listed above</li>
<li>Accounts that did not move the token shortly before the check. We follow at most 200</li>
<li>Whether the token contract itself has mistakes</li>
<li>Fees, offers, liquidity pools and other kinds of data</li>
<li>Whether the servers that we ask told us the truth. We compare the balances of two, but the list of changes comes from one</li>
</ul>`;
}

function method(): Html {
  return html`<ol>
<li>Take the balances of a token at one moment.</li>
<li>Read every change in every ledger after that: sent, created, destroyed or taken back.</li>
<li>Add them up with a program that shares no code with the network.</li>
<li>Compare the result with the balances that the network shows.</li>
<li>Ask a second server for the same balances. If the two servers disagree, we trust neither.</li>
</ol>
<p>If one ledger is missing, we stop and say “incomplete”. We never guess.</p>
${RESULTS.map((r) => html`<h2>${badge(WORDS[r].tone, WORDS[r].title)}</h2>
<p>${WORDS[r].meaning}</p>
`)}`;
}
