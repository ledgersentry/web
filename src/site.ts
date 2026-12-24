/** Everything about this site that is the same on each page. */
export const site = {
  name: "ledgersentry",
  toolName: "ledgersentry",
  tool: "https://github.com/ledgersentry/ledgersentry",
  source: "https://github.com/ledgersentry/web",
  /** After this many days a page says that its results are old. */
  oldAfterDays: 2,
  limits: "They cover only what is listed under Coverage.",
  menu: [
    ["index.html", "Status"],
    ["coverage.html", "Coverage"],
    ["method.html", "Method"],
  ] as [path: string, text: string][],
};
