import { defineConfig } from "vitepress";

// The site is served from https://smarttreasury.io/docs/. The Next.js app owns
// the apex domain and proxies /docs/* to this project's own Vercel deployment,
// so the docs share the marketing site's origin for SEO.
const SITE_URL = process.env.SITE_URL ?? "https://smarttreasury.io";

// Kept in one place: VitePress applies `base` to asset and link URLs, but not
// to sitemap entries. Building the sitemap hostname from the same constant is
// what stops the sitemap advertising URLs that do not exist.
const BASE = "/docs/";

export default defineConfig({
  title: "Smart Treasury Account",
  description:
    "Technical documentation for the Smart Treasury Account: Soroban contracts, security model, test suite, testnet and mainnet deployment, operator guide, and TypeScript SDK.",
  lang: "en-US",
  base: BASE,
  cleanUrls: true,
  lastUpdated: true,
  // The repository root is the source directory, so every root Markdown file
  // becomes a page unless it is listed here. AGENTS.md and CLAUDE.md are agent
  // context written by rness sync, not documentation: their relative links
  // point outside this repository and fail the dead-link check.
  srcExclude: ["README.md", "AGENTS.md", "CLAUDE.md"],

  sitemap: {
    hostname: `${SITE_URL}${BASE}`,
  },

  head: [
    ["meta", { name: "theme-color", content: "#2563eb" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:title", content: "Smart Treasury Account" }],
    [
      "meta",
      {
        property: "og:description",
        content:
          "Programmable treasury contracts on Stellar and Soroban: policy-enforced payments, approvals, and recovery.",
      },
    ],
  ],

  themeConfig: {
    nav: [
      { text: "Contracts", link: "/contracts/", activeMatch: "/contracts/" },
      { text: "Security", link: "/security/", activeMatch: "/security/" },
      { text: "Testing", link: "/testing/", activeMatch: "/testing/" },
      { text: "Deployment", link: "/deployment/mainnet", activeMatch: "/deployment/" },
      { text: "Operators", link: "/operators/", activeMatch: "/operators/" },
      { text: "SDK", link: "/sdk/", activeMatch: "/sdk/" },
    ],

    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "Overview", link: "/" },
          { text: "Status", link: "/status" },
        ],
      },
      {
        text: "Contracts",
        items: [
          { text: "Architecture", link: "/contracts/" },
          { text: "PolicyEngine", link: "/contracts/policy-engine" },
          { text: "SmartAccount", link: "/contracts/smart-account" },
        ],
      },
      {
        text: "Security model",
        items: [
          { text: "Guarantees", link: "/security/" },
          { text: "Policy-version pinning", link: "/security/policy-version-pinning" },
          { text: "Replay protection", link: "/security/replay-protection" },
        ],
      },
      {
        text: "Testing",
        items: [
          { text: "Running the tests", link: "/testing/" },
          { text: "Coverage matrix", link: "/testing/coverage" },
        ],
      },
      {
        text: "Deployment",
        items: [
          { text: "Mainnet", link: "/deployment/mainnet" },
          { text: "Testnet", link: "/deployment/" },
        ],
      },
      {
        text: "Operators",
        items: [
          { text: "Operator guide", link: "/operators/" },
          { text: "Testing support guide", link: "/operators/testing-guide" },
          { text: "Release checklist", link: "/operators/release-checklist" },
          { text: "Reporting issues", link: "/operators/reporting-issues" },
        ],
      },
      {
        text: "SDK",
        items: [{ text: "TypeScript SDK", link: "/sdk/" }],
      },
    ],

    search: { provider: "local" },

    outline: { level: [2, 3] },

    editLink: {
      pattern: "https://github.com/Smart-Treasury-Account-STA/docs/edit/main/:path",
      text: "Edit this page",
    },

    footer: {
      message:
        "The Smart Treasury Account contracts have not been independently audited. OpenZeppelin's Stellar libraries, which they build on, have been.",
      copyright: "Smart Treasury Account",
    },
  },
});
