import { inBrowser, useData } from "vitepress";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme-without-fonts";
import { h, watch } from "vue";

import FeatureCard from "./components/FeatureCard.vue";
import FeatureCards from "./components/FeatureCards.vue";
import GuideLayout from "./components/GuideLayout.vue";
import OpenAppLink from "./components/OpenAppLink.vue";
import SiteLink from "./components/SiteLink.vue";
import "./style.css";

// The default theme, dressed as the marketing site (smarttreasury.io): its
// palette, IBM Plex Sans, its header links and the "Open the app" button.
// `theme-without-fonts` keeps VitePress's Inter out of the build.
export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      "nav-bar-content-after": () => h(OpenAppLink),
    }),
  // The theme the marketing site and the dApp share (localStorage `theme`,
  // see the head script in config.ts): a choice made here is written back
  // as "light" or "dark" (VitePress's own key may hold "auto", which they
  // do not read), and a choice made in another tab is followed.
  setup() {
    const { isDark } = useData();
    if (!inBrowser) return;
    watch(isDark, (dark) => {
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch {
        // Storage refused (private mode): the choice holds for this page.
      }
    });
    window.addEventListener("storage", (event) => {
      if (event.key === "theme" && event.newValue !== null) {
        isDark.value = event.newValue === "dark";
      }
    });
  },
  enhanceApp({ app }) {
    // `layout: guide` in a page's frontmatter renders it with GuideLayout.
    app.component("guide", GuideLayout);
    // Named in `themeConfig.nav` (config.ts).
    app.component("SiteLink", SiteLink);
    // Used in Markdown.
    app.component("FeatureCards", FeatureCards);
    app.component("FeatureCard", FeatureCard);
  },
} satisfies Theme;
