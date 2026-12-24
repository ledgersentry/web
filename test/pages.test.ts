import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { render } from "../src/build.ts";

const sample = JSON.parse(readFileSync(new URL("../sample/results.json", import.meta.url), "utf8"));
const context = { checkedAt: new Date("2026-12-24T08:00:00Z"), sample: false };

test("a mismatch is under review, and no detail of it is published", () => {
  const damaged = sample.find((r: { result: string }) => r.result === "mismatch");
  damaged.reason = "a secret detail";
  damaged.mismatches[0] = { account: "SECRETACCOUNT", expected: "987001", found: "987002" };
  const site = render(JSON.stringify(sample), context);
  assert.match(site.get("index.html")!, /Under review/);
  for (const page of site.values()) assert.doesNotMatch(page, /SECRETACCOUNT|98700|secret detail|mismatch/i);
});

test("every check shows its ledgers, and no page says that the ledger is correct", () => {
  const site = render(JSON.stringify(sample), context);
  assert.equal(site.get("index.html")!.match(/Ledgers 100 to 104/g)?.length, sample.length);
  for (const page of site.values()) assert.doesNotMatch(page, /ledger is (correct|safe)/i);
});

test("without checks, the pages say so", () => {
  assert.match(render("[]", context).get("index.html")!, /There are no checks to show/);
});
