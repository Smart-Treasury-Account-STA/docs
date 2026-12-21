import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme-without-fonts";
import { h } from "vue";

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
