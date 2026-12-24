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
    "How the Smart Treasury Account works, and its technical reference: Soroban contracts, security model, test suite, testnet and mainnet deployment, operator guide, and TypeScript SDK.",
  lang: "en-US",
  base: BASE,
  cleanUrls: true,
  lastUpdated: true,
  // The repository root is the source directory, so every root Markdown file
  // becomes a page unless it is listed here. AGENTS.md and CLAUDE.md are agent
  // context written by rness sync, not documentation: their relative links
  // point outside this repository and fail the dead-link check.
  srcExclude: ["README.md", "AGENTS.md", "CLAUDE.md"],

  // Puts each page's h2 headings in its page data: the user guide's layout
  // renders its "On this page" list from them, in the server-rendered HTML.
  markdown: {
    headers: { level: [2] },
  },

  sitemap: {
    hostname: `${SITE_URL}${BASE}`,
  },

  // Preloads the self-hosted IBM Plex Sans (.vitepress/theme/style.css), so
  // text does not first render in the fallback font.
  transformHead({ assets }) {
    const font = assets.find((file) => /ibm-plex-sans-latin\.[\w-]+\.woff2$/.test(file));
    return font
      ? [
          [
            "link",
            {
              rel: "preload",
              href: font,
              as: "font",
              type: "font/woff2",
              crossorigin: "",
            },
          ],
        ]
      : [];
  },

  head: [
    // The theme is shared with the marketing site and the dApp, served on
    // this origin under / and /app: their next-themes keeps it in
    // localStorage `theme`, "light" or "dark", light when unset, the system
    // setting ignored. VitePress keeps its own key and would follow the
    // system. Copy the shared choice into VitePress's key before its own
    // pre-paint script reads it (VitePress emits it after these entries);
    // theme/index.ts writes a change back.
    [
      "script",
      { id: "sta-theme" },
      `;(() => { try { localStorage.setItem("vitepress-theme-appearance", localStorage.getItem("theme") === "dark" ? "dark" : "light") } catch {} })()`,
    ],
    ["meta", { name: "theme-color", content: "#2551e0" }],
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
    // The marketing site's header (smarttreasury.io): its mark and name, and
    // its links. The logo and the first five links leave the docs for the
    // landing, which owns the apex of this origin (ADR 0004): `target: _self`
    // makes the VitePress router let those clicks through as page loads.
    logo: { src: "/sta-logo.svg", width: 34, height: 32, alt: "" },
    siteTitle: "STA",
    logoLink: { link: "/", target: "_self" },

    nav: [
      { component: "SiteLink", props: { text: "Product", href: "/#product" } },
      { component: "SiteLink", props: { text: "Rules", href: "/#rules" } },
      { component: "SiteLink", props: { text: "Payments", href: "/#schedule" } },
      { component: "SiteLink", props: { text: "Guardians", href: "/#guardians" } },
      { component: "SiteLink", props: { text: "Security", href: "/#security" } },
      // The user guide, this site's home.
      { text: "Docs", link: "/" },
      // The technical pages: every section of the sidebar.
      {
        text: "Reference",
        link: "/reference/",
        activeMatch:
          "^/(reference|status|contracts|security|testing|deployment|operators|sdk)(/|$)",
      },
    ],

    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "How STA works", link: "/" },
          { text: "Overview", link: "/reference/" },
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
